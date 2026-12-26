import {
  BRAND,
  SITE,
  SERVICES,
  SOCIALS,
  TAGLINE,
  PRICING_CARDS,
  PRICING_FAQS,
  PRICING_NOTE,
  HOME_FAQS,
  BOOKING_URL,
} from '../data/site.js'
import faqData from '../data/faqTopics.js'
import glossaryTerms from '../data/glossaryTerms.js'
import { getService, SERVICE_SLUGS } from '../data/services.js'
import { BLOG_POSTS, getPost, BLOG_AUTHOR } from '../data/blogPosts.js'

const OG = `${SITE}/assets/og-image.jpg`

function abs(path) {
  const p = path.startsWith('/') ? path : `/${path}`
  return `${SITE}${p.endsWith('/') || p === '/' ? p : `${p}/`}`.replace(/([^:]\/)\/+/g, '$1')
}

export function orgGraph(pageUrl, title, desc) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${SITE}/#organization`,
        name: BRAND,
        url: `${SITE}/`,
        logo: `${SITE}/assets/logo-mark.png`,
        email: 'info@easypeezetech.com',
        slogan: TAGLINE,
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Hyderabad',
          addressRegion: 'Telangana',
          addressCountry: 'IN',
        },
        areaServed: 'IN',
        sameAs: [
          ...SOCIALS.map((s) => s.href),
          'https://easypeeze.com/',
          'https://kharchlog.com/',
          'https://github.com/Ahmedhussainpvtt/easypeezetech',
        ],
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE}/#website`,
        url: `${SITE}/`,
        name: BRAND,
        publisher: { '@id': `${SITE}/#organization` },
        inLanguage: 'en-IN',
      },
      {
        '@type': 'WebPage',
        '@id': `${pageUrl}#webpage`,
        url: pageUrl,
        name: title,
        description: desc,
        isPartOf: { '@id': `${SITE}/#website` },
        publisher: { '@id': `${SITE}/#organization` },
        inLanguage: 'en-IN',
      },
    ],
  }
}

export function faqJsonLd(questions) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: questions.map(([q, a]) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a },
    })),
  }
}

export function termJsonLd(term, url) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'DefinedTerm',
        '@id': `${url}#term`,
        name: term.title,
        description: term.short,
        inDefinedTermSet: `${SITE}/glossary/`,
        url,
      },
      {
        '@type': 'WebPage',
        '@id': `${url}#webpage`,
        url,
        name: `${term.title} | Glossary | ${BRAND}`,
        description: term.short,
        isPartOf: { '@id': `${SITE}/#website` },
        about: { '@id': `${url}#term` },
      },
    ],
  }
}

/** Normalize pathname → meta payload */
export function metaForPath(pathname) {
  const path = (pathname || '/').replace(/\/+$/, '') || '/'

  if (path === '/') {
    const title = `${BRAND} | Custom Software Development, Mobile Apps, Websites, SEO, AEO, GEO`
    const desc = `${BRAND} builds custom software, mobile apps, websites, SEO, AEO and GEO for startups and growing businesses in India and worldwide.`
    const keywords =
      'custom software development company India, website development company India, mobile app development company India, SEO company India, AEO, GEO, hire developers India, workflow automation'
    return {
      path: '/',
      title,
      desc,
      keywords,
      canonical: abs('/'),
      jsonld: [orgGraph(abs('/'), title, desc), faqJsonLd(HOME_FAQS.map(({ q, a }) => [q, a]))],
      crawlHtml: crawlHome(),
    }
  }

  const staticPages = {
    '/about': {
      title: `About | ${BRAND}`,
      desc: `About ${BRAND}: a small India software agency for websites, apps, custom software, SEO, AEO and GEO.`,
      keywords: 'about EasyPeeze Technologies, software company India, custom software agency India',
      crawl: `<h1>About ${BRAND}</h1><p>A small agency that fights for your outcome. We build websites, mobile apps, custom software, desktop tools, and SEO / AEO / GEO.</p>`,
    },
    '/pricing': {
      title: `Simple, honest pricing | ${BRAND}`,
      desc: `Every project is different. Starting prices for websites, apps, custom software, SEO and AI search, and business automation from ${BRAND}.`,
      keywords: 'software development cost India, website development cost India, mobile app cost India, SEO retainer India',
      crawl: crawlPricing(),
    },
    '/free-website-review': {
      title: `Free website review call | ${BRAND}`,
      desc: `Book a short call and we'll review your current website live, covering speed, mobile, Google and AI search visibility, and what's stopping visitors from contacting you.`,
      keywords: 'free website review, website speed check, mobile website review, Google and AI search visibility',
      crawl: crawlFreeReview(),
    },
    '/contact': {
      title: `Contact | ${BRAND}`,
      desc: `Contact ${BRAND} for a scoped quote on software, apps, websites, SEO or automation.`,
      keywords: 'contact EasyPeeze Technologies, hire software company India, request quote',
      crawl: `<h1>Contact</h1><p>Send your goals and constraints. Email info@easypeezetech.com.</p>`,
    },
    '/blog': {
      title: `Blog | ${BRAND}`,
      desc: `Deep guides on custom software, mobile apps, websites, SEO, AEO, GEO and hiring a development company in India.`,
      keywords: 'software blog India, GEO AEO SEO guides, custom software cost India, Flutter vs React Native',
      crawl: crawlBlogHub(),
    },
    '/privacy': {
      title: `Privacy policy | ${BRAND}`,
      desc: `Privacy policy for ${BRAND}.`,
      keywords: 'privacy policy',
      crawl: `<h1>Privacy policy</h1>`,
    },
    '/terms': {
      title: `Terms | ${BRAND}`,
      desc: `Terms of use for ${BRAND}.`,
      keywords: 'terms of use',
      crawl: `<h1>Terms</h1>`,
    },
    '/faq': {
      title: `FAQ | ${faqData.count}+ Software, Apps, SEO and Pricing Answers | ${BRAND}`,
      desc: `Frequently asked questions about website development, mobile apps, custom software, SEO, GEO and hiring ${BRAND} in India. ${faqData.count}+ indexed answers across ${faqData.topicCount} topic pages.`,
      keywords:
        'software development FAQ India, website cost FAQ, mobile app cost FAQ, SEO FAQ, hire software company India, custom software development company India FAQ',
      crawl: crawlFaqHub(),
    },
    '/glossary': {
      title: `Glossary | Software, Apps, SEO and Automation Terms | ${BRAND}`,
      desc: `Plain-language glossary of website development, mobile apps, custom software, SEO, AEO, GEO and automation terms from ${BRAND}.`,
      keywords:
        'software glossary, SEO glossary, GEO meaning, AEO meaning, custom software definition, mobile app development meaning',
      crawl: crawlGlossaryHub(),
    },
    '/services': {
      title: `Services | Websites, Apps, Custom Software, SEO | ${BRAND}`,
      desc: `Browse ${BRAND} services: website development, mobile apps, custom software, desktop apps, SEO, AEO, GEO and workflow automation for India and worldwide.`,
      keywords:
        'software development services India, website development company, mobile app development, custom software, SEO AEO GEO services',
      crawl: crawlServicesHub(),
    },
  }

  if (staticPages[path]) {
    const s = staticPages[path]
    const extra =
      path === '/faq'
        ? [faqJsonLd((faqData.preview || []).slice(0, 20))]
        : path === '/pricing'
          ? [faqJsonLd(PRICING_FAQS)]
          : []
    return {
      path,
      title: s.title,
      desc: s.desc,
      keywords: s.keywords,
      canonical: abs(path),
      jsonld: [orgGraph(abs(path), s.title, s.desc), ...extra],
      crawlHtml: s.crawl,
    }
  }

  const faqMatch = path.match(/^\/faq\/([^/]+)$/)
  if (faqMatch) {
    const topic = faqData.topics.find((t) => t.slug === faqMatch[1])
    if (topic) {
      const title = topic.seoTitle || `${topic.title} | FAQ | ${BRAND}`
      const desc = topic.seoDesc || topic.desc
      return {
        path,
        title,
        desc,
        keywords: `${topic.title}, ${BRAND} FAQ, software FAQ India`,
        canonical: abs(path),
        jsonld: [orgGraph(abs(path), title, desc), faqJsonLd(topic.qs)],
        crawlHtml: crawlFaqTopic(topic),
      }
    }
  }

  const glossMatch = path.match(/^\/glossary\/([^/]+)$/)
  if (glossMatch) {
    const term = glossaryTerms.find((t) => t.slug === glossMatch[1])
    if (term) {
      const title = term.seoTitle || `${term.title} | Glossary | ${BRAND}`
      return {
        path,
        title,
        desc: term.seoDesc || term.short,
        keywords: `${term.title}, ${term.title} meaning, ${term.title} definition, ${BRAND}`,
        canonical: abs(path),
        jsonld: [termJsonLd(term, abs(path))],
        crawlHtml: crawlTerm(term),
      }
    }
  }

  const svcMatch = path.match(/^\/services\/([^/]+)$/)
  if (svcMatch) {
    const s = getService(svcMatch[1])
    if (s) {
      const title = `${s.h1} | ${BRAND}`
      const keywords = `${s.navTitle}, ${s.navTitle} India, ${BRAND}, ${s.bullets.slice(0, 3).join(', ')}`
      return {
        path,
        title,
        desc: s.desc,
        keywords,
        canonical: abs(path),
        jsonld: [orgGraph(abs(path), title, s.desc), faqJsonLd(s.faqs || [])],
        crawlHtml: crawlService(s),
      }
    }
  }

  const blogMatch = path.match(/^\/blog\/([^/]+)$/)
  if (blogMatch) {
    const post = getPost(blogMatch[1])
    if (post) {
      const title = post.seoTitle || `${post.title} | ${BRAND}`
      const image = `${SITE}/assets/${post.image || post.coverFallback || 'og-image.jpg'}`
      return {
        path,
        title,
        desc: post.seoDesc || post.desc,
        keywords: post.keywords,
        canonical: abs(path),
        ogImage: image,
        ogType: 'article',
        jsonld: [
          orgGraph(abs(path), title, post.desc),
          articleJsonLd(post, abs(path), image),
          faqJsonLd(post.faqs || []),
        ],
        crawlHtml: crawlBlogPost(post),
      }
    }
  }

  const title = `${BRAND} | Custom Software, Mobile Apps, Websites, SEO`
  const desc = `${BRAND} - custom software, mobile apps, websites, SEO, AEO and GEO.`
  return {
    path,
    title,
    desc,
    keywords: 'EasyPeeze Technologies, custom software India',
    canonical: abs(path === '/' ? '/' : path),
    jsonld: [orgGraph(abs(path), title, desc)],
    crawlHtml: `<h1>${BRAND}</h1>`,
  }
}

export function allSeoRoutes() {
  const routes = [
    '/',
    '/about',
    '/pricing',
    '/free-website-review',
    '/contact',
    '/blog',
    ...BLOG_POSTS.map((p) => `/blog/${p.slug}`),
    '/privacy',
    '/terms',
    '/faq',
    '/glossary',
    '/services',
    ...SERVICES.map((s) => `/services/${s.slug}`),
    ...SERVICE_SLUGS.map((s) => `/services/${s}`),
    ...faqData.topics.map((t) => `/faq/${t.slug}`),
    ...glossaryTerms.map((t) => `/glossary/${t.slug}`),
  ]
  return [...new Set(routes)]
}

function crawlServicesHub() {
  return `<h1>Services</h1><p>Website development, mobile apps, custom software, desktop apps, SEO, AEO, GEO and workflow automation.</p>
<ul>${SERVICES.map((s) => `<li><a href="/services/${s.slug}/">${esc(s.title)}</a> - ${esc(s.desc)}</li>`).join('')}</ul>`
}

export function articleJsonLd(post, url, image) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.desc,
    image,
    datePublished: post.date,
    dateModified: post.updated || post.date,
    author: { '@type': 'Organization', name: BLOG_AUTHOR, url: `${SITE}/` },
    publisher: {
      '@type': 'Organization',
      name: BRAND,
      logo: { '@type': 'ImageObject', url: `${SITE}/assets/logo-mark.png` },
    },
    mainEntityOfPage: url,
    inLanguage: 'en-IN',
  }
}

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function crawlHome() {
  return `<h1>${esc(BRAND)}</h1>
<p>Custom software, mobile apps, websites, desktop apps, SEO, AEO, GEO, and workflow automation for startups and growing businesses in India and worldwide.</p>
<ul>${SERVICES.map((s) => `<li><a href="/services/${s.slug}/">${esc(s.title)}</a> - ${esc(s.desc)}</li>`).join('')}</ul>
<p><a href="/faq/seo-aeo-geo-explained/">how SEO, AEO and GEO differ</a></p>
<section><h2>FAQs</h2>${HOME_FAQS.map(
    (f) => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`,
  ).join('')}</section>`
}

function crawlFreeReview() {
  return `<h1>Get a free website review call.</h1>
<p>Book a short call and we'll review your current website live, covering speed, mobile, Google and AI search visibility, and what's stopping visitors from contacting you.</p>
<h2>What we check</h2>
<ul>
<li>Speed</li>
<li>Mobile experience</li>
<li>Google search visibility</li>
<li>AI search visibility</li>
<li>What's stopping visitors from contacting you</li>
</ul>
<p><a href="${BOOKING_URL}">Book my free review</a></p>
<p>The review happens on the call.</p>`
}

function crawlFaqHub() {
  return `<h1>FAQs</h1><p>${faqData.count}+ direct answers across ${faqData.topicCount} topic pages.</p>
<nav>${faqData.topics.map((t) => `<a href="/faq/${t.slug}/"><strong>${esc(t.title)}</strong> - ${esc(t.desc)}</a>`).join('<br/>')}</nav>
<section>${(faqData.preview || [])
    .map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`)
    .join('')}</section>`
}

function crawlFaqTopic(topic) {
  const more = (topic.readMore || [])
    .map(([label, to]) => `<a href="${esc(to)}/">${esc(label)}</a>`)
    .join(', ')
  return `<h1>${esc(topic.title)}</h1><p>${esc(topic.desc)}</p>
${topic.qs.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}${more ? `<p>Related: ${more}</p>` : ''}`
}

function crawlGlossaryHub() {
  return `<h1>Glossary</h1><p>Short, clear definitions of the words people use when they hire a software company in India.</p>
${glossaryTerms.map((t) => `<a href="/glossary/${t.slug}/"><strong>${esc(t.title)}</strong> - ${esc(t.short)}</a>`).join('<br/>')}`
}

function crawlTerm(term) {
  const more = (term.readMore || [])
    .map(([label, to]) => `<a href="${esc(to)}/">${esc(label)}</a>`)
    .join(', ')
  return `<h1>${esc(term.title)}</h1><p>${esc(term.short)}</p><h2>Definition</h2><p>${esc(term.long)}</p>${more ? `<p>Related: ${more}</p>` : ''}`
}

function crawlPricing() {
  const cards = PRICING_CARDS.map(
    (card) =>
      `<article><h2>${esc(card.title)}</h2>${card.lines.map((line) => `<p>${esc(line)}</p>`).join('')}<p><a href="/contact/">Get a Quote</a></p></article>`,
  ).join('')
  const faqs = PRICING_FAQS.map(
    ([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`,
  ).join('')
  return `<h1>Simple, honest pricing</h1><p>Every project is different. Here's where each service starts, so you know if we're a fit before we talk.</p>${cards}<p>${esc(PRICING_NOTE)}</p><h2>Questions about starting prices</h2>${faqs}`
}

function crawlService(s) {
  const price = s.startsFrom ? `<p><a href="/pricing/">Starts from ${esc(s.startsFrom)}</a></p>` : ''
  return `<h1>${esc(s.h1)}</h1>${price}<p>${esc(s.desc)}</p>
<ul>${(s.bullets || []).map((b) => `<li>${esc(b)}</li>`).join('')}</ul>
${(s.features || []).map((f) => `<h2>${esc(f.title)}</h2><p>${esc(f.text)}</p>`).join('')}
<section><h2>${esc(s.section?.faq_h2 || 'FAQ')}</h2>${(s.faqs || [])
    .map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`)
    .join('')}</section>${s.slug === 'seo-aeo-geo' ? `<p>Related: <a href=\"/faq/seo-aeo-geo-explained/\">how SEO, AEO and GEO differ</a></p>` : ''}`
}

function crawlBlogHub() {
  return `<h1>Blog</h1><p>Deep guides on software, apps, SEO, AEO, GEO and hiring in India.</p>
${BLOG_POSTS.map(
    (p) =>
      `<article><h2><a href="/blog/${p.slug}/">${esc(p.title)}</a></h2><time datetime="${esc(p.date)}">${esc(p.date)}</time><p>${esc(p.desc)}</p></article>`,
  ).join('')}`
}

function crawlBlogPost(post) {
  const body = post.sections
    .map((s) => {
      const bits = s.blocks
        .map((b) => {
          if (b.type === 'h3') return `<h3>${esc(b.text)}</h3>`
          if (b.type === 'ul') return `<ul>${b.items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>`
          return `<p>${esc(b.text)}</p>`
        })
        .join('')
      return `<h2>${esc(s.h2)}</h2>${bits}`
    })
    .join('')
  const faqs = (post.faqs || [])
    .map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`)
    .join('')
  return `<article><h1>${esc(post.title)}</h1><p>${esc(post.desc)}</p>${body}<h2>FAQs</h2>${faqs}</article>`
}
