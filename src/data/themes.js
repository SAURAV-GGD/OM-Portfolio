// Single source of truth for theme colours used by the WebGL layers
// (MeshBackground + LiquidBeam). CSS-driven styling lives in global.css under
// [data-theme="dark"]; these RGB triplets (0–1) feed the shaders so the canvas
// pieces match the DOM.

export const THEMES = {
  default: {
    hero: '/hero.jpeg',
    mesh: {
      base: [0.024, 0.055, 0.118], // navy
      a:    [0.137, 0.278, 0.800], // blue
      b:    [0.769, 0.576, 0.227], // gold
    },
    beam: {
      glow:   [0.29, 0.435, 0.91], // blue-light
      center: [0.878, 0.702, 0.36], // gold-light
    },
  },
  dark: {
    hero: '/hero-dark.jpeg',        // upload later; falls back to /hero.jpeg
    mesh: {
      base: [0.039, 0.020, 0.078], // near-black violet
      a:    [0.451, 0.224, 0.890], // vivid purple
      b:    [0.745, 0.314, 0.953], // magenta-violet
    },
    beam: {
      glow:   [0.541, 0.282, 0.949], // purple
      center: [0.788, 0.470, 1.000], // light orchid core
    },
  },
}

export function getTheme(name) {
  return THEMES[name] || THEMES.default
}
