const sections = [
  {
    title: 'What ARCADIA collects',
    paragraphs: [
      'The current ARCADIA app has no accounts, contact forms, advertising, analytics, or in-app tracking. Search and exploration run in your browser. The app does not set cookies or use local or session storage.',
    ],
  },
  {
    title: 'Requests to this site',
    paragraphs: [
      'ARCADIA is delivered as a static website. If you access it through a hosting provider, that provider may process standard request details, such as your IP address, browser information, and request time, in server or security logs. The provider’s own privacy terms govern those logs.',
      'The typefaces and Earth image used by the app are served with the site; they are not fetched from a separate font or image service.',
    ],
  },
  {
    title: 'Scientific references',
    paragraphs: [
      'Source links are shown with astronomical subjects. ARCADIA does not contact those external sites just to display a page. If you choose to open a reference, the destination site receives your request and its privacy policy applies.',
    ],
  },
  {
    title: 'Changes to this page',
    paragraphs: [
      'This statement describes the current app. If a future version adds accounts, forms, analytics, or other data practices, this page should be revised before those features are used.',
    ],
  },
  {
    title: 'Questions',
    paragraphs: [
      'You can raise a privacy question in the project’s public GitHub issue tracker. Please do not include private or sensitive information in a public issue.',
    ],
    link: { href: 'https://github.com/AaravParallax/arcadia/issues', label: 'Open the ARCADIA issue tracker' },
  },
]

export default function PrivacyPolicy() {
  return (
    <main id="main-content" className="privacy-page page-shell">
      <article className="privacy-copy">
        <h1>Privacy, in plain terms.</h1>
        <p className="privacy-updated">Last updated 12 December 2026</p>
        {sections.map((section) => (
          <section className="privacy-section" key={section.title}>
            <h2>{section.title}</h2>
            <div>
              {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              {section.link && (
                <a href={section.link.href} target="_blank" rel="noreferrer">
                  {section.link.label} ↗
                </a>
              )}
            </div>
          </section>
        ))}
      </article>
    </main>
  )
}
