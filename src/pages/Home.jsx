import { useRef } from 'react'
import { Link } from 'react-router-dom'
import {
  motion,
  useScroll,
  useTransform,
  useMotionValue,
  useSpring,
  useReducedMotion,
} from 'framer-motion'
import MagneticButton from '../components/MagneticButton'
import Terminal from '../components/Terminal'
import HeroTitle from '../components/HeroTitle'
import FloatingBits from '../components/FloatingBits'
import MorphBlob from '../components/MorphBlob'

export default function Home() {
  const reduce = useReducedMotion()
  const heroRef = useRef(null)
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  })
  const meshY = useTransform(scrollYProgress, [0, 1], [0, 160])
  const copyY = useTransform(scrollYProgress, [0, 1], [0, 80])
  const stageY = useTransform(scrollYProgress, [0, 1], [0, -40])
  const heroOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.35])

  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const smx = useSpring(mx, { stiffness: 80, damping: 20 })
  const smy = useSpring(my, { stiffness: 80, damping: 20 })
  const orbAx = useTransform(smx, (v) => v * 1.4)
  const orbAy = useTransform(smy, (v) => v * 1.2)

  const onHeroMove = (e) => {
    if (reduce || !heroRef.current) return
    const r = heroRef.current.getBoundingClientRect()
    const px = (e.clientX - r.left) / r.width - 0.5
    const py = (e.clientY - r.top) / r.height - 0.5
    mx.set(px * 28)
    my.set(py * 18)
  }

  return (
    <div className="home-fold">
      <section
        className="hero"
        ref={heroRef}
        onPointerMove={onHeroMove}
        onPointerLeave={() => {
          mx.set(0)
          my.set(0)
        }}
      >
        <motion.div className="hero-bg" aria-hidden="true" style={{ y: meshY, opacity: heroOpacity }}>
          <motion.div className="hero-mesh" style={{ x: smx, y: smy }} />
          <div className="hero-grid" />
          <motion.div className="hero-orb hero-orb-a" style={{ x: orbAx, y: orbAy }} />
          <div className="hero-orb hero-orb-b" />
          <div className="hero-orb hero-orb-c" />
          <FloatingBits />
          <MorphBlob />
        </motion.div>
        <div className="container hero-inner">
          <div className="hero-layout">
            <motion.div className="hero-copy" style={{ y: copyY }}>
              <HeroTitle />
              <p className="hero-sub hero-in" style={{ '--d': '120ms' }}>
                From custom software and mobile apps to modern websites, we turn your ideas into
                powerful digital solutions built around your business.
              </p>
              <div className="hero-cta hero-in" style={{ '--d': '220ms' }}>
                <MagneticButton to="/free-website-review/" className="btn btn-primary btn-call">
                  Book a free website review
                </MagneticButton>
                <MagneticButton to="/pricing/" className="btn btn-ghost">
                  See pricing
                </MagneticButton>
              </div>
            </motion.div>
            <motion.div className="hero-stage" style={{ y: stageY }}>
              <div className="ai-proof">
                <Terminal />
                <div className="pixel-row" aria-hidden="true">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <span
                      key={i}
                      className="pixel pixel-pulse"
                      style={{ '--pd': `${1.8 + i * 0.18}s`, '--pdl': `${i * 0.12}s` }}
                    />
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <section className="proof-strip" aria-label="Proof points">
        <div className="container">
          <ul>
            <li>Live in 7 days</li>
            <li>SEO, AEO and GEO ready</li>
            <li>Fixed starting prices</li>
            <li>Based in Hyderabad</li>
          </ul>
          <p className="section-note">
            Learn <Link to="/faq/seo-aeo-geo-explained/">how SEO, AEO and GEO differ</Link>.
          </p>
        </div>
      </section>
    </div>
  )
}
