/**
 * After Vite build: emit crawlable HTML for every route + sitemap/robots/llms.
 * Each page gets full meta/keywords/OG/JSON-LD and a #seo-static content block
 * that React removes on hydrate (crawlers still see the HTML).
 */
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const dist = join(root, 'dist')

const { allSeoRoutes, metaForPath } = await import(pathToFileURL(join(root, 'src/seo/pageMeta.js')).href)
const ssrEntry = join(root, 'dist-ssr', 'entry-server.js')
const { render, preloadAll } = existsSync(ssrEntry) ? await import(pathToFileURL(ssrEntry).href) : { render: null }
if (preloadAll) await preloadAll()

const SITE = 'https://easypeezetech.com'
const template = optimizeShell(readFileSync(join(dist, 'index.html'), 'utf8'))

// Inline the stylesheet (one fewer render-blocking request) and start the app
// bundle after `load`, so the prerendered HTML paints without competing for bandwidth.
function optimizeShell(html) {
  let out = html.replace(/<link rel="stylesheet"[^>]*href="([^"]+\.css)"[^>]*>/g, (_, href) => {
    const css = readFileSync(join(dist, href.replace(/^\//, '')), 'utf8')
    return `<style>${css.replace(/<\/style/gi, '<\\/style')}</style>`
  })
  const preloads = []
  out = out.replace(/<link rel="modulepreload"[^>]*href="([^"]+)"[^>]*>\s*/g, (_, href) => {
    preloads.push(href)
    return ''
  })
  out = out.replace(/<script type="module" crossorigin src="([^"]+)"><\/script>/, (_, src) => {
    const deps = JSON.stringify(preloads)
    const loader = `(function(){var started=0;function go(){if(started++)return;${deps}.forEach(function(h){var l=document.createElement('link');l.rel='modulepreload';l.href=h;document.head.appendChild(l)});var s=document.createElement('script');s.type='module';s.crossOrigin='';s.src='${src}';document.head.appendChild(s)}function afterPaint(){try{new PerformanceObserver(function(l){if(l.getEntriesByName('first-contentful-paint').length)setTimeout(go,0)}).observe({type:'paint',buffered:true})}catch(e){go()}setTimeout(go,3000)}if(document.readyState==='complete')afterPaint();else addEventListener('load',afterPaint)})()`
    return `<script>${loader}</script>`
  })
  return out
}

function inject(html, meta, appHtml = '') {
  let out = html

  // Replace core head tags
  out = out.replace(/<title>[^<]*<\/title>/, `<title>${esc(meta.title)}</title>`)
  out = out.replace(
    /<meta name="description" content="[^"]*"\s*\/?>/,
    `<meta name="description" content="${escAttr(meta.desc)}" />`,
  )
  if (/name="keywords"/.test(out)) {
    out = out.replace(
      /<meta name="keywords" content="[^"]*"\s*\/?>/,
      `<meta name="keywords" content="${escAttr(meta.keywords)}" />`,
    )
  } else {
    out = out.replace(
      '</title>',
      `</title>\n    <meta name="keywords" content="${escAttr(meta.keywords)}" />`,
    )
  }
  if (/rel="canonical"/.test(out)) {
    out = out.replace(/<link rel="canonical" href="[^"]*"\s*\/?>/, `<link rel="canonical" href="${meta.canonical}" />`)
  } else {
    out = out.replace('</title>', `</title>\n    <link rel="canonical" href="${meta.canonical}" />`)
  }
  if (meta.robots) {
    if (/name="robots"/.test(out)) {
      out = out.replace(
        /<meta name="robots" content="[^"]*"\s*\/?>/,
        `<meta name="robots" content="${escAttr(meta.robots)}" />`,
      )
    } else {
      out = out.replace('</title>', `</title>\n    <meta name="robots" content="${escAttr(meta.robots)}" />`)
    }
    if (/name="googlebot"/.test(out)) {
      out = out.replace(
        /<meta name="googlebot" content="[^"]*"\s*\/?>/,
        `<meta name="googlebot" content="${escAttr(meta.robots)}" />`,
      )
    }
  }
  out = out.replace(/property="og:title" content="[^"]*"/, `property="og:title" content="${escAttr(meta.title)}"`)
  out = out.replace(/property="og:description" content="[^"]*"/, `property="og:description" content="${escAttr(meta.desc)}"`)
  out = out.replace(/property="og:url" content="[^"]*"/, `property="og:url" content="${meta.canonical}"`)
  out = out.replace(/name="twitter:title" content="[^"]*"/, `name="twitter:title" content="${escAttr(meta.title)}"`)
  out = out.replace(
    /name="twitter:description" content="[^"]*"/,
    `name="twitter:description" content="${escAttr(meta.desc)}"`,
  )

  // Strip old json-ld then append fresh
  out = out.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '')
  const ld = (meta.jsonld || [])
    .map((b) => `<script type="application/ld+json">\n${JSON.stringify(b, null, 2)}\n</script>`)
    .join('\n')
  out = out.replace('</head>', `  ${ld}\n  </head>`)

  // The prerendered app HTML in #root is the real, visible, crawlable content.
  // Drop the hidden #seo-static copy when #root already carries its text and links
  // (hidden duplicate text is an SEO risk). Keep it only where #root lacks that content,
  // and then demote its <h1> so each page has exactly one H1.
  let crawl = ''
  if (meta.crawlHtml) {
    if (!appHtml.trim()) {
      crawl = `<section id="seo-static" data-seo-static="1">${meta.crawlHtml}</section>`
    } else if (!crawlCoveredBy(appHtml, meta.crawlHtml)) {
      const demoted = meta.crawlHtml.replace(/<h1(\s[^>]*)?>/gi, '<p class="seo-static-title">').replace(/<\/h1>/gi, '</p>')
      crawl = `<section id="seo-static" data-seo-static="1">${demoted}</section>`
    }
  }
  if (out.includes('id="root"')) {
    out = out.replace(/<div id="root"><\/div>/, () => `<div id="root">${appHtml}</div>${crawl ? `\n    ${crawl}` : ''}`)
  } else {
    out = out.replace('</body>', `    ${crawl}\n  </body>`)
  }
  return out
}

const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december']
function textTokens(html) {
  const text = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z]+;|&#\d+;/gi, ' ')
    .toLowerCase()
  return text.match(/[a-z0-9\u20b9]+/g) || []
}
function linkSet(html) {
  return new Set([...html.matchAll(/href="([^"#]+)"/g)].map((m) => m[1].replace(/\/$/, '')))
}
// True when every word and link in the crawl block also appears in the prerendered app HTML.
function crawlCoveredBy(appHtml, crawlHtml) {
  const have = new Map()
  const add = (t) => have.set(t, (have.get(t) || 0) + 1)
  textTokens(appHtml).forEach(add)
  // <time datetime="2026-12-03">3 December 2026</time> also covers the ISO form "2026-12-03".
  for (const m of appHtml.matchAll(/datetime="(\d{4})-(\d\d)-(\d\d)"/gi)) {
    const long = `${Number(m[3])} ${MONTHS[Number(m[2]) - 1]} ${m[1]}`
    if (appHtml.toLowerCase().includes(long)) [m[1], m[2], m[3]].forEach(add)
  }
  for (const t of textTokens(crawlHtml)) {
    const n = have.get(t) || 0
    if (n === 0) return false
    have.set(t, n - 1)
  }
  const links = linkSet(appHtml)
  for (const l of linkSet(crawlHtml)) if (!links.has(l)) return false
  return true
}

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}
function escAttr(s) {
  return esc(s).replace(/"/g, '&quot;')
}

function outPathFor(route) {
  if (route === '/') return join(dist, 'index.html')
  const clean = route.replace(/^\//, '').replace(/\/$/, '')
  const dir = join(dist, clean)
  mkdirSync(dir, { recursive: true })
  return join(dir, 'index.html')
}

const routes = allSeoRoutes()
let written = 0
for (const route of routes) {
  const meta = metaForPath(route)
  const appHtml = render ? render(route === '/' ? '/' : `${route.replace(/\/$/, '')}/`) : ''
  const html = inject(template, meta, appHtml)
  writeFileSync(outPathFor(route), html, 'utf8')
  written += 1
}

// SPA fallback for unknown paths. Must stay noindex so Google does not treat
// /404.html as a second homepage (same body as /, indexable, soft-duplicate).
const notFoundMeta = {
  ...metaForPath('/'),
  title: `Page not found | EasyPeeze Technologies`,
  desc: 'That page is missing. Open the homepage or browse services on EasyPeeze Technologies.',
  canonical: `${SITE}/`,
  robots: 'noindex, follow',
  crawlHtml: '<h1>Page not found</h1><p><a href="/">Home</a> · <a href="/services/">Services</a></p>',
}
writeFileSync(join(dist, '404.html'), inject(template, notFoundMeta), 'utf8')

// Sitemap
const today = new Date().toISOString().slice(0, 10)
const urls = routes.map((r) => {
  const loc = r === '/' ? `${SITE}/` : `${SITE}${r}/`
  const priority = r === '/' ? '1.0' : r.split('/').length <= 2 ? '0.8' : '0.6'
  return `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>${priority}</priority>\n  </url>`
})
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`
writeFileSync(join(dist, 'sitemap.xml'), sitemap, 'utf8')
writeFileSync(join(dist, 'sitemaps.xml'), sitemap, 'utf8')

// Real static file so Pages never serves 404.html as robots.txt. Explicitly allows Bing and AI crawlers.
const robots = `User-agent: *
Allow: /
Disallow: /pay/
Disallow: /index.html
Disallow: /*/index.html

User-agent: Bingbot
Allow: /
Disallow: /pay/
Disallow: /index.html
Disallow: /*/index.html

User-agent: Googlebot
Allow: /
Disallow: /pay/
Disallow: /index.html
Disallow: /*/index.html

User-agent: GPTBot
Allow: /
Disallow: /pay/
Disallow: /index.html
Disallow: /*/index.html

User-agent: OAI-SearchBot
Allow: /
Disallow: /pay/
Disallow: /index.html
Disallow: /*/index.html

User-agent: ChatGPT-User
Allow: /
Disallow: /pay/
Disallow: /index.html
Disallow: /*/index.html

User-agent: ClaudeBot
Allow: /
Disallow: /pay/
Disallow: /index.html
Disallow: /*/index.html

User-agent: Claude-SearchBot
Allow: /
Disallow: /pay/
Disallow: /index.html
Disallow: /*/index.html

User-agent: PerplexityBot
Allow: /
Disallow: /pay/
Disallow: /index.html
Disallow: /*/index.html

User-agent: Google-Extended
Allow: /
Disallow: /pay/
Disallow: /index.html
Disallow: /*/index.html

User-agent: Applebot-Extended
Allow: /
Disallow: /pay/
Disallow: /index.html
Disallow: /*/index.html

Sitemap: ${SITE}/sitemap.xml
# LLMs: ${SITE}/llms.txt
`
writeFileSync(join(dist, 'robots.txt'), robots, 'utf8')
writeFileSync(join(dist, 'robot.txt'), robots, 'utf8')
writeFileSync(join(root, 'public', 'robots.txt'), robots, 'utf8')
writeFileSync(join(root, 'public', 'robot.txt'), robots, 'utf8')

// Preserve rich public/llms.txt and public/llms-full.txt (do not overwrite with bare URLs).
const pubLlmsPath = join(root, 'public', 'llms.txt')
const pubLlmsFullPath = join(root, 'public', 'llms-full.txt')
const fallbackLlms = [
  `# ${SITE.replace('https://', '')}`,
  '',
  `> EasyPeeze Technologies - custom software, websites, mobile apps, SEO, AEO, GEO.`,
  '',
  '## Pages',
  ...routes.map((r) => `- ${r === '/' ? SITE + '/' : SITE + r + '/'}`),
  '',
].join('\n')
const llms = existsSync(pubLlmsPath)
  ? readFileSync(pubLlmsPath, 'utf8').replace(/^Last updated:.*$/m, `Last updated: ${today}`)
  : fallbackLlms
const llmsFull = existsSync(pubLlmsFullPath)
  ? readFileSync(pubLlmsFullPath, 'utf8').replace(/^Generated:.*$/m, `Generated: ${today}`)
  : llms
writeFileSync(join(dist, 'llms.txt'), llms, 'utf8')
writeFileSync(join(dist, 'LLM.txt'), llms, 'utf8')
writeFileSync(join(dist, 'llms-full.txt'), llmsFull, 'utf8')
if (existsSync(pubLlmsPath)) writeFileSync(pubLlmsPath, llms, 'utf8')
if (existsSync(pubLlmsFullPath)) writeFileSync(pubLlmsFullPath, llmsFull, 'utf8')

for (const name of ['CNAME', '.nojekyll']) {
  const src = join(root, 'public', name)
  if (existsSync(src)) copyFileSync(src, join(dist, name))
}

// Fail closed: GitHub Pages folders without index.html → 301 → 404 (GSC Redirect error).
{
  const { readdirSync, writeFileSync: writeStub } = await import('node:fs')
  const skip = new Set(['.git', '.github', 'node_modules'])
  const map = {
    '/assets/': '/',
    '/images/': '/',
    '/fonts/': '/',
    '/models/': '/',
  }
  function redirectFor(urlDir) {
    const keys = Object.keys(map).sort((a, b) => b.length - a.length)
    for (const key of keys) {
      if (urlDir === key || urlDir.startsWith(key)) return map[key]
    }
    return '/'
  }
  function orphans(current, list = []) {
    let entries
    try {
      entries = readdirSync(current, { withFileTypes: true })
    } catch {
      return list
    }
    const hasIndex = entries.some((e) => e.isFile() && e.name.toLowerCase() === 'index.html')
    const kids = entries.filter((e) => !skip.has(e.name) && !e.name.startsWith('.'))
    if (!hasIndex && kids.length > 0 && current !== dist) {
      const rel = current.slice(dist.length).replace(/\\/g, '/').replace(/^\/?/, '/').replace(/\/?$/, '/')
      list.push(rel === '//' ? '/' : rel)
    }
    for (const ent of kids) {
      if (ent.isDirectory()) orphans(join(current, ent.name), list)
    }
    return list
  }
  let missing = orphans(dist)
  for (const urlDir of missing) {
    const targetPath = redirectFor(urlDir)
    const targetAbs = SITE + (targetPath === '/' ? '/' : targetPath.replace(/\/?$/, '/'))
    const dir = join(dist, urlDir.replace(/^\//, '').replace(/\/$/, ''))
    writeStub(
      join(dir, 'index.html'),
      `<!DOCTYPE html>\n<html lang="en-IN"><head>\n<meta charset="utf-8" />\n<meta name="robots" content="noindex" />\n<link rel="canonical" href="${targetAbs}" />\n<meta http-equiv="refresh" content="0; url=${targetAbs}" />\n<title>Moved</title>\n</head><body><h1>Moved</h1><p><a href="${targetAbs}">Continue</a></p></body></html>\n`,
      'utf8',
    )
    console.log(`dir-index stub: ${urlDir} → ${targetPath}`)
  }
  missing = orphans(dist)
  if (missing.length) {
    throw new Error(
      `Orphan public folders without index.html (GSC Redirect error risk): ${missing.join(', ')}. See .cursor/rules/static-site-gsc-hygiene.mdc`,
    )
  }
  if (!existsSync(join(dist, 'services', 'index.html'))) {
    throw new Error('dist/services/index.html missing - /services must be a real hub, not 301→404')
  }
  const nf = readFileSync(join(dist, '404.html'), 'utf8')
  if (!/name="robots" content="[^"]*noindex/i.test(nf)) {
    throw new Error('404.html must be noindex')
  }
  if (/rel="canonical" href="[^"]*\/404\.html/i.test(nf)) {
    throw new Error('404.html must not self-canonical')
  }
}

console.log(`SEO build: wrote ${written} HTML pages + sitemap (${routes.length} urls)`)
