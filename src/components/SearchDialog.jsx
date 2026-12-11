import { useEffect, useMemo, useRef, useState } from 'react'
import { atlasSubjects } from '../data/atlas.js'

export default function SearchDialog({ onClose, onNavigate }) {
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const inputRef = useRef(null)
  const panelRef = useRef(null)

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    return atlasSubjects
      .filter((s) => !q || `${s.name} ${s.domain} ${s.classification} ${s.summary}`.toLowerCase().includes(q))
      .slice(0, 12)
  }, [query])

  const clampedIndex = results.length ? Math.min(activeIndex, results.length - 1) : -1

  useEffect(() => {
    const previous = document.activeElement
    const oldOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    inputRef.current?.focus()

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
        return
      }
      if (event.key === 'Tab') {
        const items = [...panelRef.current.querySelectorAll('input,button,a[href]')].filter((item) => !item.disabled)
        if (!items.length) return
        const first = items[0]
        const last = items[items.length - 1]
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first.focus()
        }
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = oldOverflow
      previous?.focus?.()
    }
  }, [onClose])

  const handleInputKeyDown = (event) => {
    if (!results.length) return
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActiveIndex((prev) => (prev + 1) % results.length)
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActiveIndex((prev) => (prev - 1 + results.length) % results.length)
    } else if (event.key === 'Enter' && clampedIndex >= 0 && results[clampedIndex]) {
      event.preventDefault()
      onNavigate(`subject/${results[clampedIndex].id}`)
      onClose()
    }
  }

  return (
    <div className="search-scrim" onMouseDown={onClose}>
      <section
        ref={panelRef}
        className="search-panel"
        role="dialog"
        aria-modal="true"
        aria-label="Search Arcadia atlas"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="search-title">
          <span>SEARCH ARCADIA</span>
          <button type="button" onClick={onClose} aria-label="Close search">
            ESC
          </button>
        </div>

        <label className="visually-hidden" htmlFor="arcadia-search">
          Search astronomical subjects
        </label>
        <input
          id="arcadia-search"
          ref={inputRef}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            setActiveIndex(0)
          }}
          onKeyDown={handleInputKeyDown}
          placeholder="Search worlds, stars, galaxies…"
          autoComplete="off"
        />

        <ul className="search-results" aria-label="Search results">
          {results.map((subject, index) => (
            <li key={subject.id}>
              <a
                href={`#subject/${subject.id}`}
                className={index === clampedIndex ? 'is-highlighted' : undefined}
                onMouseEnter={() => setActiveIndex(index)}
                onClick={onClose}
              >
                <span>{subject.name}</span>
                <small>{subject.domain} · {subject.contentStatus}</small>
                <i aria-hidden="true">↗</i>
              </a>
            </li>
          ))}
          {!results.length && <li className="no-results">No subjects match “{query.trim()}”.</li>}
        </ul>
      </section>
    </div>
  )
}
