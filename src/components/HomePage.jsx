import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { domains } from '../data/atlas.js'

const SceneCanvas = lazy(() => import('./SceneCanvas.jsx'))

gsap.registerPlugin(ScrollTrigger)

function SceneView(props) {
  return (
    <Suspense fallback={<div className="scene-loading" role="status">Preparing observatory…</div>}>
      <SceneCanvas {...props} />
    </Suspense>
  )
}

export default function HomePage({ Link }) {
  const heroCopyRef = useRef(null)
  const indexSectionRef = useRef(null)
  const [previewEnv, setPreviewEnv] = useState('galaxy')
  const [previewTitle, setPreviewTitle] = useState('Galaxies')

  useEffect(() => {
    const hero = heroCopyRef.current
    const indexEl = indexSectionRef.current
    if (!hero || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined

    const ctx = gsap.context(() => {
      const items = hero.querySelectorAll('[data-hero-reveal]')
      gsap.from(items, {
        y: 18,
        opacity: 0,
        duration: 0.85,
        ease: 'power3.out',
        stagger: 0.09,
        clearProps: 'transform,opacity',
      })

      if (indexEl) {
        gsap.from(indexEl.querySelectorAll('[data-index-reveal]'), {
          y: 16,
          opacity: 0,
          duration: 0.7,
          ease: 'power2.out',
          stagger: 0.06,
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: indexEl,
            start: 'top 78%',
            once: true,
          },
        })
      }
    })

    return () => ctx.revert()
  }, [])

  return (
    <main id="main-content" className="home-main">
      <section className="landing" aria-labelledby="hero-heading">
        <div className="landing-copy" ref={heroCopyRef}>
          <h1 id="hero-heading" data-hero-reveal>
            Our place
            <br />
            in infinity.
          </h1>
          <p className="lede" data-hero-reveal>
            One world. An infinite universe.
          </p>
          <div className="landing-actions" data-hero-reveal>
            <Link to="journey/scale" className="primary-link">
              Begin the journey
              <svg aria-hidden="true" viewBox="0 0 20 20">
                <path d="M4 10h11M10 4l6 6-6 6" />
              </svg>
            </Link>
          </div>
        </div>

        <div className="landing-visual">
          <SceneView
            environment="earth"
            composition="hero"
            label="Earth rendered from NASA Blue Marble surface imagery with an artistic atmospheric rim and a procedural cloud layer"
          />
        </div>
      </section>

      <section className="home-index page-shell" ref={indexSectionRef} aria-labelledby="explore-heading">
        <div className="home-index-lead" data-index-reveal>
          <h2 id="explore-heading">Explore the universe.</h2>
          <div className="home-preview-stage" aria-hidden="true">
            <SceneView environment={previewEnv} label={`${previewTitle}, astronomical preview`} />
          </div>
        </div>

        <div className="home-domains" aria-label="Astronomical domains">
          {domains.map((domain) => (
            <Link
              key={domain.id}
              to={`explore/${domain.id}`}
              data-index-reveal
              onMouseEnter={() => {
                setPreviewEnv(domain.environment)
                setPreviewTitle(domain.title)
              }}
              onFocus={() => {
                setPreviewEnv(domain.environment)
                setPreviewTitle(domain.title)
              }}
            >
              <div>
                <strong>{domain.title}</strong>
                <small>{domain.note}</small>
              </div>
              <i aria-hidden="true">↗</i>
            </Link>
          ))}
        </div>
      </section>
    </main>
  )
}
