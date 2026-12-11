const nasa = (path) => `https://science.nasa.gov/${path}`

// Editorial content is deliberately short in the directory. Entries marked
// introductory are useful routes into the atlas, not claims of completeness.
export const domains = [
  { id: 'universe', title: 'Universe & time', note: 'Origins, expansion and cosmic history', environment: 'history' },
  { id: 'structure', title: 'Large-scale structure', note: 'The web, its filaments and voids', environment: 'cosmic-web' },
  { id: 'galaxies', title: 'Galaxies', note: 'The Milky Way and island universes', environment: 'galaxy' },
  { id: 'stars', title: 'Stars & remnants', note: 'Stellar lives, endings and extremes', environment: 'star' },
  { id: 'nebulae', title: 'Nebulae & star-forming regions', note: 'Gas, dust, stellar birth and stellar remains', environment: 'nebula' },
  { id: 'solar-system', title: 'Solar System', note: 'Our star, planets and smaller worlds', environment: 'solar-system' },
  { id: 'earth-moon', title: 'Earth & Moon', note: 'Our world and its natural satellite', environment: 'earth' },
  { id: 'missions', title: 'Missions & discoveries', note: 'How we observe and explore', environment: 'mission' },
]

const subjects = [
  ['observable-universe','The observable Universe','Universe & time','The region from which light has had time to reach us. Its boundary describes what can be observed from here, not necessarily the boundary of the entire Universe.','deep','cosmic-web',[],['universe/'], 'Introductory'],
  ['cosmic-history','A history written in light','Universe & time','The Universe changes over time. Astronomers reconstruct that history by observing light from different distances and epochs.','deep','history',['observable-universe','cosmic-microwave-background'],['universe/'], 'Introductory'],
  ['cosmic-microwave-background','Cosmic microwave background','Universe & time','The CMB is relic radiation from the early Universe, observed today at microwave wavelengths. Its tiny variations carry information about cosmic history.','deep','history',['cosmic-history','dark-matter'],['universe/','universe/cosmic-microwave-background/'], 'Introductory'],
  ['cosmic-web','The cosmic web','Large-scale structure','On the largest mapped scales, galaxies gather along filaments around vast underdense regions. The display here is a conceptual structure, not a survey dataset.','deep','cosmic-web',['galaxy-clusters','observable-universe','dark-matter'],['universe/'], 'Introductory'],
  ['galaxy-clusters','Galaxy clusters','Large-scale structure','Clusters are gravitationally bound collections of galaxies embedded in larger environments. They connect galaxy-scale structure to the cosmic web.','deep','galaxy',['cosmic-web','milky-way'],['universe/'], 'Introductory'],
  ['dark-matter','Dark matter','Universe & time','Dark matter is inferred from gravitational effects. Its underlying nature remains unknown; this entry distinguishes observations from candidate explanations.','deep','cosmic-web',['cosmic-microwave-background','cosmic-web'],['universe/'], 'Introductory'],
  ['dark-energy','Dark energy','Universe & time','The name given to whatever is driving the observed acceleration of cosmic expansion. Its physical explanation remains unsettled.','deep','history',['observable-universe','cosmic-history'],['universe/'], 'Introductory'],
  ['galaxies','Galaxies','Galaxies','Galaxies are systems of stars, gas, dust and dark matter. Their shapes and histories reflect how these components formed and interacted.','deep','galaxy',['milky-way','galaxy-clusters'],['universe/'], 'Introductory'],
  ['milky-way','The Milky Way','Galaxies','Our home galaxy, seen from within. Its structure is reconstructed using observations across many wavelengths and stellar populations.','deep','galaxy',['galaxies','sun','black-hole'],['universe/','universe/milky-way/'], 'Introductory'],
  ['stars','Stars','Stars & remnants','Stars are self-gravitating objects powered by nuclear fusion during much of their lives. Their mass shapes their evolution and eventual remnant.','deep','star',['stellar-evolution','sun','supernova'],['universe/'], 'Introductory'],
  ['nebulae','Nebulae & star-forming regions','Nebulae & star-forming regions','Nebulae are clouds of gas and dust. Some are stellar nurseries; others contain material shaped or returned by stars. Telescope composites encode selected wavelengths and are not necessarily true-colour views.','deep','nebula',['stars','stellar-evolution','supernova'],['universe/stars/','universe/stories/quick-reads/decoding-nebulae/'], 'Introductory'],
  ['stellar-evolution','Stellar evolution','Stars & remnants','A star’s life depends strongly on its initial mass. This pathway is an explanatory sequence, not a single universal track.','deep','star',['stars','white-dwarf','supernova','neutron-star'],['universe/'], 'Introductory'],
  ['supernova','Supernovae','Stars & remnants','Supernovae are several kinds of powerful stellar explosion with different causes and observable signatures.','deep','supernova',['stellar-evolution','neutron-star','black-hole'],['universe/'], 'Introductory'],
  ['white-dwarf','White dwarfs','Stars & remnants','Dense stellar remnants left by many stars after they exhaust the nuclear fuel available to them.','deep','star',['stellar-evolution','supernova'],['universe/'], 'Introductory'],
  ['neutron-star','Neutron stars','Stars & remnants','Compact remnants formed in some stellar explosions. Their extreme density and magnetic fields make them laboratories for physics.','deep','neutron-star',['pulsar','supernova','stellar-evolution'],['universe/'], 'Introductory'],
  ['pulsar','Pulsars','Stars & remnants','Pulsars are rotating neutron stars whose beams sweep across our line of sight, producing regular pulses of observed radiation.','deep','neutron-star',['neutron-star','stellar-evolution'],['universe/'], 'Introductory'],
  ['black-hole','Black holes','Stars & remnants','Regions whose gravity prevents light from escaping once it crosses the event horizon. The scene is explanatory artwork, not a relativistic simulation.','deep','black-hole',['milky-way','quasar','stellar-evolution'],['universe/'], 'Introductory'],
  ['quasar','Quasars','Galaxies','Extremely luminous active galactic nuclei powered by matter accreting around a supermassive black hole.','deep','black-hole',['black-hole','galaxies'],['universe/'], 'Introductory'],
  ['sun','The Sun','Solar System','The star at the center of the Solar System. This entry introduces its structure and activity; the visual is a schematic, not a live solar observation.','deep','sun',['heliosphere','earth','solar-system'],['solar-system/'], 'Introductory'],
  ['heliosphere','The heliosphere','Solar System','The vast region shaped by the solar wind and the interstellar environment around the Sun. Its boundary is not a hard surface.','deep','heliosphere',['sun','voyager'],['solar-system/'], 'Introductory'],
  ['solar-system','The Solar System','Solar System','A star, eight planets, dwarf planets, natural satellites and many smaller bodies bound together by gravity. Orbital displays are schematic unless stated otherwise.','deep','solar-system',['sun','mercury','venus','earth','mars','jupiter','saturn','uranus','neptune','pluto','ceres','eris','haumea','makemake','asteroids','comets'],['solar-system/'], 'Introductory'],
  ['mercury','Mercury','Solar System','The innermost planet, a rocky world with an ancient, heavily cratered surface.','intro','planet',['solar-system','sun'],['solar-system/planets/mercury/'], 'Introductory'],
  ['venus','Venus','Solar System','A rocky planet with a dense atmosphere and a surface transformed by extreme conditions.','intro','planet',['solar-system','earth'],['solar-system/planets/venus/'], 'Introductory'],
  ['earth','Earth','Earth & Moon','Our home world, shown with NASA’s Blue Marble: Next Generation surface map. The map is cloud-free; illumination and scale are artistic.','deep','earth',['moon','sun','solar-system'],['earth/'], 'Visualization available'],
  ['moon','Moon','Earth & Moon','Earth’s natural satellite. The color mosaic is presentation-adjusted and is not a scientific measurement of surface color.','deep','moon',['earth','solar-system'],['earth/moon/'], 'Visualization available'],
  ['mars','Mars','Solar System','A rocky planet with a geological record that preserves evidence of past environments and ongoing change.','intro','planet',['solar-system','phobos','deimos'],['solar-system/planets/mars/'], 'Introductory'],
  ['phobos','Phobos','Solar System','The larger of Mars’s two small natural satellites.','intro','moonlet',['mars','deimos'],['solar-system/planets/mars/moons/'], 'Introductory'],
  ['deimos','Deimos','Solar System','The smaller of Mars’s two natural satellites.','intro','moonlet',['mars','phobos'],['solar-system/planets/mars/moons/'], 'Introductory'],
  ['jupiter','Jupiter','Solar System','The largest planet in the Solar System, accompanied by a diverse system of natural satellites.','intro','planet',['solar-system','io','europa','ganymede','callisto'],['solar-system/planets/jupiter/'], 'Introductory'],
  ['io','Io','Solar System','A volcanically active moon of Jupiter, shaped by strong tidal interactions.','intro','moonlet',['jupiter','europa'],['solar-system/planets/jupiter/moons/'], 'Introductory'],
  ['europa','Europa','Solar System','An icy moon of Jupiter with strong evidence for a subsurface ocean.','intro','moonlet',['jupiter','ganymede'],['solar-system/planets/jupiter/moons/'], 'Introductory'],
  ['ganymede','Ganymede','Solar System','Jupiter’s largest moon and the largest moon in the Solar System.','intro','moonlet',['jupiter','europa'],['solar-system/planets/jupiter/moons/'], 'Introductory'],
  ['callisto','Callisto','Solar System','A large, heavily cratered moon of Jupiter.','intro','moonlet',['jupiter','ganymede'],['solar-system/planets/jupiter/moons/'], 'Introductory'],
  ['saturn','Saturn','Solar System','A giant planet whose ring system and many moons form a varied environment for exploration.','intro','planet',['solar-system','titan','enceladus','rhea'],['solar-system/planets/saturn/'], 'Introductory'],
  ['titan','Titan','Solar System','Saturn’s largest moon, with a dense atmosphere and surface lakes and seas of liquid hydrocarbons.','intro','moonlet',['saturn'],['solar-system/planets/saturn/moons/'], 'Introductory'],
  ['enceladus','Enceladus','Solar System','An icy moon of Saturn with active plumes observed by the Cassini mission.','intro','moonlet',['saturn','titan'],['solar-system/planets/saturn/moons/'], 'Introductory'],
  ['rhea','Rhea','Solar System','A large icy moon orbiting Saturn.','intro','moonlet',['saturn','enceladus'],['solar-system/planets/saturn/moons/'], 'Introductory'],
  ['uranus','Uranus','Solar System','An ice giant with an unusual axial orientation and a faint ring system.','intro','planet',['solar-system','titania'],['solar-system/planets/uranus/'], 'Introductory'],
  ['titania','Titania','Solar System','The largest moon of Uranus.','intro','moonlet',['uranus'],['solar-system/planets/uranus/moons/'], 'Introductory'],
  ['neptune','Neptune','Solar System','The most distant of the eight planets from the Sun, with a dynamic atmosphere and a system of moons.','intro','planet',['solar-system','triton'],['solar-system/planets/neptune/'], 'Introductory'],
  ['triton','Triton','Solar System','Neptune’s largest moon, moving in a retrograde orbit.','intro','moonlet',['neptune'],['solar-system/planets/neptune/moons/'], 'Introductory'],
  ['ceres','Ceres','Solar System','A dwarf planet in the asteroid belt and a differentiated world with evidence of geological activity.','intro','dwarf-planet',['solar-system','asteroids'],['solar-system/dwarf-planets/'], 'Introductory'],
  ['pluto','Pluto','Solar System','A dwarf planet in the Kuiper Belt, explored at close range by NASA’s New Horizons mission.','deep','dwarf-planet',['solar-system','new-horizons','charon'],['solar-system/dwarf-planets/'], 'Introductory'],
  ['charon','Charon','Solar System','The largest moon of Pluto, forming a distinctive binary dwarf-planet system.','intro','moonlet',['pluto'],['solar-system/dwarf-planets/pluto/'], 'Introductory'],
  ['eris','Eris','Solar System','A distant dwarf planet whose discovery helped prompt a reassessment of planetary classification.','intro','dwarf-planet',['pluto','solar-system'],['solar-system/dwarf-planets/'], 'Introductory'],
  ['haumea','Haumea','Solar System','A rapidly rotating dwarf planet beyond Neptune.','intro','dwarf-planet',['solar-system','makemake'],['solar-system/dwarf-planets/'], 'Introductory'],
  ['makemake','Makemake','Solar System','A dwarf planet in the Kuiper Belt.','intro','dwarf-planet',['solar-system','haumea'],['solar-system/dwarf-planets/'], 'Introductory'],
  ['asteroids','Asteroids','Solar System','Small rocky bodies with varied origins and histories. Their populations are studied through telescopic surveys and spacecraft missions.','intro','small-body',['solar-system','ceres'],['solar-system/small-bodies/'], 'Introductory'],
  ['comets','Comets','Solar System','Icy small bodies whose activity changes as they approach the Sun.','intro','small-body',['solar-system','sun'],['solar-system/small-bodies/'], 'Introductory'],
  ['exoplanets','Exoplanets','Stars & remnants','Planets orbiting stars beyond the Sun. Discoveries use several methods, each with different sensitivities and limits.','deep','planetary-system',['stars','solar-system'],['universe/'], 'Introductory'],
  ['hubble','Hubble Space Telescope','Missions & discoveries','A space observatory whose archive spans decades of observations across visible, ultraviolet and near-infrared light.','intro','mission',['galaxies','cosmic-history'],['missions/'], 'Introductory'],
  ['webb','James Webb Space Telescope','Missions & discoveries','A space observatory designed primarily for infrared astronomy, studying objects from nearby worlds to early galaxies.','intro','mission',['galaxies','cosmic-history','exoplanets'],['missions/'], 'Introductory'],
  ['voyager','Voyager missions','Missions & discoveries','Two NASA spacecraft that explored the outer planets and continue to study the space beyond the heliosphere.','intro','mission',['heliosphere','solar-system'],['missions/'], 'Introductory'],
  ['new-horizons','New Horizons','Missions & discoveries','NASA’s mission that performed the first close flyby of Pluto and continued into the Kuiper Belt.','intro','mission',['pluto','solar-system'],['missions/'], 'Introductory'],
  ['open-questions','Open questions','Universe & time','A curated entry point to questions where evidence, interpretation or theory remains incomplete. Each topic should state what is known and what remains uncertain.','deep','history',['dark-matter','dark-energy','cosmic-web'],['universe/'], 'Introductory'],
]

const sources = {
  deep: [{ label: 'NASA Science · Universe topics', url: nasa('universe/') }],
  intro: [{ label: 'NASA Science · Solar System facts', url: nasa('solar-system/solar-system-facts/') }],
  sun: [{ label: 'NASA Science · Sun facts', url: nasa('sun/facts/') }],
  stars: [{ label: 'NASA Science · Stars', url: nasa('universe/stars/') }],
  galaxies: [{ label: 'NASA Science · Galaxies', url: nasa('universe/galaxies/') }],
  largeScale: [{ label: 'NASA Science · Large-scale structures', url: nasa('universe/galaxies/large-scale-structures/') }],
  blackHoles: [{ label: 'NASA Science · Black holes', url: nasa('universe/black-holes/') }],
  exoplanets: [{ label: 'NASA Science · Exoplanet detection methods', url: nasa('exoplanets/facts/') }],
  earth: [{ label: 'NASA Earth Observatory · Blue Marble: Next Generation', url: 'https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/base-map/' }],
  moon: [{ label: 'NASA Science · Moons: facts', url: nasa('solar-system/moons/facts/') }, { label: 'NASA Goddard · Moon map credits', url: 'https://science.nasa.gov/svs/cgi-moon-kit/' }],
  planet: [{ label: 'NASA Science · Planets', url: nasa('solar-system/planets/') }],
  mercury: [{ label: 'NASA Science · Mercury facts', url: nasa('mercury/facts/') }],
  venus: [{ label: 'NASA Science · Venus facts', url: nasa('venus/venus-facts/') }],
  mars: [{ label: 'NASA Science · Mars facts', url: nasa('mars/facts/') }],
  jupiter: [{ label: 'NASA Science · Jupiter facts', url: nasa('jupiter/jupiter-facts/') }],
  saturn: [{ label: 'NASA Science · Saturn facts', url: nasa('saturn/facts/') }],
  uranus: [{ label: 'NASA Science · Voyager Uranus fact sheet', url: nasa('mission/voyager/fact-sheet/') }],
  neptune: [{ label: 'NASA Science · Voyager Neptune fact sheet', url: nasa('mission/voyager/fact-sheet/') }],
  dwarf: [{ label: 'NASA Science · About the planets (dwarf planets)', url: nasa('solar-system/planets/') }],
  mission: [{ label: 'NASA Science · Astrophysics missions', url: nasa('astrophysics/') }],
  dark: [{ label: 'NASA Science · Dark matter', url: nasa('dark-matter/') }],
  nebulae: [
    { label: 'NASA Science · Stars', url: nasa('universe/stars/') },
    { label: 'NASA Science · Decoding nebulae', url: nasa('universe/stories/quick-reads/decoding-nebulae/') },
  ],
}

const measurementSources = {
  universe: { label: 'NASA Science · What is the Universe?', url: 'https://science.nasa.gov/exoplanets/what-is-the-universe/' },
  earth: { label: 'NASA Science · Earth facts', url: 'https://science.nasa.gov/earth/facts/' },
  moon: { label: 'NASA Science · Moon facts', url: 'https://science.nasa.gov/moon/facts/' },
  solarSystem: { label: 'NASA Science · Solar System facts', url: nasa('solar-system/solar-system-facts/') },
  sun: { label: 'NASA Science · Sun facts', url: nasa('sun/facts/') },
  galaxies: { label: 'NASA Science · Galaxies', url: nasa('universe/galaxies/') },
  largeScale: { label: 'NASA Science · Large-scale structures', url: nasa('universe/galaxies/large-scale-structures/') },
  mercury: { label: 'NASA Science · Mercury facts', url: nasa('mercury/facts/') },
  venus: { label: 'NASA Science · Venus facts', url: nasa('venus/venus-facts/') },
  mars: { label: 'NASA Science · Mars facts', url: nasa('mars/facts/') },
  jupiter: { label: 'NASA Science · Jupiter facts', url: nasa('jupiter/jupiter-facts/') },
  saturn: { label: 'NASA Science · Saturn facts', url: nasa('saturn/facts/') },
  uranus: { label: 'NASA Science · Voyager Uranus fact sheet', url: nasa('mission/voyager/fact-sheet/') },
  neptune: { label: 'NASA Science · Voyager Neptune fact sheet', url: nasa('mission/voyager/fact-sheet/') },
}
const deepDives = {
  'cosmic-history': {
    paragraphs: ['Current NASA material describes the Universe as about 13.8 billion years old. The estimate comes from comparing the ages of the oldest stars with measurements of the Universe’s expansion; it is a scientific estimate, not a dated event observed directly.'],
    sources: [measurementSources.universe],
  },
  earth: {
    paragraphs: ['The globe uses NASA’s cloud-free Blue Marble: Next Generation base map. The scene adds an understated procedural cloud layer and an artistically rendered atmospheric edge; neither represents current weather or a live observation. Lighting, view angle and relative scale are also composed for this atlas.'],
    sources: [{ label: 'NASA Earth Observatory · Blue Marble: Next Generation', url: 'https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/base-map/' }],
  },
  moon: {
    paragraphs: ['The mean Earth–Moon distance is an average across an elliptical orbit, so the actual separation changes. NASA’s observing guide gives the changing range and explains how it affects the apparent size of the Moon in the sky.'],
    sources: [measurementSources.moon, { label: 'NASA Science · Daily Moon Guide and orbital range', url: 'https://science.nasa.gov/moon/daily-moon-guide/' }],
  },
  'solar-system': {
    paragraphs: ['The Solar System formed from a disk of gas and dust about 4.6 billion years ago. In the hotter inner disk, rocky material could persist; farther out, ices and gases accumulated into the giant planets. This formation history helps explain why the planets differ, while leaving room for migration and later evolution.'],
    sources: [measurementSources.solarSystem],
  },
  mercury: {
    paragraphs: [
      'Mercury is a small, rocky planet with an unusually large metallic core and a surface densely marked by impact craters. Its orbit is noticeably elliptical, so its distance from the Sun changes substantially during each revolution.',
      'Mercury rotates once in about 59 Earth days and completes three rotations for every two orbits. The resulting solar day lasts about 176 Earth days. With almost no atmosphere to retain heat, its surface experiences extreme temperature swings; the view here is a conceptual globe, not a mapped MESSENGER data product.',
    ],
    sources: [measurementSources.mercury],
  },
  venus: {
    paragraphs: [
      'Venus is similar to Earth in size, but a dense carbon dioxide atmosphere traps heat through an intense greenhouse effect. The surface is hot enough to melt lead, and the atmospheric pressure there is about 93 times Earth’s sea-level pressure.',
      'Venus rotates slowly in the opposite direction from most planets: one rotation takes longer than its 225-day orbit. Radar mapping by missions such as Magellan reveals a volcanic, deformed landscape beneath persistent clouds. This atlas view is a conceptual visualization, not a radar map.',
    ],
    sources: [measurementSources.venus, { label: 'NASA Science · Magellan mission', url: nasa('mission/magellan/') }],
  },
  mars: {
    paragraphs: [
      'Mars is a cold desert world with a thin atmosphere, polar ice caps, volcanoes, canyons and changing weather. Its reddish appearance comes from iron-bearing minerals in surface dust and rock; close to the ground, Martian terrain includes brown, gold and tan tones as well as red.',
      'Orbital and rover observations document geological evidence for ancient environments that were warmer and wetter than those on Mars today. The length of a Martian day is close to Earth’s, while its orbit takes 687 Earth days. This conceptual view does not reproduce a specific elevation or imagery dataset.',
    ],
    sources: [measurementSources.mars],
  },
  jupiter: {
    paragraphs: [
      'Jupiter is a hydrogen-and-helium giant with no solid surface on which a spacecraft could land. Its cloud bands are shaped by fast rotation and powerful east–west jet streams; the Great Red Spot is a long-lived atmospheric storm observed for centuries.',
      'NASA’s Juno mission measures Jupiter’s gravity and magnetic field to probe the planet below its clouds. Jupiter’s large moons are distinct worlds in their own right, including volcanic Io and icy Europa. The rendered globe is conceptual artwork, not a current Juno observation or a scaled atmospheric model.',
    ],
    sources: [measurementSources.jupiter, { label: 'NASA Science · Juno mission', url: nasa('mission/juno/') }],
  },
  saturn: {
    paragraphs: [
      'Saturn is a hydrogen-and-helium giant without a well-defined solid surface. Its equatorial diameter is much larger than its polar diameter, and its visible atmosphere contains bands, jet streams and storms beneath the changing light of its extensive ring system.',
      'The Cassini mission studied Saturn and its moons from orbit for 13 years. It observed water-rich plumes from Enceladus and the hydrocarbon lakes of Titan, illustrating why the planetary system is an important part of Saturn’s story. This view is explanatory artwork rather than Cassini data.',
    ],
    sources: [measurementSources.saturn, { label: 'NASA Science · Cassini mission', url: nasa('mission/cassini/') }],
  },
  uranus: {
    paragraphs: [
      'Uranus is an ice giant with an atmosphere composed mainly of hydrogen and helium, with methane contributing to its blue-green appearance. Its rotation axis is tipped by about 98 degrees, leaving the planet to orbit the Sun on its side relative to most planets.',
      'Voyager 2 remains the only spacecraft to have visited Uranus at close range. The encounter revealed rings, moons and a strongly tilted magnetic field. The atlas scene is conceptual and does not represent a live observation or a detailed atmospheric map.',
    ],
    sources: [measurementSources.uranus],
  },
  neptune: {
    paragraphs: [
      'Neptune is an ice giant and the most distant of the eight planets from the Sun. Its atmosphere is dynamic: Voyager 2 observed large dark storm systems and bright high-altitude clouds despite the weak sunlight reaching the planet.',
      'Voyager 2 made the only close spacecraft encounter with Neptune in 1989. The planet completes an orbit in about 165 Earth years and rotates in roughly 16 hours. The blue globe here is a conceptual view, not a calibrated color composite or current weather map.',
    ],
    sources: [measurementSources.neptune],
  },
  sun: {
    paragraphs: [
      'The Sun is plasma rather than a solid globe. The bright layer we see is the photosphere; beneath it, energy moves outward through radiative and convective regions after being produced by fusion in the core.',
      'Above the photosphere, the chromosphere and corona form a much more extended atmosphere. Magnetic activity can produce flares and coronal mass ejections. The corona is far hotter than the layers below it, and the details of its heating remain an active research problem. This scene is schematic, not a live solar observation.',
    ],
    sources: [measurementSources.sun],
  },
  stars: {
    paragraphs: [
      'Stars form when gravity gathers and compresses material in cold molecular clouds. Their initial mass strongly affects how quickly they use their fuel: massive stars evolve more rapidly, while many lower-mass stars can shine for far longer.',
      'A Sun-like star is expected to shed its outer layers and leave a white dwarf. More massive stars can end in core collapse, leaving a neutron star or black hole in some cases. These are branching outcomes, not one universal sequence.',
    ],
    sources: [{ label: 'NASA Science · Stars', url: nasa('universe/stars/') }],
  },
  'milky-way': {
    paragraphs: [
      'We map the Milky Way from inside its disk. Its structure is inferred from stars, gas, dust and measurements across many wavelengths; the familiar face-on views are carefully constructed illustrations, not photographs taken from outside the Galaxy.',
      'NASA describes the stellar disk as spanning more than 100,000 light-years. The Solar System lies within the disk and takes about 240 million years to complete one orbit around the Galactic center. Both values are large-scale estimates.',
    ],
    sources: [measurementSources.galaxies],
  },
  galaxies: {
    paragraphs: [
      'Galaxies range from compact systems to structures containing vast populations of stars, gas and dust. Spiral, elliptical and irregular forms describe broad patterns; a galaxy’s appearance can also change through star formation, interactions and mergers.',
      'A galaxy is not an isolated island in every context. Many belong to groups or clusters, and these environments connect individual galaxies to the larger cosmic web. Telescope composites can combine different wavelengths, so their colors may encode measurements rather than natural-color appearance.',
    ],
    sources: [measurementSources.galaxies, measurementSources.largeScale],
  },
  'galaxy-clusters': {
    paragraphs: [
      'Galaxy clusters are gravitationally bound communities containing hundreds to thousands of galaxies. Their members share an environment that also includes very hot, diffuse gas and substantial mass that is not visible as ordinary starlight.',
      'Clusters sit within larger structures, but superclusters are generally not bound as a single object. The distinction matters: a dramatic large-scale visualization can show connected structure without implying that every visible region will collapse into one system.',
    ],
    sources: [measurementSources.largeScale],
  },
  'cosmic-web': {
    paragraphs: [
      'Galaxy surveys show that matter is not distributed uniformly: galaxies and clusters trace long filaments, sheets and lower-density voids. Gravity amplified small differences in the early distribution of matter over cosmic time.',
      'The visual here is an explanatory construction, not a map of measured galaxies or a direct image of dark matter. Research combines observations, distance measurements and simulations to infer the web’s three-dimensional structure.',
    ],
    sources: [measurementSources.largeScale, { label: 'NASA Hubble · Mapping the cosmic web', url: nasa('mission/hubble/science/science-highlights/mapping-the-cosmic-web/') }],
  },
  'dark-matter': {
    paragraphs: [
      'Dark matter is inferred through gravity rather than seen by its own emitted or reflected light. Evidence includes the motions of stars and galaxies, the behavior of galaxy clusters and the bending of background light by foreground mass.',
      'These observations support the presence of unseen mass, but they do not yet identify what dark matter is made of. Candidate explanations remain under investigation; this atlas treats the composition as unresolved.',
    ],
    sources: [{ label: 'NASA Science · Dark matter', url: nasa('dark-matter/') }],
  },
  'black-hole': {
    paragraphs: [
      'An event horizon is a boundary in spacetime, not a solid surface. A black hole itself does not send light back to a telescope; astronomers study its influence on nearby stars, hot material, radiation and gravitational waves.',
      'Bright rings or disks in illustrations represent glowing matter and lensing around the object, not the black hole’s surface. The ARCADIA view is explanatory artwork and does not numerically solve general relativity.',
    ],
    sources: [{ label: 'NASA Science · Black holes', url: nasa('universe/black-holes/') }, { label: 'NASA Science · Anatomy of a black hole', url: nasa('universe/black-holes/anatomy/') }],
  },
  exoplanets: {
    paragraphs: [
      'Most exoplanets are found indirectly. In the transit method, a planet passing in front of its star causes a small, repeating dip in the star’s measured brightness. In the radial-velocity method, a planet’s gravity makes its star move slightly, shifting the star’s spectrum.',
      'Each method favors different systems and planet properties. The catalog of detected worlds is therefore shaped by what instruments can measure; it is not a complete census of every planet in the Galaxy.',
    ],
    sources: [{ label: 'NASA Science · Exoplanet detection methods', url: nasa('exoplanets/facts/') }],
  },
  nebulae: {
    paragraphs: [
      'Nebula is a broad term for clouds of gas and dust with different origins and processes. Some regions form stars as dense material collapses; other nebulae are shaped by stellar winds, dying stars or supernovae.',
      'Telescope images may combine observations from several instruments or wavelengths. Their assigned colours help reveal structure and are not always what a human eye would see.',
    ],
    sources: sources.nebulae,
  },
}
const verifiedMeasurements = {
  'cosmic-history': [
    { label: 'Estimated age of the Universe', value: '13.8', unit: 'billion years', qualifier: 'Current estimate', source: measurementSources.universe },
  ],
  earth: [
    { label: 'Equatorial diameter', value: '12,756', unit: 'km', source: measurementSources.earth },
    { label: 'Average distance from the Sun', value: '150.2', unit: 'million km', qualifier: 'About 1 astronomical unit', source: measurementSources.earth },
    { label: 'Length of day', value: '23.9', unit: 'hours', source: measurementSources.earth },
  ],
  moon: [
    { label: 'Mean radius', value: '1,740', unit: 'km', qualifier: 'Approximate', source: measurementSources.moon },
    { label: 'Mean distance from Earth', value: '384,400', unit: 'km', qualifier: 'The orbit is elliptical', source: measurementSources.moon },
  ],
  'solar-system': [
    { label: 'Planets', value: '8', unit: 'worlds', qualifier: 'NASA’s current classification', source: measurementSources.solarSystem },
    { label: 'Officially recognized dwarf planets', value: '5', unit: 'named worlds', qualifier: 'NASA’s current overview', source: measurementSources.solarSystem },
  ],
  mercury: [
    { label: 'Mean radius', value: '2,440', unit: 'km', source: measurementSources.mercury },
    { label: 'Orbital period', value: '88', unit: 'Earth days', source: measurementSources.mercury },
    { label: 'Rotation period', value: '59', unit: 'Earth days', qualifier: 'Solar day is about 176 Earth days', source: measurementSources.mercury },
  ],
  venus: [
    { label: 'Equatorial diameter', value: '12,104', unit: 'km', source: measurementSources.venus },
    { label: 'Orbital period', value: '225', unit: 'Earth days', source: measurementSources.venus },
    { label: 'Rotation period', value: '243', unit: 'Earth days', qualifier: 'Retrograde rotation', source: measurementSources.venus },
  ],
  mars: [
    { label: 'Mean radius', value: '3,390', unit: 'km', source: measurementSources.mars },
    { label: 'Length of day', value: '24.6', unit: 'hours', qualifier: 'A Martian solar day (sol)', source: measurementSources.mars },
    { label: 'Orbital period', value: '687', unit: 'Earth days', source: measurementSources.mars },
  ],
  jupiter: [
    { label: 'Mean radius', value: '69,911', unit: 'km', source: measurementSources.jupiter },
    { label: 'Length of day', value: '9.9', unit: 'hours', source: measurementSources.jupiter },
    { label: 'Orbital period', value: '12', unit: 'Earth years', qualifier: 'Approximate', source: measurementSources.jupiter },
  ],
  saturn: [
    { label: 'Equatorial diameter', value: '120,500', unit: 'km', source: measurementSources.saturn },
    { label: 'Length of day', value: '10.7', unit: 'hours', source: measurementSources.saturn },
    { label: 'Orbital period', value: '29.4', unit: 'Earth years', source: measurementSources.saturn },
  ],
  uranus: [
    { label: 'Equatorial diameter', value: '51,118', unit: 'km', source: measurementSources.uranus },
    { label: 'Length of day', value: '17.2', unit: 'hours', qualifier: 'Voyager 2 measurement', source: measurementSources.uranus },
    { label: 'Orbital period', value: '84', unit: 'Earth years', source: measurementSources.uranus },
  ],
  neptune: [
    { label: 'Equatorial diameter', value: '49,528', unit: 'km', source: measurementSources.neptune },
    { label: 'Length of day', value: '16.1', unit: 'hours', qualifier: 'Voyager 2 measurement', source: measurementSources.neptune },
    { label: 'Orbital period', value: '165', unit: 'Earth years', source: measurementSources.neptune },
  ],
  'milky-way': [
    { label: 'Solar System orbital speed', value: '828,000', unit: 'km/h', qualifier: 'Around the Galactic center; approximate', source: measurementSources.solarSystem },
    { label: 'Solar System orbital period', value: '240', unit: 'million years', qualifier: 'Around the Galactic center; approximate', source: measurementSources.galaxies },
    { label: 'Stellar disk span', value: '>100,000', unit: 'light-years', qualifier: 'Approximate diameter', source: measurementSources.galaxies },
  ],
  sun: [
    { label: 'Estimated age', value: '4.5', unit: 'billion years', qualifier: 'Approximate', source: measurementSources.sun },
    { label: 'Mean distance from Earth', value: '150', unit: 'million km', qualifier: 'About 1 astronomical unit', source: measurementSources.sun },
    { label: 'Core temperature', value: '15', unit: 'million °C', qualifier: 'Approximate', source: measurementSources.sun },
  ],
}

const parents = {
  'cosmic-history':'observable-universe','cosmic-microwave-background':'cosmic-history','cosmic-web':'observable-universe','galaxy-clusters':'cosmic-web','dark-matter':'observable-universe','dark-energy':'observable-universe',
  galaxies:'observable-universe','milky-way':'galaxies','stars':'milky-way','nebulae':'stars','stellar-evolution':'stars','supernova':'stellar-evolution','white-dwarf':'stellar-evolution','neutron-star':'stellar-evolution','pulsar':'neutron-star','black-hole':'milky-way','quasar':'black-hole','sun':'solar-system','heliosphere':'sun',
  mercury:'solar-system',venus:'solar-system',earth:'solar-system',moon:'earth',mars:'solar-system',phobos:'mars',deimos:'mars',jupiter:'solar-system',io:'jupiter',europa:'jupiter',ganymede:'jupiter',callisto:'jupiter',saturn:'solar-system',titan:'saturn',enceladus:'saturn',rhea:'saturn',uranus:'solar-system',titania:'uranus',neptune:'solar-system',triton:'neptune',ceres:'solar-system',pluto:'solar-system',charon:'pluto',eris:'solar-system',haumea:'solar-system',makemake:'solar-system',asteroids:'solar-system',comets:'solar-system',exoplanets:'stars',hubble:'galaxies',webb:'galaxies',voyager:'heliosphere','new-horizons':'pluto','open-questions':'observable-universe',
}
const classifications = {
  'observable-universe':'cosmological volume','cosmic-history':'cosmic history','cosmic-microwave-background':'relic radiation','cosmic-web':'large-scale structure','galaxy-clusters':'galaxy cluster','dark-matter':'cosmological component','dark-energy':'cosmological model component',galaxies:'galaxy','milky-way':'barred spiral galaxy',stars:'stellar object',nebulae:'interstellar cloud','stellar-evolution':'physical process',supernova:'stellar explosion','white-dwarf':'stellar remnant','neutron-star':'stellar remnant',pulsar:'rotating neutron star','black-hole':'compact object',quasar:'active galactic nucleus',sun:'star',heliosphere:'heliophysical region','solar-system':'planetary system',mercury:'terrestrial planet',venus:'terrestrial planet',earth:'terrestrial planet',moon:'natural satellite',mars:'terrestrial planet',phobos:'natural satellite',deimos:'natural satellite',jupiter:'gas giant',io:'natural satellite',europa:'natural satellite',ganymede:'natural satellite',callisto:'natural satellite',saturn:'gas giant',titan:'natural satellite',enceladus:'natural satellite',rhea:'natural satellite',uranus:'ice giant',titania:'natural satellite',neptune:'ice giant',triton:'natural satellite',ceres:'dwarf planet',pluto:'dwarf planet',charon:'natural satellite',eris:'dwarf planet',haumea:'dwarf planet',makemake:'dwarf planet',asteroids:'small-body population',comets:'small-body population',exoplanets:'extrasolar planets',hubble:'space observatory',webb:'space observatory',voyager:'spacecraft mission','new-horizons':'spacecraft mission','open-questions':'research topics',
}
const domainIds = { 'Universe & time':'universe','Large-scale structure':'structure','Galaxies':'galaxies','Stars & remnants':'stars','Nebulae & star-forming regions':'nebulae','Solar System':'solar-system','Earth & Moon':'earth-moon','Missions & discoveries':'missions' }

const subjectSpecificSources = {
  sun: 'sun', stars: 'stars', 'milky-way': 'galaxies', galaxies: 'galaxies',
  'galaxy-clusters': 'largeScale', 'cosmic-web': 'largeScale', 'black-hole': 'blackHoles', exoplanets: 'exoplanets',
  mercury: 'mercury', venus: 'venus', mars: 'mars', jupiter: 'jupiter', saturn: 'saturn', uranus: 'uranus', neptune: 'neptune',
}

function sourceSetFor(id, domain, depth) {
  if (subjectSpecificSources[id]) return subjectSpecificSources[id]
  if (id === 'earth') return 'earth'
  if (id === 'moon' || ['phobos','deimos','io','europa','ganymede','callisto','titan','enceladus','rhea','titania','triton','charon'].includes(id)) return 'moon'
  if (id === 'nebulae') return 'nebulae'
  if (['mercury','venus','mars','jupiter','saturn','uranus','neptune'].includes(id)) return 'planet'
  if (['ceres','pluto','eris','haumea','makemake'].includes(id)) return 'dwarf'
  if (['hubble','webb','voyager','new-horizons'].includes(id)) return 'mission'
  if (['dark-matter','dark-energy','cosmic-microwave-background'].includes(id)) return 'dark'
  if (domain === 'Solar System') return 'intro'
  if (domain === 'Missions & discoveries') return 'mission'
  return depth
}

export const atlasSubjects = subjects.map(([id,name,domain,summary,depth,visualization,related,paths,reviewedStatus]) => {
  const sourceSet = sourceSetFor(id, domain, depth)
  const visualizationNote = id === 'earth'
    ? 'NASA Blue Marble: Next Generation is a cloud-free surface map. The cloud layer and atmospheric rim are procedural; lighting, view and scale are artistic, not live observations.'
    : id === 'moon'
      ? 'NASA lunar surface imagery with artistic lighting and compressed Earth–Moon scale; this is not a live observation.'
      : 'Conceptual illustration; not an observed data product or scale model.'

  return {
    id, name, domain, domainId:domainIds[domain], classification:classifications[id]||'astronomical subject', summary, intro:summary,
    deepDive: deepDives[id] || null,
    parentId: parents[id] || null,
    relatedIds: related,
    measurements: verifiedMeasurements[id] || [],
    sourceSet,
    sources: sources[sourceSet] || sources.deep,
    route: paths[0],
    visualization: {
      type: visualization,
      status: ['earth','moon'].includes(id) ? 'Surface-map view available' : 'Conceptual view only',
      limitations: visualizationNote,
    },
    contentStatus: deepDives[id] ? 'In-depth' : reviewedStatus || 'Introductory',
    visualizationNote,
  }
})

atlasSubjects.forEach((subject)=>{subject.childrenIds=atlasSubjects.filter((item)=>item.parentId===subject.id).map((item)=>item.id)})

export const subjectById = Object.fromEntries(atlasSubjects.map((subject) => [subject.id, subject]))
export const domainById = Object.fromEntries(domains.map((domain) => [domain.id, domain]))

export const journeys = [
  { id: 'scale', title: 'A place in the whole', subtitle: 'From a world beneath our feet to the structure between galaxies.', chapters: [
    { subject: 'earth', eyebrow: '01 / A world', title: 'Our place in infinity.', text: 'Begin with the only world we know as home.', environment: 'earth' },
    { subject: 'moon', eyebrow: '02 / A companion', title: 'A world in company.', text: 'Earth and Moon form a system, bound by gravity and seen here at compressed scale.', environment: 'moon' },
    { subject: 'solar-system', eyebrow: '03 / A system', title: 'A star, and the worlds it holds.', text: 'The Solar System is one neighborhood within a much larger atlas.', environment: 'solar-system' },
    { subject: 'milky-way', eyebrow: '04 / A galaxy', title: 'A home among stars.', text: 'Our Sun is one star in the Milky Way. This view is a conceptual galactic structure.', environment: 'galaxy' },
    { subject: 'galaxy-clusters', eyebrow: '05 / A gathering', title: 'Galaxies in company.', text: 'Galaxy groups and clusters occupy a larger cosmic environment.', environment: 'clusters' },
    { subject: 'cosmic-web', eyebrow: '06 / A structure', title: 'Threads across the cosmos.', text: 'On the largest scales, matter forms a web of filaments and voids. This scene is explanatory, not survey data.', environment: 'cosmic-web' },
  ] },
  { id: 'stellar-lives', title: 'Lives of stars', subtitle: 'Follow the paths stars can take and the remnants some leave behind.', chapters: [
    { subject:'stars',eyebrow:'01 / A star',title:'A star is a changing world.',text:'Mass and environment shape the possible life paths of stars.',environment:'star' },
    { subject:'nebulae',eyebrow:'02 / A nursery',title:'Material before stars.',text:'Some nebulae are stellar nurseries; others are shaped by stars and their endings. Telescope colours can encode wavelengths.',environment:'nebula' },
    { subject:'stellar-evolution',eyebrow:'03 / A lifetime',title:'One process, many outcomes.',text:'Stellar evolution is not one track. Different initial conditions lead to different endings.',environment:'history' },
    { subject:'supernova',eyebrow:'04 / An explosion',title:'Some stars end in an outburst.',text:'Supernovae arise through more than one physical pathway.',environment:'supernova' },
    { subject:'neutron-star',eyebrow:'05 / A remnant',title:'Matter under extreme conditions.',text:'Some explosions leave compact remnants whose behavior tests physics.',environment:'neutron-star' },
    { subject:'black-hole',eyebrow:'06 / An extreme',title:'A boundary in spacetime.',text:'This explanatory view is not a relativistic rendering or simulation.',environment:'black-hole' },
  ] },
  { id: 'planetary-systems', title: 'Worlds around stars', subtitle: 'Compare our planetary system with the many arrangements found around other stars.', chapters: [
    { subject:'sun',eyebrow:'01 / A star',title:'Systems begin with a star.',text:'The Sun anchors the system we know best.',environment:'sun' },
    { subject:'solar-system',eyebrow:'02 / Our system',title:'A family shaped by gravity.',text:'Worlds, moons and smaller bodies follow varied paths around our star.',environment:'solar-system' },
    { subject:'exoplanets',eyebrow:'03 / Other systems',title:'Worlds beyond the Sun.',text:'Planetary systems can differ substantially from our own.',environment:'planetary-system' },
  ] },
  { id: 'extreme-objects', title: 'Extreme objects', subtitle: 'Explore compact remnants and the energetic environments around them.', chapters: [
    { subject:'neutron-star',eyebrow:'01 / Compact remnant',title:'A star reduced to a remnant.',text:'Neutron stars are compact objects with extreme density.',environment:'neutron-star' },
    { subject:'pulsar',eyebrow:'02 / A rotating beacon',title:'Regular pulses from a rotating star.',text:'Pulsars are observed when beams from rotating neutron stars sweep across our view.',environment:'pulsar' },
    { subject:'black-hole',eyebrow:'03 / A black hole',title:'A region with an event horizon.',text:'The scene is explanatory artwork. It does not simulate gravitational lensing.',environment:'black-hole' },
    { subject:'quasar',eyebrow:'04 / An active galaxy',title:'Light from a galactic nucleus.',text:'Quasars are active galactic nuclei powered by accretion around supermassive black holes.',environment:'quasar' },
  ] },
]
