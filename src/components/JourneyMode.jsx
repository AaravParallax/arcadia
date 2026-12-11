import { useEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import SceneCanvas from './SceneCanvas.jsx'
import { journeys, subjectById } from '../data/atlas.js'

gsap.registerPlugin(ScrollTrigger)

export default function JourneyMode({ journeyId, Link }) {
  const progressRef = useRef(0)
  const sceneRef = useRef(null)
  const rootRef = useRef(null)
  const triggerRef = useRef(null)
  const [active, setActive] = useState(0)
  const [reducedMotion, setReducedMotion] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )

  const journey = journeys.find((item) => item.id === journeyId) || journeys[0]
  const journeyEnvironments = useMemo(() => journey.chapters.map((chapter) => chapter.environment), [journey])

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReducedMotion(preference.matches)
    preference.addEventListener?.('change', update)
    return () => preference.removeEventListener?.('change', update)
  }, [])

  useEffect(() => {
    const root = rootRef.current
    if (!root) return undefined

    const chapterCount = journey.chapters.length
    const state = { progress: 0 }
    const updateScene = (progress) => {
      const clamped = Math.max(0, Math.min(1, progress))
      const index = Math.min(chapterCount - 1, Math.round(clamped * (chapterCount - 1)))
      progressRef.current = reducedMotion ? index / Math.max(1, chapterCount - 1) : clamped
      setActive(index)
      sceneRef.current?.requestDraw?.()
    }

    const context = gsap.context(() => {
      if (reducedMotion) {
        triggerRef.current = ScrollTrigger.create({
          trigger: root,
          start: 'top top',
          end: 'bottom bottom',
          onUpdate: (self) => updateScene(self.progress),
          onRefresh: (self) => updateScene(self.progress),
        })
      } else {
        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: root,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.75,
            invalidateOnRefresh: true,
            onRefresh: (self) => updateScene(self.progress),
            onRefreshInit: () => {
              state.progress = 0
            },
          },
        })
        triggerRef.current = timeline.scrollTrigger
        timeline.to(state, {
          progress: 1,
          ease: 'none',
          onUpdate: () => updateScene(state.progress),
        })
      }
    }, root)

    ScrollTrigger.refresh()
    return () => {
      context.revert()
      triggerRef.current = null
    }
  }, [journey, reducedMotion])

  const jumpToChapter = (index) => {
    const trigger = triggerRef.current
    if (!trigger) return
    const progress = index / Math.max(1, journey.chapters.length - 1)
    const top = trigger.start + (trigger.end - trigger.start) * progress
    window.scrollTo({
      top,
      behavior: reducedMotion ? 'auto' : 'smooth',
    })
  }

  return (
    <main id="main-content" className="odyssey-stage journey-mode" ref={rootRef} style={{ minHeight: `${journey.chapters.length * 100}svh` }}>
      <div className="odyssey-visual">
        <SceneCanvas
          environment="journey"
          journeyEnvironments={journeyEnvironments}
          progressRef={progressRef}
          sceneRef={sceneRef}
          label={`${journey.title} — astronomical visualizations`}
        />
        <div className="odyssey-scrim" aria-hidden="true" />
        <div className="journey-hud-top">
          <span className="journey-route-title">{journey.title}</span>
          <Link to="journey" className="journey-switch-link">
            All routes
          </Link>
        </div>
        <nav className="journey-stops" aria-label="Jump to a journey chapter">
          {journey.chapters.map((chapter, index) => (
            <button
              key={chapter.subject}
              type="button"
              aria-label={`Go to chapter ${index + 1}: ${chapter.title}`}
              aria-current={active === index ? 'step' : undefined}
              onClick={() => jumpToChapter(index)}
            >
              <span>{String(index + 1).padStart(2, '0')}</span>
            </button>
          ))}
        </nav>
      </div>

      <div className="odyssey-chapters">
        {journey.chapters.map((chapter, index) => (
          <article
            key={chapter.subject}
            className={`odyssey-chapter${active === index ? ' active' : ''}`}
            aria-current={active === index ? 'step' : undefined}
          >
            <div className="odyssey-copy">
              <h1>{chapter.title}</h1>
              <p className="lede">{chapter.text}</p>
              <div className="odyssey-actions">
                <Link to={`subject/${chapter.subject}`} className="text-link">
                  Explore {subjectById[chapter.subject].name} <span aria-hidden="true">↗</span>
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>
    </main>
  )
}
