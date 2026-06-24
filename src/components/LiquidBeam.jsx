import { useEffect, useRef } from 'react'
import { getTheme } from '../data/themes'

// ──────────────────────────────────────────────────────────────────────────
// Liquid Beam — a raw-WebGL port of the Framer "Liquid Beam 1" Three.js shader
// (https://framer.com/m/Liquid-Beam-1). Reworked for this site:
//   • transparent output (alpha = glow luminance) so it blends over the mesh bg
//   • themed to navy/blue/gold; no solid box fill (the "box" = the card footprint)
//   • vertical column of energy that the glass card sits inside, with a soft
//     edge fade so it never hard-cuts at the canvas bounds
//   • renders only while the card is in view (IntersectionObserver gating)
// The beam geometry, smoke fbm, delay-pulse and dust are kept faithful to the
// original; only colour, alpha and framing were changed.
// ──────────────────────────────────────────────────────────────────────────

const VERT = `attribute vec2 a_pos; void main(){ gl_Position = vec4(a_pos,0.,1.); }`

const FRAG = `
precision highp float;
uniform float uTime;
uniform vec2  uResolution;
uniform float uDpr;
uniform vec2  uBoxDim;      // card half-extents (px)
uniform vec3  uColorCenter; // gold core
uniform vec3  uColorGlow;   // blue glow
uniform float uIntensity;

const float uBeamWidth = 13.0;
const float uBeamTaper = 46.0;
const float uSpread    = 24.0;
const float uAuraSize  = 52.0;
const float uCoreSize  = 15.0;
const float uSpeed     = 0.4;

float smin(float a, float b, float k){
  float h = clamp(0.5 + 0.5*(b-a)/k, 0.0, 1.0);
  return mix(b,a,h) - k*h*(1.0-h);
}
float sdBox(in vec2 p, in vec2 b, in float r){
  vec2 d = abs(p) - b + r;
  return length(max(d,0.0)) + min(max(d.x,d.y),0.0) - r;
}
float hash12(vec2 p){
  vec3 p3 = fract(vec3(p.xyx)*0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y)*p3.z);
}
float vnoise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  vec2 u = f*f*(3.0-2.0*f);
  return mix(mix(hash12(i+vec2(0,0)), hash12(i+vec2(1,0)), u.x),
             mix(hash12(i+vec2(0,1)), hash12(i+vec2(1,1)), u.x), u.y);
}
float fbm(vec2 p){
  float v=0.0, a=0.5;
  mat2 rot = mat2(0.866,-0.5,0.5,0.866);
  for(int i=0;i<4;i++){ v += a*vnoise(p); p = rot*p*2.0; a *= 0.5; }
  return v;
}

void main(){
  vec2 p = gl_FragCoord.xy - uResolution.xy*0.5;
  float t = uTime * uSpeed;

  // Box (the card) + symmetric vertical beam through it.
  float dBox = sdBox(p, uBoxDim, 22.0*uDpr);
  vec2 bp = p;                 // beam axis = vertical (angle 0)
  vec2 np = bp;
  float symY = abs(np.y);

  float distToBox = max(dBox, 0.0);
  float taperRatio = exp(-distToBox / (70.0*uDpr));
  float baseWidth = (uBeamWidth + uBeamTaper*taperRatio) * uDpr;

  // UFO-suction smoky volumetric flow toward the box.
  float flowTime = t * 3.0;
  float n1 = fbm(vec2(np.x*0.02, symY*0.01 + flowTime*0.4));
  float n2 = fbm(vec2(np.x*0.05 - flowTime*0.1, symY*0.02 + flowTime*0.7));
  float cloudSmoke = (n1 + n2)*0.5;
  float streaks = fbm(vec2(np.x*0.15, symY*0.002 + flowTime*1.0));
  float pulse = pow(sin(symY*0.005 + t*2.5)*0.5 + 0.5, 12.0);
  float baseSmoke = smoothstep(0.2,0.8,cloudSmoke)*0.4 + smoothstep(0.3,0.7,streaks)*0.4;
  float smokyEffect = baseSmoke + pulse*0.6;

  float currentBeamWidth = baseWidth * (0.8 + 0.4*baseSmoke + 0.6*pulse);
  float dBeam = abs(bp.x) - currentBeamWidth;

  float dMerge = smin(dBox, dBeam, uSpread*uDpr);
  float dist = max(dMerge, 0.0);

  float auraR = uAuraSize*uDpr;
  float coreR = uCoreSize*uDpr;
  float aura = pow(auraR/(dist+auraR), 1.8);
  float core = pow(coreR/(dist+coreR), 2.5);

  float awayFromBox = smoothstep(0.0, uSpread*uDpr*1.5, distToBox);
  float softBeamCore = smoothstep(currentBeamWidth*2.0, 0.0, max(dBeam,0.0));
  float beamEnergy = softBeamCore * smokyEffect * awayFromBox;
  core += beamEnergy*1.0;
  aura += beamEnergy*0.55;

  vec3 col = vec3(0.0);
  col += uColorGlow * aura;
  col += mix(uColorGlow, uColorCenter, 0.6) * core;

  // Drifting energy dust sucked along the beam.
  float dust = 0.0;
  float dBeamArea = max(dBeam, 0.0);
  float beamMask = smoothstep(40.0*uDpr, -10.0*uDpr, dBeamArea);
  float boxFadeOut = smoothstep(-20.0*uDpr, 50.0*uDpr, dBox);
  if(beamMask > 0.0 && boxFadeOut > 0.0){
    for(int i=0;i<4;i++){
      float fi = float(i);
      float layerScale = 30.0 * (1.0 + fi*0.35);
      vec2 uv = vec2(bp.x, abs(bp.y)) / max(uResolution.x,uResolution.y) * layerScale;
      float fallSpeed = 0.1 * (1.2 + hash12(vec2(fi))*0.8);
      uv.y += uTime*fallSpeed;
      uv.x += sin(abs(bp.y)*0.01 + uTime*5.0 + fi)*0.02;
      vec2 gid = floor(uv);
      vec2 gp = fract(uv);
      vec2 off = vec2(hash12(gid*15.3+fi), hash12(gid*3.7-fi))*0.7 + 0.15;
      float dD = length(gp - off);
      float pr = hash12(gid*7.1)*0.02 + 0.005;
      float tw = 0.5 + 0.5*sin(uTime*20.0 + hash12(gid)*100.0);
      float part = smoothstep(pr+0.04, pr, dD) * tw;
      float gate = step(0.5, hash12(gid*2.2));
      dust += part * gate * (0.4 + 0.6*hash12(gid*9.5));
    }
    dust *= beamMask * boxFadeOut * 0.35;
  }
  col += mix(uColorGlow, vec3(1.0), 0.55) * dust;

  // Soft fade toward canvas edges so the column never hard-cuts.
  float yFade = 1.0 - smoothstep(uResolution.y*0.26, uResolution.y*0.5, abs(p.y));
  float xFade = 1.0 - smoothstep(uResolution.x*0.30, uResolution.x*0.5, abs(p.x));
  col *= yFade * xFade * uIntensity;

  // Reinhard tonemap keeps highlights coloured (blue/gold) instead of clipping
  // to white — the difference between "premium glow" and "cheap blown-out blur".
  col = col / (1.0 + col);

  float alpha = clamp(max(max(col.r,col.g),col.b) * 1.25, 0.0, 0.92);
  gl_FragColor = vec4(col, alpha);
}
`

export default function LiquidBeam({ active = false, theme = 'default' }) {
  const canvasRef = useRef(null)
  const cardRef = useRef(null) // the sibling .card we size the "box" to
  const activeRef = useRef(active)
  const kickRef = useRef(null)
  const themeRef = useRef(theme)

  // When the card finally settles, the beam ignites (and fades in via CSS).
  useEffect(() => {
    activeRef.current = active
    if (active && kickRef.current) kickRef.current()
  }, [active])

  // Theme colour target — the render loop lerps toward it for a smooth swap.
  useEffect(() => { themeRef.current = theme }, [theme])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: false, antialias: false })
    if (!gl) return

    // The card we orbit is the next sibling of the beam stage.
    const card = canvas.parentElement?.parentElement?.querySelector('.card')
    cardRef.current = card

    const compile = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s }
    const prog = gl.createProgram()
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT))
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG))
    gl.linkProgram(prog)
    gl.useProgram(prog)

    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 3,-1, -1,3]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(prog, 'a_pos')
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)

    gl.enable(gl.BLEND)
    // Normal (non-premultiplied) alpha blend — paired with the in-shader
    // tonemap this gives a coloured glow that won't wash out to white.
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)

    const U = {
      time: gl.getUniformLocation(prog, 'uTime'),
      res: gl.getUniformLocation(prog, 'uResolution'),
      dpr: gl.getUniformLocation(prog, 'uDpr'),
      box: gl.getUniformLocation(prog, 'uBoxDim'),
      center: gl.getUniformLocation(prog, 'uColorCenter'),
      glow: gl.getUniformLocation(prog, 'uColorGlow'),
      intensity: gl.getUniformLocation(prog, 'uIntensity'),
    }
    // Current beam colours, lerped toward the active theme each frame.
    const startBeam = getTheme(themeRef.current).beam
    const cur = { center: [...startBeam.center], glow: [...startBeam.glow] }
    const lerpInto = (arr, dst, k) => { for (let i = 0; i < 3; i++) arr[i] += (dst[i] - arr[i]) * k }

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    let cw = 0, ch = 0
    const resize = () => {
      const r = canvas.getBoundingClientRect()
      cw = r.width; ch = r.height
      canvas.width = Math.max(1, Math.floor(cw * dpr))
      canvas.height = Math.max(1, Math.floor(ch * dpr))
      gl.viewport(0, 0, canvas.width, canvas.height)
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)

    // Only render while the card is on screen AND the beam has been ignited.
    let visible = false
    const kick = () => { if (visible && activeRef.current && !raf) raf = requestAnimationFrame(loop) }
    kickRef.current = kick
    const io = new IntersectionObserver(
      ([e]) => { visible = e.isIntersecting; kick() },
      { threshold: 0.01 }
    )
    io.observe(canvas)

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const start = performance.now()
    let raf = 0
    const loop = (now) => {
      if (!visible || !activeRef.current) { raf = 0; return }
      // Size the shader "box" to the card's current rendered footprint.
      const card = cardRef.current
      const bw = card ? card.offsetWidth : cw * 0.7
      const bh = card ? card.offsetHeight : ch * 0.4
      const tgt = getTheme(themeRef.current).beam
      lerpInto(cur.center, tgt.center, 0.06)
      lerpInto(cur.glow, tgt.glow, 0.06)
      gl.uniform1f(U.time, reduce ? 0 : (now - start) / 1000)
      gl.uniform2f(U.res, canvas.width, canvas.height)
      gl.uniform1f(U.dpr, dpr)
      gl.uniform2f(U.box, (bw / 2) * dpr, (bh / 2) * dpr)
      gl.uniform1f(U.intensity, 1.6)
      gl.uniform3fv(U.center, cur.center)
      gl.uniform3fv(U.glow, cur.glow)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      raf = requestAnimationFrame(loop)
    }

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
    }
  }, [])

  return (
    <div className={`beam-stage${active ? ' on' : ''}`} aria-hidden="true">
      <canvas ref={canvasRef} className="beam-canvas" />
    </div>
  )
}
