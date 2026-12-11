# ARCADIA

ARCADIA is an interactive astronomical atlas built with React, Three.js, and GSAP. It combines a guided scale journey with an independent subject directory, connected entries, search, selected measurements, source citations, and optional deep dives.

## Run locally

```sh
npm install
npm run dev
```

## Quality checks

```sh
npm run lint
npm run build
npm run preview
```

## Current experience

- **Journey Mode** contains guided routes for cosmic scale, stellar lives, planetary systems, and extreme objects. Camera movement follows scroll progress and reverses with it. The route remains available with reduced motion, though camera motion is stepped between chapters.
- **The Atlas** organizes the observable Universe, large-scale structure, galaxies, stars and remnants, nebulae, the Solar System, Earth and Moon, and missions. Directory entries marked introductory are discovery points rather than complete scientific treatments.
- **Subject entries** connect related subjects and distinguish measurements, citations, deep dives, and visualization limits.
- **3D scenes** are explanatory visualizations unless a sourced surface map is explicitly identified. Sizes, distances, illumination, colors, and cosmic structures are simplified or compressed for legibility; they are not a shared-scale simulation or live observational data.

## Image provenance

- Earth uses NASA Earth Observatory’s [Blue Marble: Next Generation base map](https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/base-map/). It is a cloud-free, equirectangular surface map; the atlas lighting, view angle, scale, and procedural cloud layer are illustrative.
- The Moon surface mosaic is presentation-adjusted from NASA/LRO data. It is not a scientific measurement of visible surface color; its credit and source links appear with the Moon entry.
- Other generated 3D environments are marked as conceptual and are not represented as telescope imagery or data products.

## Attribution

**MADE BY AARAV RATHOD**

The project uses the installed React, Three.js, and GSAP dependencies. No additional runtime dependency is required for the current experience.
