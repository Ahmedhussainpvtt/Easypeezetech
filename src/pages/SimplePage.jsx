import { Link, useNavigate } from 'react-router-dom'
import { useEffect } from 'react'
import { motion } from 'framer-motion'
import Reveal from '../components/Reveal'
import PageHero from '../components/PageHero'
import MagneticButton from '../components/MagneticButton'
import ContactForm from '../components/ContactForm'
import CalendarIcon from '../components/CalendarIcon'
import { EMAIL, BOOKING_URL, PRICING_CARDS, PRICING_FAQS, PRICING_NOTE } from '../data/site'
import { stagger, scaleIn, fadeUp } from '../motion'
import privacyHtml from '../data/privacyHtml.js'
import termsHtml from '../data/termsHtml.js'

function HtmlPage({ html }) {
  const navigate = useNavigate()

  useEffect(() => {
    const root = document.getElementById('legal-html-root')
    if (!root) return undefined
    const onClick = (e) => {
      const a = e.target.closest('[data-to]')
      if (!a) return
      e.preventDefault()
      navigate(a.getAttribute('data-to'))
    }
    root.addEventListener('click', onClick)
    return () => root.removeEventListener('click', onClick)
  }, [navigate, html])

  return <div id="legal-html-root" dangerouslySetInnerHTML={{ __html: html }} />
}

export function About() {
  return (
    <>
      <PageHero>
        <div className="container">
          <Reveal className="section-kicker">About</Reveal>
          <Reveal as="h1">A small agency that fights for your outcome</Reveal>
          <Reveal as="p">
            We are not a factory floor of tickets. We are a tight team that works hard, stays close
            to the people who hire us, and actually loves seeing customers win.
          </Reveal>
          <div className="hero-cta" style={{ marginTop: '1.75rem' }}>
            <MagneticButton to="/contact" className="btn btn-primary">
              Work with us
            </MagneticButton>
            <MagneticButton to="/pricing" className="btn btn-ghost">
              See pricing
            </MagneticButton>
          </div>
        </div>
      </PageHero>
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container prose">
          <Reveal as="h2">We are small on purpose</Reveal>
          <Reveal as="p">
            EasyPeeze Technologies is a small agency by choice. That means you are not lost behind
            layers of account managers. When you message us, the people building your product are in
            the loop. We sweat the details, we answer fast, and we stay supportive long after the
            launch party ends.
          </Reveal>
          <Reveal as="p">
            We really love our customers. Not as a slogan on a wall. As a working rule: clear
            communication, honest scope, patient hand-holding when something is new, and zero ego
            when feedback arrives. Your success is the only scoreboard that matters to us.
          </Reveal>
          <Reveal as="h2">Who we are</Reveal>
          <Reveal as="p">
            We help founders and operators ship digital products: websites, mobile apps, custom
            software, desktop tools, and the SEO / AEO / GEO layer that makes those products easier
            to find on Google and in answer-style results.
          </Reveal>
          <Reveal as="h2">How we work</Reveal>
          <ul>
            <li>Ship systems, not slide decks</li>
            <li>Measure outcomes: leads, retention, citations, not vanity screenshots</li>
            <li>Keep IP with the client</li>
            <li>Use AI for velocity. Keep humans on taste, care and accountability</li>
            <li>Treat every customer like the reason we get to do this work</li>
          </ul>
          <Reveal as="h2">Where we work</Reveal>
          <Reveal as="p">
            India-first delivery with remote collaboration for clients across India, the Middle
            East, the UK, the US and beyond.
          </Reveal>
          <p>
            <MagneticButton to="/contact" className="btn btn-primary">
              Work with us
            </MagneticButton>
          </p>
        </div>
      </section>
    </>
  )
}

export function Pricing() {
  return (
    <>
      <PageHero>
        <div className="container">
          <Reveal className="section-kicker">Pricing</Reveal>
          <Reveal as="h1">Simple, honest pricing</Reveal>
          <Reveal as="p">
            Every project is different. Here's where each service starts, so you know if we're a fit
            before we talk.
          </Reveal>
          <p className="review-banner">
            <Link to="/free-website-review/">Not sure what you need? Book a free website review call.</Link>
          </p>
        </div>
      </PageHero>
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <h2 className="sr-only">Starting prices by service</h2>
          <motion.div
            className="price-grid"
            variants={stagger(0.08)}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
          >
            {PRICING_CARDS.map((card) => (
              <motion.article
                key={card.title}
                className="price-card"
                variants={scaleIn}
                whileHover={{ y: -10, scale: 1.02 }}
              >
                <h3>{card.title}</h3>
                {card.lines.map((line, i) => (
                  <p key={line} className={i === 0 ? 'from' : undefined}>
                    {line}
                  </p>
                ))}
                <MagneticButton to="/contact" className="btn btn-primary">
                  Get a Quote
                </MagneticButton>
              </motion.article>
            ))}
          </motion.div>
          <p className="section-note">{PRICING_NOTE}</p>
        </div>
      </section>
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <Reveal className="section-kicker">FAQ</Reveal>
          <Reveal className="section-title" as="h2">
            Questions about starting prices
          </Reveal>
          <div className="faq">
            {PRICING_FAQS.map(([q, a], i) => (
              <Reveal key={q} as="details" delay={i * 0.05}>
                <summary>{q}</summary>
                <p>{a}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}

const REVIEW_CHECKS = [
  'Speed',
  'Mobile experience',
  'Google search visibility',
  'AI search visibility',
  "What's stopping visitors from contacting you",
]

export function FreeWebsiteReview() {
  return (
    <>
      <PageHero>
        <div className="container">
          <Reveal className="section-kicker">Free website review</Reveal>
          <Reveal as="h1">Get a free website review call.</Reveal>
          <Reveal as="p">
            Book a short call and we'll review your current website live, covering speed, mobile,
            Google and AI search visibility, and what's stopping visitors from contacting you.
          </Reveal>
          <div className="hero-cta" style={{ marginTop: '1.75rem' }}>
            <MagneticButton href={BOOKING_URL} external className="btn btn-primary">
              <CalendarIcon />
              Book my free review
            </MagneticButton>
          </div>
        </div>
      </PageHero>
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container contact-grid">
          <div>
            <Reveal className="section-kicker">What we check</Reveal>
            <Reveal as="h2" className="section-title">
              On the call
            </Reveal>
            <ul className="check-list">
              {REVIEW_CHECKS.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <p className="section-note">The review happens on the call.</p>
          </div>
          <Reveal variants={fadeUp}>
            <ContactForm variant="review" source="easypeezetech.com/free-website-review" />
          </Reveal>
        </div>
      </section>
    </>
  )
}

export function Contact() {
  return (
    <>
      <PageHero>
        <div className="container">
          <Reveal className="section-kicker">Contact</Reveal>
          <Reveal as="h1">Get a scoped quote</Reveal>
          <Reveal as="p">
            Send a short brief. We reply within 24 hours on business days with fit, rough timeline
            and next steps. No phone tag. No spam.
          </Reveal>
        </div>
      </PageHero>
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container contact-grid">
          <Reveal variants={fadeUp}>
            <ContactForm />
          </Reveal>
          <div className="prose">
            <Reveal as="h2">How we reply</Reveal>
            <Reveal as="p">
              This form emails the EasyPeeze team directly and confirms on this page once it is sent.
              Prefer email? Write <a href={`mailto:${EMAIL}`}>{EMAIL}</a> with your brief.
            </Reveal>
            <Reveal as="h2">What happens next</Reveal>
            <ul>
              <li>We confirm fit within 24 hours on business days</li>
              <li>You get a written scope outline</li>
              <li>We agree fixed or phased pricing before build starts</li>
            </ul>
            <p>
              <Link to="/pricing">See starting prices</Link> if you want ballpark numbers first.
            </p>
            <p className="section-note">
              By submitting, you agree we may contact you about your enquiry. See our{' '}
              <Link to="/privacy">privacy policy</Link> and <Link to="/terms">terms</Link>.
            </p>
          </div>
        </div>
      </section>
    </>
  )
}

export function Privacy() {
  return <HtmlPage html={privacyHtml} />
}

export function Terms() {
  return <HtmlPage html={termsHtml} />
}

export function NotFound() {
  return (
    <PageHero>
      <div className="container">
        <Reveal className="section-kicker">Error</Reveal>
        <Reveal as="h1">Page not found</Reveal>
        <MagneticButton to="/" className="btn btn-primary">
          Go home
        </MagneticButton>
      </div>
    </PageHero>
  )
}
