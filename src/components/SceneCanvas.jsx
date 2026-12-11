import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'

const FALLBACK_COLORS = ['#b69a76', '#d2c5a5', '#517c8e', '#b35e43', '#cfaa70', '#c8b99d', '#7d9ca2', '#355d76']

const cameraPlans = {
  earth: { distance: 14.4, direction: [0, 0.04, 1] },
  moon: { distance: 15.8, direction: [-0.22, 0.12, 0.96] },
  'solar-system': { distance: 21.5, direction: [0, 0.64, 0.77] },
  galaxy: { distance: 31, direction: [0, 0.56, 0.83] },
  clusters: { distance: 36, direction: [0.32, 0.2, 0.92] },
  'cosmic-web': { distance: 42, direction: [-0.18, -0.1, 0.98] },
  nebula: { distance: 21, direction: [0.08, 0.16, 0.98] },
  star: { distance: 12.4, direction: [0, 0.04, 1] },
  history: { distance: 22, direction: [0, 0.12, 0.99] },
  planet: { distance: 16.8, direction: [0, 0.4, 0.91] },
  'dwarf-planet': { distance: 14.2, direction: [0, 0.2, 0.98] },
  moonlet: { distance: 14.2, direction: [0, 0.2, 0.98] },
  supernova: { distance: 16.8, direction: [0, 0.06, 1] },
  'neutron-star': { distance: 15, direction: [0, 0.08, 1] },
  pulsar: { distance: 17, direction: [0, 0.08, 1] },
  'black-hole': { distance: 16.4, direction: [0, 0.24, 0.97] },
  quasar: { distance: 19.8, direction: [0, 0.22, 0.97] },
  sun: { distance: 14.8, direction: [0, 0.04, 1] },
  'planetary-system': { distance: 23.5, direction: [0, 0.64, 0.77] },
  heliosphere: { distance: 25, direction: [0, 0.28, 0.96] },
}

const NOISE_GLSL = /* glsl */ `
  float hash3(vec3 p) {
    p = fract(p * 0.3183099 + vec3(0.1, 0.2, 0.3));
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }
  float noise3(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash3(i + vec3(0,0,0)), hash3(i + vec3(1,0,0)), f.x),
          mix(hash3(i + vec3(0,1,0)), hash3(i + vec3(1,1,0)), f.x), f.y),
      mix(mix(hash3(i + vec3(0,0,1)), hash3(i + vec3(1,0,1)), f.x),
          mix(hash3(i + vec3(0,1,1)), hash3(i + vec3(1,1,1)), f.x), f.y),
      f.z
    );
  }
  float fbm3(vec3 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise3(p);
      p = p * 2.04 + vec3(1.7, 9.2, 4.1);
      a *= 0.5;
    }
    return v;
  }
`

function seeded(seed = 419) {
  let value = seed
  return () => {
    value = (value * 16807) % 2147483647
    return (value - 1) / 2147483646
  }
}

function makeRadialTexture(stops, size = 128) {
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (ctx) {
    const half = size / 2
    const gradient = ctx.createRadialGradient(half, half, 0, half, half, half)
    for (const [offset, color] of stops) {
      gradient.addColorStop(offset, color)
    }
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, size, size)
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

function makeDeepStarfield(profile, starTexture, isOdyssey) {
  const random = seeded(73021)
  const count = isOdyssey ? (profile.lowPower ? 950 : 2200) : profile.lowPower ? 340 : 820
  const positions = new Float32Array(count * 3)
  const colors = new Float32Array(count * 3)
  const color = new THREE.Color()

  for (let index = 0; index < count; index++) {
    if (isOdyssey) {
      positions[index * 3] = (random() - 0.5) * 320
      positions[index * 3 + 1] = (random() - 0.5) * 200
      positions[index * 3 + 2] = 45 - random() * 440
    } else {
      const depth = 180 + random() * 420
      positions[index * 3] = (random() - 0.5) * depth * Math.max(0.9, profile.aspect * 0.95)
      positions[index * 3 + 1] = (random() - 0.5) * depth * 0.8
      positions[index * 3 + 2] = -depth
    }

    const temp = random()
    const hue = temp < 0.62 ? 0.11 : temp < 0.88 ? 0.58 : 0.06
    const sat = 0.08 + random() * 0.18
    const light = 0.45 + random() * 0.5
    color.setHSL(hue, sat, light)
    colors[index * 3] = color.r
    colors[index * 3 + 1] = color.g
    colors[index * 3 + 2] = color.b
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))

  return new THREE.Points(
    geometry,
    new THREE.PointsMaterial({
      size: isOdyssey ? (profile.lowPower ? 0.55 : 0.72) : profile.lowPower ? 2.4 : 2.9,
      map: starTexture,
      sizeAttenuation: isOdyssey,
      vertexColors: true,
      transparent: true,
      opacity: 0.82,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  )
}

function makeEarthMaterial() {
  return new THREE.MeshStandardMaterial({
    // Preserve the NASA map's encoded albedo; do not tint or recolor its texels.
    color: '#ffffff',
    roughness: 0.86,
    metalness: 0,
  })
}

function makeMoonMaterial() {
  const material = new THREE.MeshStandardMaterial({
    color: '#c8c4bb',
    roughness: 0.95,
    metalness: 0.0,
  })
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <normal_fragment_maps>',
      `
      #include <normal_fragment_maps>
      #ifdef USE_MAP
        float lum = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));
        vec3 dPdx = dFdx(vViewPosition);
        vec3 dPdy = dFdy(vViewPosition);
        float dHdx = dFdx(lum);
        float dHdy = dFdy(lum);
        vec3 surfGrad = (dHdx * cross(normal, dPdy) + dHdy * cross(dPdx, normal));
        normal = normalize(normal - surfGrad * 1.8);
      #endif
      `,
    )
  }
  material.customProgramCacheKey = () => 'arcadia-moon-relief-v1'
  return material
}

function buildPlanetSurfaceShader(subjectId) {
  const palettes = {
    mercury: { a: '#6a655e', b: '#9f988c', bands: 1.8, swirl: 3.4, rim: '#a8a095', rimPower: 0.05 },
    venus: { a: '#b88a4f', b: '#ebd1a0', bands: 6.5, swirl: 2.2, rim: '#f0cf93', rimPower: 0.38 },
    mars: { a: '#7c3927', b: '#c86a44', bands: 2.4, swirl: 2.8, rim: '#d9845c', rimPower: 0.22 },
    jupiter: { a: '#9f7554', b: '#e3cdb1', bands: 14.0, swirl: 1.9, rim: '#d9bfa0', rimPower: 0.2 },
    saturn: { a: '#b39f78', b: '#e5d8ba', bands: 12.0, swirl: 1.2, rim: '#dfd2b4', rimPower: 0.18 },
    uranus: { a: '#6b9ea8', b: '#9fd0d6', bands: 5.0, swirl: 1.0, rim: '#88cad4', rimPower: 0.28 },
    neptune: { a: '#24477a', b: '#5285c4', bands: 7.5, swirl: 1.8, rim: '#6ca6eb', rimPower: 0.34 },
  }
  const p = palettes[subjectId] || palettes.mars
  return new THREE.ShaderMaterial({
    uniforms: {
      colorA: { value: new THREE.Color(p.a) },
      colorB: { value: new THREE.Color(p.b) },
      rimColor: { value: new THREE.Color(p.rim) },
      bands: { value: p.bands },
      swirl: { value: p.swirl },
      rimStrength: { value: p.rimPower },
      opacity: { value: 1 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vNormal;
      varying vec3 vView;
      varying vec3 vLocal;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vView = normalize(-mv.xyz);
        vLocal = normalize(position);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 colorA;
      uniform vec3 colorB;
      uniform vec3 rimColor;
      uniform float bands;
      uniform float swirl;
      uniform float rimStrength;
      uniform float opacity;
      varying vec3 vNormal;
      varying vec3 vView;
      varying vec3 vLocal;
      ${NOISE_GLSL}
      void main() {
        vec3 n = normalize(vNormal);
        vec3 v = normalize(vView);
        vec3 sun = normalize(vec3(-0.62, 0.42, 0.66));
        float ndotl = dot(n, sun);
        float diffuse = smoothstep(-0.18, 0.85, ndotl);
        float warp = fbm3(vLocal * swirl) * 0.45;
        float lat = sin((vLocal.y + warp) * bands) * 0.5 + 0.5;
        float detail = fbm3(vLocal * (swirl * 2.3) + vec3(warp));
        vec3 albedo = mix(colorA, colorB, clamp(lat * 0.72 + detail * 0.35, 0.0, 1.0));
        float fresnel = pow(1.0 - max(dot(n, v), 0.0), 3.4);
        vec3 lit = albedo * (0.04 + diffuse * 1.12) + rimColor * fresnel * rimStrength * (0.2 + diffuse);
        gl_FragColor = vec4(lit, opacity);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
    transparent: true,
  })
}

function buildGalaxy(scene, profile, objects, textures, starTexture, glowTexture) {
  const random = seeded(1907)
  const count = profile.lowPower ? 2400 : 5600
  const positions = new Float32Array(count * 3)
  const colors = new Float32Array(count * 3)
  const color = new THREE.Color()
  const innerColor = new THREE.Color('#ffe2b4')
  const midColor = new THREE.Color('#d2c5a8')
  const outerColor = new THREE.Color('#6ca3c7')

  for (let index = 0; index < count; index++) {
    const arm = index % 4
    const t = Math.pow(random(), 0.78)
    const radius = 0.3 + t * 13.8
    const spin = radius * 0.42
    const scatter = (random() - 0.5) * (0.24 + t * 0.72)
    const angle = (arm * Math.PI) / 2 + spin + scatter

    positions[index * 3] = Math.cos(angle) * radius
    positions[index * 3 + 1] = (random() - 0.5) * (0.2 + (1 - t) * 0.75 + radius * 0.03)
    positions[index * 3 + 2] = Math.sin(angle) * radius

    if (t < 0.35) {
      color.copy(innerColor).lerp(midColor, t / 0.35)
    } else {
      color.copy(midColor).lerp(outerColor, Math.min(1, (t - 0.35) / 0.65))
    }
    color.multiplyScalar(0.65 + random() * 0.42)
    colors[index * 3] = color.r
    colors[index * 3 + 1] = color.g
    colors[index * 3 + 2] = color.b
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))

  const stars = new THREE.Points(
    geometry,
    new THREE.PointsMaterial({
      size: profile.lowPower ? 0.25 : 0.3,
      map: starTexture,
      sizeAttenuation: true,
      vertexColors: true,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  )
  scene.add(stars)
  objects.push(stars)

  const coreSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTexture,
      color: '#ffdfaa',
      transparent: true,
      opacity: 0.96,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  )
  coreSprite.scale.set(7.5, 4.2, 1)
  scene.add(coreSprite)
  objects.push(coreSprite)

  const haloTexture = makeRadialTexture([
    [0, 'rgba(255, 236, 200, 0.95)'],
    [0.18, 'rgba(230, 188, 128, 0.45)'],
    [0.5, 'rgba(98, 146, 182, 0.14)'],
    [1, 'rgba(0, 0, 0, 0)'],
  ])
  textures.push(haloTexture)
  const bulge = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: haloTexture,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  )
  bulge.scale.set(17, 10, 1)
  scene.add(bulge)
  objects.push(bulge)

  return stars
}

function buildClusterField(scene, profile, objects, starTexture, glowTexture) {
  const centers = [
    [-12, 3, -2],
    [-6, -3, 5],
    [1, 4, -4],
    [10, 2, 1],
    [6, -5, 7],
    [-1, 0, 0],
  ]
  const random = seeded(4403)
  const count = profile.lowPower ? 1100 : 2400
  const positions = new Float32Array(count * 3)
  const colors = new Float32Array(count * 3)
  const color = new THREE.Color()

  for (let index = 0; index < count; index++) {
    const center = centers[Math.floor(random() * centers.length)]
    const azimuth = random() * Math.PI * 2
    const elevation = Math.acos(2 * random() - 1)
    const radius = Math.pow(random(), 0.58) * 3.6
    positions[index * 3] = center[0] + Math.sin(elevation) * Math.cos(azimuth) * radius
    positions[index * 3 + 1] = center[1] + Math.cos(elevation) * radius * 0.76
    positions[index * 3 + 2] = center[2] + Math.sin(elevation) * Math.sin(azimuth) * radius
    color.setHSL(random() < 0.66 ? 0.11 : 0.56, 0.18, 0.54 + random() * 0.28)
    colors[index * 3] = color.r
    colors[index * 3 + 1] = color.g
    colors[index * 3 + 2] = color.b
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))

  const galaxies = new THREE.Points(
    geometry,
    new THREE.PointsMaterial({
      size: profile.lowPower ? 0.25 : 0.3,
      map: starTexture,
      sizeAttenuation: true,
      vertexColors: true,
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  )
  scene.add(galaxies)
  objects.push(galaxies)

  centers.forEach((center, index) => {
    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTexture,
        color: index === 5 ? '#f0d8a8' : '#96b9cc',
        transparent: true,
        opacity: index === 5 ? 0.82 : 0.6,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    )
    halo.position.set(...center)
    const size = index === 5 ? 3.8 : 2.3
    halo.scale.set(size, size, 1)
    scene.add(halo)
    objects.push(halo)
  })
}

function buildScene(
  scene,
  key,
  profile,
  loader,
  requestDraw = () => {},
  onAssetError = () => {},
  subjectId,
  composition = 'standard',
  surfaceCache = new Map(),
  textures = [],
  starTexture,
  glowTexture,
  animatedObjects = [],
) {
  const objects = []

  const sphere = (radius, color, position = [0, 0, 0], roughness = 0.88) => {
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(radius, profile.segments, profile.segments),
      new THREE.MeshStandardMaterial({ color, roughness }),
    )
    mesh.position.set(...position)
    scene.add(mesh)
    objects.push(mesh)
    return mesh
  }

  const loadSurface = (target, path) => {
    const cached = surfaceCache.get(path)
    if (cached) {
      cached.targets.push(target)
      if (cached.loaded) {
        target.material.map = cached.texture
        target.material.color.set('#ffffff')
        target.material.needsUpdate = true
      }
      return
    }
    const entry = { texture: null, targets: [target], loaded: false }
    surfaceCache.set(path, entry)
    entry.texture = loader.load(
      path,
      (texture) => {
        if (profile.lowPower && texture.image?.width > 2048) {
          const source = texture.image
          const scale = Math.min(2048 / source.width, 2048 / source.height)
          const canvas = document.createElement('canvas')
          canvas.width = Math.round(source.width * scale)
          canvas.height = Math.round(source.height * scale)
          const context = canvas.getContext('2d', { alpha: false })
          context?.drawImage(source, 0, 0, canvas.width, canvas.height)
          if (context) {
            texture.image = canvas
            texture.needsUpdate = true
          }
        }
        texture.colorSpace = THREE.SRGBColorSpace
        texture.anisotropy = Math.min(8, profile.anisotropy)
        entry.loaded = true
        entry.targets.forEach((surface) => {
          surface.material.map = texture
          surface.material.color.set('#ffffff')
          surface.material.needsUpdate = true
        })
        requestDraw()
      },
      undefined,
      onAssetError,
    )
  }

  if (key === 'earth' || key === 'moon') {
    const isEarth = key === 'earth'
    const isHero = composition === 'hero'
    const radius = isEarth ? (isHero ? 5.2 : 4.7) : 3.1

    const body = new THREE.Mesh(
      new THREE.SphereGeometry(radius, profile.segments, profile.segments),
      isEarth ? makeEarthMaterial() : makeMoonMaterial(),
    )
    scene.add(body)
    objects.push(body)
    body.userData.subjectId = subjectId
    body.rotation.set(0.06, isEarth ? -1.46 : 2.1, -0.14)
    if (composition !== 'odyssey') {
      animatedObjects.push({ object: body, speedY: isEarth ? 0.02 : 0.014 })
    }

    loadSurface(body, isEarth ? '/earth-blue-marble.jpg' : '/moon-lroc-color.jpg')

    if (isEarth) {
      // Subtle procedural cloud wisps layer
      const clouds = new THREE.Mesh(
        new THREE.SphereGeometry(radius * 1.009, profile.segments, profile.segments),
        new THREE.ShaderMaterial({
          uniforms: { time: { value: 0 }, opacity: { value: 1 } },
          vertexShader: /* glsl */ `
            varying vec3 vNormal;
            varying vec3 vLocal;
            void main() {
              vNormal = normalize(normalMatrix * normal);
              vLocal = normalize(position);
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
          `,
          fragmentShader: /* glsl */ `
            uniform float time;
            uniform float opacity;
            varying vec3 vNormal;
            varying vec3 vLocal;
            ${NOISE_GLSL}
            void main() {
              vec3 n = normalize(vNormal);
              vec3 sun = normalize(vec3(-0.62, 0.42, 0.66));
              float day = smoothstep(-0.22, 0.65, dot(n, sun));
              vec3 samplePos = vLocal * 3.4 + vec3(time * 0.008, 0.0, time * 0.004);
              float wisp = fbm3(samplePos + fbm3(samplePos * 1.8));
              float cloud = smoothstep(0.54, 0.84, wisp);
              gl_FragColor = vec4(vec3(0.95, 0.97, 1.0), cloud * 0.24 * day * opacity);
              #include <tonemapping_fragment>
              #include <colorspace_fragment>
            }
          `,
          transparent: true,
          depthWrite: false,
        }),
      )
      scene.add(clouds)
      objects.push(clouds)
      animatedObjects.push({ object: clouds, shaderMaterial: clouds.material, speedY: 0.026 })

      // Rayleigh limb scatter + twilight terminator
      const innerRim = new THREE.Mesh(
        new THREE.SphereGeometry(radius * 1.012, profile.segments, profile.segments),
        new THREE.ShaderMaterial({
          uniforms: { opacity: { value: 1 } },
          vertexShader: /* glsl */ `
            varying vec3 vNormal;
            varying vec3 vView;
            void main() {
              vec4 mv = modelViewMatrix * vec4(position, 1.0);
              vNormal = normalize(normalMatrix * normal);
              vView = normalize(-mv.xyz);
              gl_Position = projectionMatrix * mv;
            }
          `,
          fragmentShader: /* glsl */ `
            uniform float opacity;
            varying vec3 vNormal;
            varying vec3 vView;
            void main() {
              vec3 n = normalize(vNormal);
              vec3 v = normalize(vView);
              float fresnel = pow(1.0 - max(dot(n, v), 0.0), 3.6);
              vec3 sun = normalize(vec3(-0.62, 0.42, 0.66));
              float day = smoothstep(-0.34, 0.68, dot(n, sun));
              float dusk = smoothstep(-0.32, 0.06, dot(n, sun)) * (1.0 - smoothstep(0.06, 0.42, dot(n, sun)));
              vec3 col = mix(vec3(0.02, 0.06, 0.14), vec3(0.28, 0.62, 0.96), day) + vec3(0.78, 0.48, 0.32) * dusk * 0.32;
              float alpha = fresnel * mix(0.08, 0.56, day) * opacity;
              gl_FragColor = vec4(col, alpha);
              #include <tonemapping_fragment>
              #include <colorspace_fragment>
            }
          `,
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      )
      scene.add(innerRim)
      objects.push(innerRim)

      // Smooth outer atmosphere halo
      const outerHalo = new THREE.Mesh(
        new THREE.SphereGeometry(radius * 1.11, profile.segments, profile.segments),
        new THREE.ShaderMaterial({
          uniforms: { opacity: { value: 1 } },
          vertexShader: /* glsl */ `
            varying vec3 vNormal;
            varying vec3 vView;
            void main() {
              vec4 mv = modelViewMatrix * vec4(position, 1.0);
              vNormal = normalize(normalMatrix * normal);
              vView = normalize(-mv.xyz);
              gl_Position = projectionMatrix * mv;
            }
          `,
          fragmentShader: /* glsl */ `
            uniform float opacity;
            varying vec3 vNormal;
            varying vec3 vView;
            void main() {
              vec3 n = normalize(vNormal);
              vec3 v = normalize(vView);
              float rim = clamp(-dot(n, v) / 0.44, 0.0, 1.0);
              float glow = pow(rim, 3.8);
              float day = smoothstep(-0.28, 0.68, dot(n, normalize(vec3(-0.62, 0.42, 0.66))));
              vec3 col = mix(vec3(0.05, 0.14, 0.25), vec3(0.28, 0.62, 0.94), day);
              float alpha = glow * mix(0.06, 0.38, day) * opacity;
              gl_FragColor = vec4(col, alpha);
              #include <tonemapping_fragment>
              #include <colorspace_fragment>
            }
          `,
          transparent: true,
          side: THREE.BackSide,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      )
      scene.add(outerHalo)
      objects.push(outerHalo)
    }
  } else if (key === 'solar-system') {
    const sun = sphere(1.05, '#f6c37a', [0, 0, 0], 0.4)
    sun.userData.subjectId = 'sun'
    sun.material.emissive.set('#df8f48')
    sun.material.emissiveIntensity = 1.15

    const sunHalo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTexture,
        color: '#f5be72',
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    )
    sunHalo.scale.set(5.4, 5.4, 1)
    scene.add(sunHalo)
    objects.push(sunHalo)

    const sunlight = new THREE.PointLight('#f8dfb6', 110, 60, 2)
    scene.add(sunlight)
    objects.push(sunlight)

    const random = seeded(41)
    const system = new THREE.Group()
    scene.add(system)
    objects.push(system)
    if (composition !== 'odyssey') {
      animatedObjects.push({ object: system, speedY: 0.032 })
    }

    const planetColors = ['#9e8973', '#ceb091', '#4c8094', '#b05b45', '#ca9a66', '#d0c09f', '#75969c', '#456f84']
    const planetIds = ['mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune']
    const planetSizes = [0.18, 0.24, 0.27, 0.21, 0.45, 0.38, 0.3, 0.29]

    for (let i = 0; i < 8; i++) {
      const radius = 1.7 + i * 0.64
      const orbit = new THREE.Mesh(
        new THREE.RingGeometry(radius - 0.008, radius + 0.008, 180),
        new THREE.MeshBasicMaterial({
          color: '#b4c0bc',
          transparent: true,
          opacity: 0.24,
          side: THREE.DoubleSide,
        }),
      )
      orbit.rotation.x = -Math.PI / 2
      system.add(orbit)
      objects.push(orbit)

      const planet = new THREE.Mesh(
        new THREE.SphereGeometry(planetSizes[i] + random() * 0.03, 32, 24),
        new THREE.MeshStandardMaterial({ color: planetColors[i], roughness: 0.8 }),
      )
      planet.userData.subjectId = planetIds[i]
      const angle = i * 1.77 + 0.35
      planet.position.set(Math.cos(angle) * radius, 0, Math.sin(angle) * radius)
      system.add(planet)
      objects.push(planet)

      if (planetIds[i] === 'saturn') {
        const rings = new THREE.Mesh(
          new THREE.RingGeometry(0.48, 0.8, 72),
          new THREE.MeshStandardMaterial({
            color: '#c9b892',
            roughness: 0.85,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.82,
          }),
        )
        rings.position.copy(planet.position)
        rings.rotation.x = -Math.PI / 2 + 0.22
        rings.rotation.z = 0.24
        system.add(rings)
        objects.push(rings)
      }
    }
  } else if (key === 'nebula') {
    // Conceptual gas-and-dust layers; this is not a measured nebula or survey.
    const cloudLayers = [
      { position: [-2.7, 0.2, -1.2], scale: [4.8, 2.7, 2.2], a: '#7d3047', b: '#d87861', seed: 0.4 },
      { position: [1.1, 1.25, 0.6], scale: [3.7, 2.8, 2.4], a: '#345f79', b: '#8dc0bf', seed: 2.1 },
      { position: [1.5, -1.6, -1.4], scale: [3.2, 2.2, 2.5], a: '#805337', b: '#d6aa70', seed: 4.3 },
    ]
    cloudLayers.forEach((layer) => {
      const cloud = new THREE.Mesh(
        new THREE.SphereGeometry(1, Math.max(48, profile.segments), Math.max(32, Math.round(profile.segments * 0.7))),
        new THREE.ShaderMaterial({
          uniforms: {
            colorA: { value: new THREE.Color(layer.a) },
            colorB: { value: new THREE.Color(layer.b) },
            opacity: { value: 1 },
            seed: { value: layer.seed },
          },
          vertexShader: /* glsl */ `
            uniform float seed;
            varying vec3 vLocal;
            varying vec3 vNormal;
            varying vec3 vView;
            ${NOISE_GLSL}
            void main() {
              vec3 p = position * 2.4 + vec3(seed, seed * 0.37, seed * 0.71);
              float contour = 1.0 + (fbm3(p) - 0.5) * 0.8;
              vec3 deformed = position * contour;
              vec4 mv = modelViewMatrix * vec4(deformed, 1.0);
              vLocal = deformed;
              vNormal = normalize(normalMatrix * normal);
              vView = normalize(-mv.xyz);
              gl_Position = projectionMatrix * mv;
            }
          `,
          fragmentShader: /* glsl */ `
            uniform vec3 colorA;
            uniform vec3 colorB;
            uniform float opacity;
            uniform float seed;
            varying vec3 vLocal;
            varying vec3 vNormal;
            varying vec3 vView;
            ${NOISE_GLSL}
            void main() {
              vec3 p = vLocal * 2.6 + vec3(seed, seed * 0.37, seed * 0.71);
              float broad = fbm3(p * 1.7);
              float filaments = fbm3(p * 3.1 + vec3(3.1, 0.7, 5.2));
              float density = smoothstep(0.34, 0.63, broad * 0.62 + filaments * 0.38);
              float cloudEdge = 1.0 - smoothstep(0.94, 1.28, length(vLocal));
              vec3 color = mix(colorA, colorB, smoothstep(0.36, 0.68, filaments)) * 1.42;
              gl_FragColor = vec4(color, density * cloudEdge * 0.74 * opacity);
              #include <tonemapping_fragment>
              #include <colorspace_fragment>
            }
          `,
          transparent: true,
          depthWrite: false,
          side: THREE.DoubleSide,
        }),
      )
      cloud.position.set(...layer.position)
      cloud.scale.set(...layer.scale)
      scene.add(cloud)
      objects.push(cloud)
    })

    const random = seeded(9137)
    const count = profile.lowPower ? 24 : 56
    const positions = new Float32Array(count * 3)
    const colors = new Float32Array(count * 3)
    const starColor = new THREE.Color()
    for (let index = 0; index < count; index++) {
      const angle = random() * Math.PI * 2
      const radius = Math.sqrt(random()) * 2.1
      positions[index * 3] = Math.cos(angle) * radius
      positions[index * 3 + 1] = Math.sin(angle) * radius * 0.7
      positions[index * 3 + 2] = (random() - 0.5) * 1.2
      starColor.set(index % 5 === 0 ? '#e5c790' : '#d8e1df')
      colors[index * 3] = starColor.r
      colors[index * 3 + 1] = starColor.g
      colors[index * 3 + 2] = starColor.b
    }
    const stars = new THREE.Points(
      new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(positions, 3)).setAttribute('color', new THREE.BufferAttribute(colors, 3)),
      new THREE.PointsMaterial({ size: 0.2, map: starTexture, sizeAttenuation: true, vertexColors: true, transparent: true, opacity: 0.92, depthWrite: false, blending: THREE.AdditiveBlending }),
    )
    scene.add(stars)
    objects.push(stars)
  } else if (key === 'sun' || key === 'star') {
    const r = key === 'sun' ? 2.9 : 2.45
    const starMesh = new THREE.Mesh(
      new THREE.SphereGeometry(r, profile.segments, profile.segments),
      new THREE.ShaderMaterial({
        uniforms: { time: { value: 0 }, opacity: { value: 1 } },
        vertexShader: /* glsl */ `
          varying vec3 vNormal;
          varying vec3 vView;
          varying vec3 vLocal;
          void main() {
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            vNormal = normalize(normalMatrix * normal);
            vView = normalize(-mv.xyz);
            vLocal = normalize(position);
            gl_Position = projectionMatrix * mv;
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float time;
          uniform float opacity;
          varying vec3 vNormal;
          varying vec3 vView;
          varying vec3 vLocal;
          ${NOISE_GLSL}
          void main() {
            float mu = max(dot(normalize(vNormal), normalize(vView)), 0.0);
            float limb = pow(mu, 0.45);
            float cells = fbm3(vLocal * 7.5 + vec3(time * 0.08));
            vec3 hot = vec3(1.05, 0.92, 0.68);
            vec3 edge = vec3(0.84, 0.36, 0.12);
            vec3 col = mix(edge, hot, clamp(limb * 0.82 + cells * 0.34, 0.0, 1.0));
            gl_FragColor = vec4(col, opacity);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }
        `,
        transparent: true,
      }),
    )
    scene.add(starMesh)
    objects.push(starMesh)
    animatedObjects.push({ shaderMaterial: starMesh.material, speedY: 0 })

    const corona = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTexture,
        color: '#eb9f54',
        transparent: true,
        opacity: 0.78,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    )
    corona.scale.set(r * 4.1, r * 4.1, 1)
    scene.add(corona)
    objects.push(corona)
  } else if (key === 'planet') {
    const body = new THREE.Mesh(
      new THREE.SphereGeometry(3.1, profile.segments, profile.segments),
      buildPlanetSurfaceShader(subjectId),
    )
    scene.add(body)
    objects.push(body)
    if (composition !== 'odyssey') {
      animatedObjects.push({ object: body, speedY: 0.024 })
    }
    if (subjectId === 'saturn') {
      const rings = new THREE.Mesh(
        new THREE.RingGeometry(3.85, 6.1, 128),
        new THREE.ShaderMaterial({
          uniforms: { opacity: { value: 1 } },
          vertexShader: /* glsl */ `
            varying vec2 vPos;
            void main() {
              vPos = position.xy;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
          `,
          fragmentShader: /* glsl */ `
            uniform float opacity;
            varying vec2 vPos;
            void main() {
              float r = length(vPos);
              float t = clamp((r - 3.85) / (6.1 - 3.85), 0.0, 1.0);
              float bands = 0.65 + 0.35 * sin(t * 58.0) * cos(t * 21.0);
              float cassini = 1.0 - smoothstep(0.58, 0.64, t) * (1.0 - smoothstep(0.64, 0.70, t)) * 0.85;
              float fade = smoothstep(0.0, 0.08, t) * (1.0 - smoothstep(0.88, 1.0, t));
              vec3 col = mix(vec3(0.68, 0.62, 0.50), vec3(0.86, 0.80, 0.66), bands);
              gl_FragColor = vec4(col, fade * cassini * 0.86 * opacity);
              #include <tonemapping_fragment>
              #include <colorspace_fragment>
            }
          `,
          transparent: true,
          side: THREE.DoubleSide,
          depthWrite: false,
        }),
      )
      rings.rotation.x = -Math.PI / 2 + 0.14
      rings.rotation.z = 0.18
      scene.add(rings)
      objects.push(rings)
    }
  } else if (key === 'dwarf-planet' || key === 'moonlet') {
    const worldColors = {
      ceres: '#8c8881',
      pluto: '#b19a81',
      eris: '#b5b4ad',
      haumea: '#b5aa98',
      makemake: '#a78568',
      charon: '#a8a198',
      phobos: '#857f76',
      deimos: '#8b8276',
      io: '#c0a257',
      europa: '#c8bda6',
      ganymede: '#9e8d75',
      callisto: '#81776d',
      titan: '#b08a54',
      enceladus: '#ddd9c9',
      rhea: '#b6b2a6',
      titania: '#96928a',
      triton: '#bcc0ba',
    }
    const body = sphere(2.55, worldColors[subjectId] || '#a59c89', [0, 0, 0], 0.9)
    if (composition !== 'odyssey') {
      animatedObjects.push({ object: body, speedY: 0.02 })
    }
  } else if (key === 'galaxy') {
    const stars = buildGalaxy(scene, profile, objects, textures, starTexture, glowTexture)
    if (composition !== 'odyssey') {
      animatedObjects.push({ object: stars, speedY: 0.018 })
    }
  } else if (key === 'clusters') {
    buildClusterField(scene, profile, objects, starTexture, glowTexture)
  } else if (key === 'cosmic-web') {
    const nodes = [
      [-14, 0, 0],
      [-9, 7, 2],
      [-8, -6, -3],
      [-3, 2, 7],
      [1, 8, -4],
      [3, -7, 3],
      [8, 1, 0],
      [12, 6, -6],
      [13, -5, 5],
      [0, 0, -9],
    ]
    const links = [
      [0, 1],
      [0, 2],
      [0, 3],
      [1, 3],
      [1, 4],
      [2, 3],
      [2, 5],
      [3, 4],
      [3, 5],
      [3, 6],
      [3, 9],
      [4, 6],
      [4, 7],
      [5, 6],
      [5, 8],
      [6, 7],
      [6, 8],
      [6, 9],
      [7, 8],
      [8, 9],
    ]
    const random = seeded(628)
    const sampleCount = profile.lowPower ? 1400 : 3200
    const positions = new Float32Array(sampleCount * 3)
    const colors = new Float32Array(sampleCount * 3)
    const color = new THREE.Color()

    const curves = links.map(([a, b], index) => {
      const start = new THREE.Vector3(...nodes[a])
      const end = new THREE.Vector3(...nodes[b])
      const mid = start.clone().add(end).multiplyScalar(0.5)
      mid.y += (index % 2 ? 1 : -1) * 0.9
      const curve = new THREE.QuadraticBezierCurve3(start, mid, end)
      const filament = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 24, 0.016, 6, false),
        new THREE.MeshBasicMaterial({
          color: index % 4 === 0 ? '#d8c393' : '#6c8d98',
          transparent: true,
          opacity: index % 4 === 0 ? 0.2 : 0.12,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        }),
      )
      scene.add(filament)
      objects.push(filament)
      return curve
    })

    for (let index = 0; index < sampleCount; index++) {
      const point = curves[Math.floor(random() * curves.length)].getPoint(random())
      const spread = 0.65 * (0.25 + random())
      positions[index * 3] = point.x + (random() - 0.5) * spread
      positions[index * 3 + 1] = point.y + (random() - 0.5) * spread
      positions[index * 3 + 2] = point.z + (random() - 0.5) * spread
      color.setHSL(random() < 0.7 ? 0.11 : 0.56, 0.18, 0.52 + random() * 0.25)
      colors[index * 3] = color.r
      colors[index * 3 + 1] = color.g
      colors[index * 3 + 2] = color.b
    }

    const webGeometry = new THREE.BufferGeometry()
    webGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    webGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    const galaxies = new THREE.Points(
      webGeometry,
      new THREE.PointsMaterial({
        size: profile.lowPower ? 0.22 : 0.26,
        map: starTexture,
        sizeAttenuation: true,
        vertexColors: true,
        transparent: true,
        opacity: 0.88,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    )
    scene.add(galaxies)
    objects.push(galaxies)

    nodes.forEach((position, index) => {
      const nodeGlow = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: glowTexture,
          color: index % 2 ? '#e6cf9f' : '#8cb3bf',
          transparent: true,
          opacity: index % 3 === 0 ? 0.88 : 0.58,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        }),
      )
      nodeGlow.position.set(...position)
      const s = index % 3 === 0 ? 2.1 : 1.25
      nodeGlow.scale.set(s, s, 1)
      scene.add(nodeGlow)
      objects.push(nodeGlow)
    })
  } else if (key === 'history') {
    const axis = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-13, -5, 0), new THREE.Vector3(13, 5, 0)]),
      new THREE.LineBasicMaterial({ color: '#c4b38c', transparent: true, opacity: 0.55 }),
    )
    scene.add(axis)
    objects.push(axis)
    ;[-10, -5, 0, 5, 10].forEach((x, index) => {
      sphere(0.24 + index * 0.06, index === 0 ? '#8fa4a5' : '#d2bd95', [x, x * 0.34, 0], 0.6)
      const halo = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: glowTexture,
          color: index === 0 ? '#8fa4a5' : '#d2bd95',
          transparent: true,
          opacity: 0.5,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        }),
      )
      halo.position.set(x, x * 0.34, 0)
      halo.scale.set(2.4, 2.4, 1)
      scene.add(halo)
      objects.push(halo)
    })
    ;[-8, -2, 4, 9].forEach((x) => {
      const line = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(x, -4, -1), new THREE.Vector3(x, 4, -1)]),
        new THREE.LineBasicMaterial({ color: '#83918b', transparent: true, opacity: 0.22 }),
      )
      scene.add(line)
      objects.push(line)
    })
  } else if (key === 'heliosphere') {
    sphere(0.72, '#e5ad67', [0, 0, 0], 0.5)
    ;[4, 7, 10].forEach((radius, index) => {
      const shell = new THREE.Mesh(
        new THREE.RingGeometry(radius - 0.02, radius + 0.02, 160),
        new THREE.MeshBasicMaterial({
          color: index === 2 ? '#8b9c9a' : '#d3c4a2',
          transparent: true,
          opacity: index === 2 ? 0.34 : 0.22,
          side: THREE.DoubleSide,
        }),
      )
      shell.rotation.x = Math.PI / 2 - 0.25 * index
      shell.rotation.y = 0.2 * index
      shell.scale.set(1, 1.15, 1)
      scene.add(shell)
      objects.push(shell)
    })
  } else if (key === 'small-body') {
    const positions = [
      [-4, 1, 1],
      [-1, -1, 0],
      [2, 2, -1],
      [5, -1, 1],
      [8, 1, -2],
    ]
    positions.forEach((position, index) => {
      const body = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.5 + index * 0.12, 1),
        new THREE.MeshStandardMaterial({
          color: index % 2 ? '#8d8372' : '#b3a58c',
          roughness: 0.95,
          flatShading: true,
        }),
      )
      body.position.set(...position)
      body.rotation.set(index * 0.4, index * 0.7, index * 0.2)
      body.scale.set(1.1, 0.85, 0.95)
      scene.add(body)
      objects.push(body)
    })
  } else if (key === 'planetary-system') {
    const hostStar = sphere(0.58, '#ecc48d', [0, 0, 0], 0.45)
    hostStar.material.emissive.set('#ce8542')
    hostStar.material.emissiveIntensity = 0.88
    ;[3, 5.5, 8].forEach((radius, index) => {
      const path = new THREE.Mesh(
        new THREE.RingGeometry(radius - 0.01, radius + 0.01, 140),
        new THREE.MeshBasicMaterial({ color: '#a3afaa', transparent: true, opacity: 0.28, side: THREE.DoubleSide }),
      )
      path.rotation.x = -Math.PI / 2
      scene.add(path)
      objects.push(path)
      sphere(0.24 + index * 0.06, ['#9aa59d', '#b9a884', '#8195a0'][index], [radius, 0, 0])
    })
  } else if (key === 'neutron-star' || key === 'pulsar') {
    const remnant = sphere(0.68, '#e3e6e4', [0, 0, 0], 0.3)
    remnant.material.emissive.set('#74b4c6')
    remnant.material.emissiveIntensity = 1.1
    const coreHalo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTexture,
        color: '#8cc7d6',
        transparent: true,
        opacity: 0.82,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    )
    coreHalo.scale.set(3.8, 3.8, 1)
    scene.add(coreHalo)
    objects.push(coreHalo)

    const pulsarGroup = new THREE.Group()
    pulsarGroup.rotation.z = 0.22
    ;[-1, 1].forEach((sign) => {
      const beam = new THREE.Mesh(
        new THREE.CylinderGeometry(0.02, 0.62, 9.6, 28, 1, true),
        new THREE.MeshBasicMaterial({
          color: '#88c0ce',
          transparent: true,
          opacity: 0.28,
          side: THREE.DoubleSide,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        }),
      )
      beam.position.y = sign * 4.9
      beam.rotation.z = sign < 0 ? Math.PI : 0
      pulsarGroup.add(beam)
    })
    scene.add(pulsarGroup)
    objects.push(pulsarGroup)
    if (composition !== 'odyssey') {
      animatedObjects.push({ object: pulsarGroup, speedY: 0.45 })
    }
  } else if (key === 'supernova') {
    const core = sphere(0.75, '#f2d9aa', [0, 0, 0], 0.4)
    core.material.emissive.set('#c4703c')
    core.material.emissiveIntensity = 1.05
    const flare = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTexture,
        color: '#e59d56',
        transparent: true,
        opacity: 0.88,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    )
    flare.scale.set(7.2, 7.2, 1)
    scene.add(flare)
    objects.push(flare)
    ;[2.1, 3.3, 4.6].forEach((radius, index) => {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(radius, 0.016, 8, 140),
        new THREE.MeshBasicMaterial({
          color: index === 1 ? '#d89158' : '#85aab2',
          transparent: true,
          opacity: 0.4 - index * 0.06,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      )
      ring.rotation.set(index * 0.65, index * 0.45, 0.3)
      scene.add(ring)
      objects.push(ring)
    })
  } else if (key === 'black-hole' || key === 'quasar') {
    const bhGroup = new THREE.Group()
    scene.add(bhGroup)
    objects.push(bhGroup)

    const horizon = new THREE.Mesh(
      new THREE.SphereGeometry(1.42, 64, 48),
      new THREE.MeshBasicMaterial({ color: '#020304' }),
    )
    bhGroup.add(horizon)

    const photonRing = new THREE.Mesh(
      new THREE.SphereGeometry(1.54, 64, 48),
      new THREE.ShaderMaterial({
        uniforms: { opacity: { value: 1 } },
        vertexShader: /* glsl */ `
          varying vec3 vNormal;
          varying vec3 vView;
          void main() {
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            vNormal = normalize(normalMatrix * normal);
            vView = normalize(-mv.xyz);
            gl_Position = projectionMatrix * mv;
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float opacity;
          varying vec3 vNormal;
          varying vec3 vView;
          void main() {
            float d = -dot(normalize(vNormal), normalize(vView));
            float glow = pow(smoothstep(0.0, 0.44, d), 3.2);
            gl_FragColor = vec4(vec3(1.05, 0.86, 0.56), glow * 0.62 * opacity);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }
        `,
        transparent: true,
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    )
    bhGroup.add(photonRing)

    const disk = new THREE.Mesh(
      new THREE.RingGeometry(1.66, 5.4, 180, 4),
      new THREE.ShaderMaterial({
        uniforms: { opacity: { value: 1 }, time: { value: 0 } },
        vertexShader: /* glsl */ `
          varying vec2 vPos;
          void main() {
            vPos = position.xy;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float opacity;
          uniform float time;
          varying vec2 vPos;
          void main() {
            float r = length(vPos);
            float t = clamp((r - 1.66) / (5.4 - 1.66), 0.0, 1.0);
            float angle = atan(vPos.y, vPos.x);
            float doppler = 0.72 + 0.38 * cos(angle + 0.45);
            float spiral = 0.5 + 0.5 * sin(angle * 3.0 - r * 4.5 + time * 1.15);
            float bands = 0.55 + 0.45 * sin(r * 15.0 - angle * 2.0 + time * 0.85);
            float innerFade = smoothstep(0.0, 0.11, t);
            float outerFade = 1.0 - smoothstep(0.32, 1.0, t);
            vec3 hot = vec3(1.1, 0.92, 0.68);
            vec3 mid = vec3(0.88, 0.52, 0.25);
            vec3 cool = vec3(0.34, 0.14, 0.10);
            vec3 col = mix(hot, mid, smoothstep(0.0, 0.42, t));
            col = mix(col, cool, smoothstep(0.42, 0.95, t));
            float alpha = innerFade * outerFade * doppler * (0.48 + 0.48 * spiral * bands) * opacity;
            gl_FragColor = vec4(col, alpha);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }
        `,
        transparent: true,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    )
    disk.rotation.x = -Math.PI / 2 + 0.22
    disk.rotation.y = 0.12
    bhGroup.add(disk)
    animatedObjects.push({ shaderMaterial: disk.material, speedY: 0 })

    if (key === 'quasar' || subjectId === 'quasar') {
      ;[-1, 1].forEach((sign) => {
        const jet = new THREE.Mesh(
          new THREE.CylinderGeometry(0.06, 0.52, 9.0, 20, 1, true),
          new THREE.MeshBasicMaterial({
            color: '#9ec4ce',
            transparent: true,
            opacity: 0.28,
            side: THREE.DoubleSide,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          }),
        )
        jet.position.y = sign * 4.8
        bhGroup.add(jet)
      })
    }
  } else if (key === 'mission') {
    sphere(2.4, '#35576a', [0, 0, 0], 0.82)
    const marker = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.26, 0),
      new THREE.MeshStandardMaterial({ color: '#d4c18e', metalness: 0.45, roughness: 0.4 }),
    )
    marker.position.set(4.4, 1.5, 0)
    scene.add(marker)
    objects.push(marker)
    const path = new THREE.Mesh(
      new THREE.TorusGeometry(4.4, 0.015, 6, 160),
      new THREE.MeshBasicMaterial({ color: '#9caeaa', transparent: true, opacity: 0.4 }),
    )
    path.rotation.x = 1.2
    scene.add(path)
    objects.push(path)
  } else {
    sphere(2.5, FALLBACK_COLORS[2])
  }

  return objects
}

function buildSpatialOdyssey(
  scene,
  environments,
  profile,
  loader,
  requestDraw,
  onAssetError,
  surfaceCache,
  textures,
  starTexture,
  glowTexture,
  animatedObjects,
) {
  const stationPositions = [
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(16, 2.2, -32),
    new THREE.Vector3(-12, 12, -88),
    new THREE.Vector3(24, 18, -162),
    new THREE.Vector3(-20, -4, -238),
    new THREE.Vector3(2, 6, -320),
  ]

  const stations = environments.map((env, index) => {
    const group = new THREE.Group()
    const basePos = stationPositions[index] || new THREE.Vector3((index % 2 ? 1 : -1) * 14, index * 3, -index * 62)
    group.position.copy(basePos)
    const scale = env === 'solar-system'
      ? 0.92
      : env === 'galaxy'
        ? 0.78
        : env === 'clusters'
          ? 0.88
          : env === 'nebula' && profile.aspect >= 0.85
            ? 0.85
            : 1
    group.scale.setScalar(scale)
    scene.add(group)

    buildScene(
      group,
      env,
      profile,
      loader,
      requestDraw,
      onAssetError,
      undefined,
      index === 0 ? 'hero' : 'odyssey',
      surfaceCache,
      textures,
      starTexture,
      glowTexture,
      animatedObjects,
    )

    const plan = cameraPlans[env] || { distance: 22, direction: [0, 0.14, 0.98] }
    const dist = env === 'earth' ? 13.6 : env === 'black-hole' ? 15.8 : plan.distance
    const dir = new THREE.Vector3(...plan.direction).normalize()
    return {
      env,
      group,
      origin: basePos.clone(),
      baseDir: dir,
      baseDist: dist,
    }
  })

  return stations
}

function getStationCurves(stations, portrait) {
  const camPoints = []
  const lookPoints = []

  stations.forEach((station, index) => {
    const dist = portrait ? station.baseDist * 1.15 : station.baseDist
    const cam = station.origin.clone().addScaledVector(station.baseDir, dist)
    const look = station.origin.clone()

    if (index === 0 && station.env === 'earth') {
      if (portrait) {
        look.y += 2.6
      } else {
        look.x -= 2.9
        look.y += 0.48
      }
    } else if (station.env === 'nebula' && !portrait) {
      // Keep the explanatory cloud mass clear of the chapter's left-aligned copy.
      look.x -= 5.25
    } else if (!portrait) {
      look.x -= 1.4
    } else {
      look.y += 1.2
    }

    camPoints.push(cam)
    lookPoints.push(look)
  })

  return {
    camCurve: new THREE.CatmullRomCurve3(camPoints, false, 'catmullrom', 0.45),
    lookCurve: new THREE.CatmullRomCurve3(lookPoints, false, 'catmullrom', 0.45),
  }
}

export default function SceneCanvas({
  environment = 'earth',
  composition = 'standard',
  label,
  progressRef,
  journeyEnvironments,
  sceneRef,
  className = '',
  subjectId,
  onSelect,
}) {
  const host = useRef(null)
  const [failure, setFailure] = useState(null)

  useEffect(() => {
    const container = host.current
    if (!container) return undefined

    container.dataset.environment = environment
    container.dataset.composition = composition
    container.dataset.failed = 'false'
    setFailure(null)

    let renderer
    const fallback = (kind = 'renderer') => {
      container.dataset.failed = 'true'
      setFailure(kind)
    }

    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
    } catch {
      fallback()
      return undefined
    }

    const lowPower =
      container.clientWidth < 700 ||
      (navigator.deviceMemory && navigator.deviceMemory <= 4) ||
      (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4)
    const pixelRatioCap = lowPower ? 1.2 : 1.75
    const pixelRatio = Math.min(window.devicePixelRatio || 1, pixelRatioCap)

    renderer.setPixelRatio(pixelRatio)
    renderer.setSize(container.clientWidth, container.clientHeight, false)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    const isEarthExperience = environment === 'earth' || environment === 'journey'
    renderer.toneMappingExposure = isEarthExperience ? 1 : 1.08
    container.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    scene.background = new THREE.Color('#04070a')

    const cameraPlan = cameraPlans[environment] || { distance: 26, direction: [0, 0.14, 0.99] }
    const cameraBaseDirection = new THREE.Vector3(...cameraPlan.direction).normalize()
    const camera = new THREE.PerspectiveCamera(
      39,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.1,
      1400,
    )
    camera.position.copy(cameraBaseDirection.clone().multiplyScalar(cameraPlan.distance))
    camera.lookAt(0, 0, 0)

    const hemisphere = new THREE.HemisphereLight(
      isEarthExperience ? '#a7c3d6' : '#c8d4d8',
      isEarthExperience ? '#111b28' : '#151c22',
      environment === 'earth' ? 0.78 : environment === 'journey' ? 0.88 : 0.48,
    )
    scene.add(hemisphere)
    const keyLight = new THREE.DirectionalLight(
      '#f8edd9',
      environment === 'earth' ? 1.9 : environment === 'journey' ? 2.1 : 2.9,
    )
    keyLight.position.set(-7, 4.2, 8.4)
    scene.add(keyLight)
    const rimLight = new THREE.DirectionalLight('#6696b2', isEarthExperience ? 0.12 : 0.48)
    rimLight.position.set(8, -2, -6)
    scene.add(rimLight)

    const loader = new THREE.TextureLoader()
    const textures = []
    const originalLoad = loader.load.bind(loader)
    loader.load = (...args) => {
      const texture = originalLoad(...args)
      textures.push(texture)
      return texture
    }

    const starTexture = makeRadialTexture(
      [
        [0, 'rgba(255, 255, 255, 1)'],
        [0.3, 'rgba(235, 240, 246, 0.76)'],
        [0.65, 'rgba(180, 200, 220, 0.18)'],
        [1, 'rgba(0, 0, 0, 0)'],
      ],
      64,
    )
    const glowTexture = makeRadialTexture(
      [
        [0, 'rgba(255, 250, 238, 0.96)'],
        [0.24, 'rgba(244, 212, 160, 0.5)'],
        [0.58, 'rgba(180, 140, 90, 0.14)'],
        [1, 'rgba(0, 0, 0, 0)'],
      ],
      128,
    )
    textures.push(starTexture, glowTexture)

    const profile = {
      segments: lowPower ? 64 : 112,
      anisotropy: renderer.capabilities.getMaxAnisotropy(),
      lowPower,
      aspect: container.clientWidth / Math.max(1, container.clientHeight),
    }

    const isOdyssey = environment === 'journey'
    const animatedObjects = []
    let requestDraw = () => {}

    const stations = isOdyssey
      ? buildSpatialOdyssey(
          scene,
          journeyEnvironments || ['earth', 'moon', 'solar-system', 'galaxy', 'black-hole', 'cosmic-web'],
          profile,
          loader,
          () => requestDraw(),
          () => fallback('asset'),
          new Map(),
          textures,
          starTexture,
          glowTexture,
          animatedObjects,
        )
      : []

    const objects = isOdyssey
      ? stations.map((s) => s.group)
      : buildScene(
          scene,
          environment,
          profile,
          loader,
          () => requestDraw(),
          () => fallback('asset'),
          subjectId,
          composition,
          new Map(),
          textures,
          starTexture,
          glowTexture,
          animatedObjects,
        )

    const starfield = makeDeepStarfield(profile, starTexture, isOdyssey)
    scene.add(starfield)

    // Bloom is reserved for self-luminous scenes; diffuse planetary surfaces
    // must keep their encoded map color and the guided route stays predictable.
    let composer = null
    if (!lowPower && !isEarthExperience) {
      try {
        const rt = new THREE.WebGLRenderTarget(container.clientWidth, container.clientHeight, {
          type: THREE.HalfFloatType,
          // The renderer already requests antialiasing. Multisample resolve here
          // creates a framebuffer feedback loop in WebGL2 software renderers.
          samples: 0,
        })
        composer = new EffectComposer(renderer, rt)
        composer.setPixelRatio(pixelRatio)
        composer.setSize(container.clientWidth, container.clientHeight)
        composer.addPass(new RenderPass(scene, camera))
        const bloom = new UnrealBloomPass(
          new THREE.Vector2(container.clientWidth, container.clientHeight),
          0.38,
          0.52,
          0.84,
        )
        composer.addPass(bloom)
        composer.addPass(new OutputPass())
      } catch {
        composer = null
      }
    }

    const pickableObjects = objects.filter((object) => object.userData.subjectId)
    let curves = null

    let frame = 0
    let active = true
    let inView = true
    let dragging = false
    let moved = false
    let last = [0, 0]
    let yaw = 0
    let pitch = 0
    let targetYaw = 0
    let targetPitch = 0
    let pointerOffsetX = 0
    let pointerOffsetY = 0
    let targetOffsetX = 0
    let targetOffsetY = 0

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    let prefersReducedMotion = reducedMotionQuery.matches

    const raycaster = new THREE.Raycaster()
    const pointer = new THREE.Vector2()
    const direction = new THREE.Vector3()
    const camPos = new THREE.Vector3()
    const lookTarget = new THREE.Vector3()

    const setFade = (group, value) =>
      group.traverse((object) => {
        if (!object.material) return
        ;(Array.isArray(object.material) ? object.material : [object.material]).forEach((material) => {
          if (material.userData.baseOpacity === undefined) material.userData.baseOpacity = material.opacity ?? 1
          if (material.userData.baseTransparent === undefined) material.userData.baseTransparent = material.transparent
          material.transparent = material.userData.baseTransparent || value < 0.999 || material.userData.baseOpacity < 1
          material.opacity = material.userData.baseOpacity * value
          if (material.uniforms?.opacity) material.uniforms.opacity.value = material.opacity
        })
      })

    const updateViewport = (w, h) => {
      const portrait = w / h < 0.85
      camera.aspect = w / h
      camera.fov = w < 700 ? 45 : 39
      camera.updateProjectionMatrix()
      const pr = Math.min(window.devicePixelRatio || 1, w < 700 ? 1.2 : pixelRatioCap)
      renderer.setPixelRatio(pr)
      renderer.setSize(w, h, false)
      if (composer) {
        composer.setPixelRatio(pr)
        composer.setSize(w, h)
      }
      if (isOdyssey) {
        curves = getStationCurves(stations, portrait)
      }
    }

    let lastTimestamp = performance.now()
    const shouldAnimate = () => !prefersReducedMotion && inView

    const draw = (now = performance.now()) => {
      frame = 0
      if (!active) return

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTimestamp) / 1000))
      lastTimestamp = now

      if (shouldAnimate()) {
        yaw += (targetYaw - yaw) * Math.min(1, dt * 8)
        pitch += (targetPitch - pitch) * Math.min(1, dt * 8)
        pointerOffsetX += (targetOffsetX - pointerOffsetX) * Math.min(1, dt * 4)
        pointerOffsetY += (targetOffsetY - pointerOffsetY) * Math.min(1, dt * 4)

        animatedObjects.forEach((item) => {
          if (item.object && !dragging) {
            item.object.rotation.y += item.speedY * dt
          }
          if (item.shaderMaterial?.uniforms?.time) {
            item.shaderMaterial.uniforms.time.value += dt
          }
        })
      } else {
        yaw = targetYaw
        pitch = targetPitch
        pointerOffsetX = 0
        pointerOffsetY = 0
      }

      if (isOdyssey && curves) {
        const p = THREE.MathUtils.clamp(progressRef?.current ?? 0, 0, 1)
        const maxIdx = Math.max(1, stations.length - 1)
        const floatIdx = p * maxIdx
        stations.forEach((station, idx) => {
          const distIdx = Math.abs(idx - floatIdx)
          const alpha = distIdx >= 1 ? 0 : 1 - THREE.MathUtils.smoothstep(distIdx, 0.35, 1)
          station.group.visible = alpha > 0.01
          if (station.group.visible) {
            setFade(station.group, alpha)
          }
        })
        curves.camCurve.getPoint(p, camPos)
        curves.lookCurve.getPoint(p, lookTarget)
        camera.position.copy(camPos)
        camera.position.x += pointerOffsetX * 0.85
        camera.position.y += pointerOffsetY * 0.55
        camera.lookAt(lookTarget)
      } else {
        direction.copy(cameraBaseDirection).applyEuler(new THREE.Euler(pitch, yaw, 0, 'YXZ'))
        const portrait = container.clientWidth / Math.max(1, container.clientHeight) < 0.85
        const dist =
          composition === 'hero'
            ? portrait
              ? 14.2
              : 14.8
            : cameraPlan.distance
        camera.position.copy(direction).multiplyScalar(dist)
        if (composition === 'hero') {
          camera.lookAt(portrait ? 0 : -2.85, portrait ? 2.5 : 0.45, 0)
        } else {
          camera.lookAt(0, 0, 0)
        }
      }

      try {
        if (composer) {
          composer.render()
        } else {
          renderer.render(scene, camera)
        }
      } catch {
        fallback()
        return
      }

      const dampingActive =
        Math.abs(targetYaw - yaw) > 0.0004 ||
        Math.abs(targetPitch - pitch) > 0.0004 ||
        Math.abs(targetOffsetX - pointerOffsetX) > 0.001 ||
        Math.abs(targetOffsetY - pointerOffsetY) > 0.001

      if ((shouldAnimate() && animatedObjects.length > 0) || dampingActive) {
        requestDraw()
      }
    }

    requestDraw = () => {
      if (!active || frame) return
      frame = requestAnimationFrame(draw)
    }

    const onPointerDown = (e) => {
      if (progressRef) return
      dragging = true
      moved = false
      last = [e.clientX, e.clientY]
      renderer.domElement.setPointerCapture?.(e.pointerId)
    }

    const onPointerMove = (e) => {
      if (progressRef) {
        if (!prefersReducedMotion) {
          const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1
          const ny = -((e.clientY / Math.max(1, window.innerHeight)) * 2 - 1)
          targetOffsetX = nx * 0.65
          targetOffsetY = ny * 0.45
          requestDraw()
        }
        return
      }
      if (!dragging && pickableObjects.length) {
        const rect = renderer.domElement.getBoundingClientRect()
        pointer.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1)
        raycaster.setFromCamera(pointer, camera)
        const hover = raycaster.intersectObjects(pickableObjects, false)[0]
        renderer.domElement.style.cursor = hover ? 'pointer' : 'grab'
      }
      if (!dragging) return
      const dx = e.clientX - last[0]
      const dy = e.clientY - last[1]
      if (Math.abs(dx) + Math.abs(dy) > 3) moved = true
      if (moved) {
        targetYaw += dx * 0.0032
        targetPitch = Math.max(-0.6, Math.min(0.6, targetPitch + dy * 0.0032))
        last = [e.clientX, e.clientY]
        requestDraw()
      }
    }

    const onPointerUp = (e) => {
      if (!dragging) return
      dragging = false
      if (moved || !onSelect) return
      const rect = renderer.domElement.getBoundingClientRect()
      pointer.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1)
      raycaster.setFromCamera(pointer, camera)
      const selected = raycaster.intersectObjects(pickableObjects, false)[0]
      if (selected?.object.userData.subjectId) onSelect(selected.object.userData.subjectId)
    }

    const onPointerCancel = () => {
      dragging = false
      moved = true
    }

    const onKeyDown = (event) => {
      if (progressRef) return
      const step = 0.14
      if (event.key === 'ArrowLeft') targetYaw -= step
      else if (event.key === 'ArrowRight') targetYaw += step
      else if (event.key === 'ArrowUp') targetPitch = Math.max(-0.6, targetPitch - step)
      else if (event.key === 'ArrowDown') targetPitch = Math.min(0.6, targetPitch + step)
      else return
      event.preventDefault()
      requestDraw()
    }

    const resize = () => {
      const w = container.clientWidth
      const h = container.clientHeight
      if (!w || !h) return
      updateViewport(w, h)
      requestDraw()
    }

    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(container)

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true
        if (inView) {
          lastTimestamp = performance.now()
          requestDraw()
        }
      },
      { threshold: 0.02 },
    )
    intersectionObserver.observe(container)

    const onMotionPrefChange = () => {
      prefersReducedMotion = reducedMotionQuery.matches
      requestDraw()
    }
    reducedMotionQuery.addEventListener?.('change', onMotionPrefChange)

    const onLost = (e) => {
      e.preventDefault()
      fallback()
    }
    const onRestored = () => {
      container.dataset.failed = 'false'
      setFailure(null)
      requestDraw()
    }

    renderer.domElement.addEventListener('webglcontextlost', onLost)
    renderer.domElement.addEventListener('webglcontextrestored', onRestored)
    if (!progressRef) renderer.domElement.style.cursor = 'grab'
    container.tabIndex = progressRef ? -1 : 0
    container.addEventListener('keydown', onKeyDown)
    renderer.domElement.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)
    window.addEventListener('pointercancel', onPointerCancel)

    if (sceneRef) sceneRef.current = { requestDraw, renderer, scene, camera }
    updateViewport(container.clientWidth, container.clientHeight)
    requestDraw()

    return () => {
      active = false
      if (frame) cancelAnimationFrame(frame)
      resizeObserver.disconnect()
      intersectionObserver.disconnect()
      reducedMotionQuery.removeEventListener?.('change', onMotionPrefChange)
      renderer.domElement.removeEventListener('webglcontextlost', onLost)
      renderer.domElement.removeEventListener('webglcontextrestored', onRestored)
      container.removeEventListener('keydown', onKeyDown)
      renderer.domElement.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('pointercancel', onPointerCancel)
      composer?.dispose()
      textures.forEach((texture) => texture.dispose())
      scene.traverse((object) => {
        object.geometry?.dispose()
        if (object.material) {
          ;(Array.isArray(object.material) ? object.material : [object.material]).forEach((material) => material.dispose())
        }
      })
      renderer.dispose()
      renderer.domElement.remove()
      if (sceneRef) sceneRef.current = null
    }
  }, [environment, composition, progressRef, journeyEnvironments, sceneRef, subjectId, onSelect])

  return (
    <div
      className={`scene-canvas ${className}`}
      ref={host}
      role="img"
      aria-label={
        progressRef
          ? `${label || `${environment} astronomical visualization`}. The camera travels through 3D space as you scroll.`
          : `${label || `${environment} astronomical visualization`}. Drag or focus and use arrow keys to adjust the view.${onSelect ? ' Select a planet to open its entry.' : ''}`
      }
    >
      {failure && (
        <div className="scene-error" role="status">
          {failure === 'renderer' && ['earth', 'moon'].includes(environment) && (
            <img src={environment === 'earth' ? '/earth-blue-marble.jpg' : '/moon-lroc-color.jpg'} alt="" />
          )}
          <strong>{failure === 'asset' ? 'Surface map unavailable' : 'Interactive 3D view unavailable'}</strong>
          <span>
            {failure === 'asset'
              ? 'The globe remains interactive; the NASA surface texture could not be loaded.'
              : 'All descriptions, measurements, and references remain available.'}
          </span>
        </div>
      )}
    </div>
  )
}
