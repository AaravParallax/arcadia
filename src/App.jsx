import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { atlasSubjects, domains, journeys, subjectById } from './data/atlas.js'
import HomePage from './components/HomePage.jsx'
import PrivacyPolicy from './components/PrivacyPolicy.jsx'
import SearchDialog from './components/SearchDialog.jsx'
import './App.css'

const loadJourneyPage = () => import('./components/JourneyMode.jsx')
const SceneCanvas = lazy(() => import('./components/SceneCanvas.jsx'))
const JourneyPage = lazy(loadJourneyPage)

function SceneView(props) {
  return (
    <Suspense fallback={<div className="scene-loading scene-loading--quiet" aria-hidden="true" />}>
      <SceneCanvas {...props} />
    </Suspense>
  )
}

function routeFromHash() {
  const value = window.location.hash.slice(1)
  if (value === 'privacy') return { page: 'privacy' }
  if (value.startsWith('subject/')) return { page: 'subject', id: value.slice(8) }
  if (value === 'journey') return { page: 'journey-index' }
  if (value.startsWith('journey/')) return { page: 'journey', journeyId: value.slice(8) }
  if (value === 'search') return { page: 'search' }
  if (value === 'explore') return { page: 'explore' }
  if (value.startsWith('explore/')) return { page: 'explore', domain: value.slice(8) }
  return { page: 'home' }
}

function Link({ to, children, className, ...props }) {
  const warmJourney = to.startsWith('journey')
    ? { onMouseEnter: loadJourneyPage, onFocus: loadJourneyPage, onTouchStart: loadJourneyPage }
    : undefined

  return (
    <a href={`#${to}`} className={className} {...warmJourney} {...props}>
      {children}
    </a>
  )
}

function ArcadiaMark() {
  return (
    <svg className="brand-mark" viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <circle cx="14" cy="14" r="9.5" stroke="currentColor" strokeOpacity="0.32" strokeWidth="1" />
      <ellipse cx="14" cy="14" rx="12" ry="4.6" stroke="currentColor" strokeWidth="1.15" transform="rotate(-28 14 14)" />
      <circle cx="14" cy="14" r="2.2" fill="#ccb98b" />
    </svg>
  )
}

function Header({ route, onSearch }) {
  const isJourney = route.page === 'journey' || route.page === 'journey-index'
  const isExplore = route.page === 'explore' || route.page === 'subject'
  const isFloating = route.page === 'home' || route.page === 'journey'

  return (
    <header className={`masthead${isFloating ? ' is-floating' : ''}`}>
      <Link to="home" className="wordmark" aria-label="Arcadia home">
        <ArcadiaMark />
        <span>ARCADIA</span>
      </Link>
      <nav aria-label="Primary navigation">
        <Link to="journey" aria-current={isJourney ? 'page' : undefined}>
          Journey
        </Link>
        <Link to="explore" aria-current={isExplore ? 'page' : undefined}>
          Atlas
        </Link>
        <button type="button" onClick={onSearch} aria-label="Search the Arcadia atlas">
          Search
        </button>
      </nav>
    </header>
  )
}

function Measurements({ items }) {
  if (!items.length) return null
  return (
    <section className="measurements" aria-label="Selected measurements">
      <h2>Selected measurements</h2>
      <dl>
        {items.map((item) => (
          <div className="measurement" key={item.label}>
            <dt>{item.label}</dt>
            <dd>
              <strong>{item.value}</strong>
              <span>{item.unit}</span>
              {item.qualifier && <small>{item.qualifier}</small>}
              <a href={item.source.url} target="_blank" rel="noreferrer" aria-label={`Source for ${item.label}: ${item.source.label}`}>
                Source ↗
              </a>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

function SubjectRow({ subject }) {
  return (
    <Link to={`subject/${subject.id}`} className="subject-row">
      <span className="subject-title-group">
        <span className="subject-name">{subject.name}</span>
        <span className={`subject-depth${subject.contentStatus === 'In-depth' ? ' is-in-depth' : ''}`}>
          {subject.contentStatus}
        </span>
      </span>
      <span className="subject-kind">{subject.classification}</span>
      <span className="row-arrow" aria-hidden="true">
        ↗
      </span>
    </Link>
  )
}

function Directory({ domainId }) {
  const selectedDomain = domainId && domains.find((domain) => domain.id === domainId)
  const listed = atlasSubjects.filter((subject) => !selectedDomain || subject.domain === selectedDomain.title)

  return (
    <main id="main-content" className="directory page-shell">
      <div className={`page-heading${selectedDomain ? ' domain-heading' : ''}`}>
        <div>
          <h1>{selectedDomain?.title || 'The Atlas'}</h1>
          <p className="lede">
            {selectedDomain?.note || 'Move between worlds, stars, galaxies, and cosmic structure.'}
          </p>
        </div>

        {selectedDomain ? (
          <aside className="domain-scene">
            <SceneView environment={selectedDomain.environment} label={`${selectedDomain.title}, conceptual scene`} />
          </aside>
        ) : (
          <p className="catalog-count">
            {listed.length} entries
          </p>
        )}
      </div>

      <nav className="domain-tabs" aria-label="Filter by astronomical domain">
        <Link to="explore" className={`domain-tab${!selectedDomain ? ' is-active' : ''}`}>
          All
        </Link>
        {domains.map((domain) => (
          <Link
            key={domain.id}
            to={`explore/${domain.id}`}
            className={`domain-tab${selectedDomain?.id === domain.id ? ' is-active' : ''}`}
          >
            {domain.title}
          </Link>
        ))}
      </nav>

      <div className="subject-list">
        {listed.map((subject) => (
          <SubjectRow key={subject.id} subject={subject} />
        ))}
      </div>
    </main>
  )
}

function SubjectPage({ id }) {
  const subject = subjectById[id] || subjectById['observable-universe']
  const related = [...new Set([...subject.relatedIds, ...subject.childrenIds].filter((key) => key !== subject.parentId))]
    .map((key) => subjectById[key])
    .filter(Boolean)
  const selectSubject = useCallback((subjectId) => {
    window.location.hash = `subject/${subjectId}`
  }, [])
  const selectedMoonSystems = ['jupiter', 'saturn', 'uranus', 'neptune', 'pluto'].includes(subject.id)

  return (
    <main id="main-content" className="subject-page page-shell">
      <div className="subject-stage">
        <div className="subject-content">
          <div className="breadcrumb">
            <Link to="explore">Atlas</Link>
            <span aria-hidden="true">/</span>
            <Link to={`explore/${subject.domainId}`}>{subject.domain}</Link>
          </div>
          <article className="subject-article">
            <h1>{subject.name}</h1>
            <p className="subject-visual-status">
              {subject.contentStatus} · {subject.visualization.status}
            </p>
            <p className="subject-intro">{subject.intro}</p>
          </article>
        </div>
        <aside className="subject-view">
          <SceneView
            environment={subject.visualization.type}
            subjectId={subject.id}
            onSelect={subject.id === 'solar-system' ? selectSubject : undefined}
            label={`${subject.name}; ${subject.visualizationNote}`}
          />
        </aside>
      </div>

      <section className="subject-details">
        <div className="subject-facts">
          <Measurements items={subject.measurements} />
          {subject.parentId && subjectById[subject.parentId] && (
            <p className="parent-reference">
              Part of <Link to={`subject/${subject.parentId}`}>{subjectById[subject.parentId].name} ↗</Link>
            </p>
          )}
        </div>

        <div className="subject-reading">
          {subject.deepDive && (
            <details className="deep-dive">
              <summary>
                <span>Deep dive</span>
                <span aria-hidden="true">+</span>
              </summary>
              <div>
                {subject.deepDive.paragraphs.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
                <div className="deep-dive-sources">
                  {subject.deepDive.sources.map((source) => (
                    <a key={source.url} href={source.url} target="_blank" rel="noreferrer">
                      {source.label} ↗
                    </a>
                  ))}
                </div>
              </div>
            </details>
          )}

          <section className="subject-related">
            <h2>Connected subjects</h2>
            {selectedMoonSystems && (
              <p className="relationship-note">
                Selected satellites are shown here.{' '}
                <a href="https://science.nasa.gov/solar-system/moons/facts/" target="_blank" rel="noreferrer">
                  NASA moon lists ↗
                </a>
              </p>
            )}
            {related.length ? (
              related.map((item) => <SubjectRow key={item.id} subject={item} />)
            ) : (
              <p>Related entries are being curated.</p>
            )}
          </section>

          <details className="subject-sources">
            <summary>
              <span>References and visual notes</span>
              <span aria-hidden="true">+</span>
            </summary>
            <div>
              <p>{subject.visualizationNote}</p>
              {subject.sources.map((source) => (
                <a key={source.url} href={source.url} target="_blank" rel="noreferrer">
                  {source.label} ↗
                </a>
              ))}
            </div>
          </details>
        </div>
      </section>
    </main>
  )
}

function JourneyIndex() {
  return (
    <main id="main-content" className="journey-index page-shell">
      <div className="page-heading">
        <div>
          <h1>Guided journeys</h1>
          <p className="lede">Four scroll-driven routes through the observatory.</p>
        </div>
      </div>
      <div className="journey-list">
        {journeys.map((journey, index) => (
          <Link key={journey.id} to={`journey/${journey.id}`} className="journey-option">
            <span>{String(index + 1).padStart(2, '0')}</span>
            <div>
              <h2>{journey.title}</h2>
              <p>{journey.subtitle}</p>
            </div>
            <i aria-hidden="true">↗</i>
          </Link>
        ))}
      </div>
    </main>
  )
}

export default function App() {
  const [route, setRoute] = useState(routeFromHash)
  const [searchOpen, setSearchOpen] = useState(routeFromHash().page === 'search')

  useEffect(() => {
    const update = () => {
      const next = routeFromHash()
      setRoute(next)
      setSearchOpen(next.page === 'search')
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', update)

    const onKey = (event) => {
      if (event.key === '/' && !['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) {
        event.preventDefault()
        setSearchOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)

    return () => {
      window.removeEventListener('hashchange', update)
      window.removeEventListener('keydown', onKey)
    }
  }, [])

  const closeSearch = useCallback(() => {
    setSearchOpen(false)
    if (window.location.hash === '#search') {
      window.history.replaceState(null, '', '#home')
      setRoute({ page: 'home' })
    }
  }, [])

  const navigateTo = useCallback((to) => {
    window.location.hash = to
  }, [])

  return (
    <div className="arcadia-app">
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

      <Header route={route} onSearch={() => setSearchOpen(true)} />

      {route.page === 'home' && <HomePage Link={Link} />}
      {route.page === 'privacy' && <PrivacyPolicy />}
      {route.page === 'explore' && <Directory domainId={route.domain} />}
      {route.page === 'subject' && <SubjectPage id={route.id} />}
      {route.page === 'journey-index' && <JourneyIndex />}
      {route.page === 'journey' && (
        <Suspense fallback={<main id="main-content" className="scene-loading scene-loading--quiet page-shell" aria-busy="true" />}>
          <JourneyPage journeyId={route.journeyId} Link={Link} />
        </Suspense>
      )}

      <footer className="site-footer">
        <div className="footer-brand">
          <ArcadiaMark />
          <span>ARCADIA</span>
          <span className="footer-credit">Made by <strong>Aarav Rathod</strong></span>
        </div>
        <span className="footer-note">Sources cited per subject</span>
        <nav className="footer-links" aria-label="Footer navigation">
          <Link to="journey">Journey</Link>
          <Link to="explore">Atlas</Link>
          <Link to="privacy">Privacy</Link>
          <button type="button" onClick={() => setSearchOpen(true)}>
            Search
          </button>
        </nav>
      </footer>

      {searchOpen && <SearchDialog onClose={closeSearch} onNavigate={navigateTo} />}
    </div>
  )
}
