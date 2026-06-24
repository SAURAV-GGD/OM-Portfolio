import { useEffect, useRef } from 'react'
import { getTheme } from '../data/themes'

// Animated WebGL gradient-mesh background. A single full-screen quad runs a
// fragment shader that layers drifting radial blobs (navy / blue / gold) plus
// subtle fbm noise. Falls back silently to the CSS #000 body if WebGL is absent.
const FRAG = `
precision highp float;
uniform vec2  u_res;
uniform float u_time;
uniform vec2  u_mouse;
uniform vec3  u_base;  // background colour
uniform vec3  u_colA;  // blob colour A
uniform vec3  u_colB;  // blob colour B

// hash + value noise -> fbm for organic drift
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  vec2 u = f*f*(3.0-2.0*f);
  return mix(mix(hash(i), hash(i+vec2(1.0,0.0)), u.x),
             mix(hash(i+vec2(0.0,1.0)), hash(i+vec2(1.0,1.0)), u.x), u.y);
}
float fbm(vec2 p){
  float v = 0.0, a = 0.5;
  for(int i=0;i<5;i++){ v += a*noise(p); p *= 2.0; a *= 0.5; }
  return v;
}

vec3 blob(vec2 uv, vec2 center, vec3 col, float radius){
  float d = distance(uv, center);
  float glow = smoothstep(radius, 0.0, d);
  return col * glow * glow;
}

void main(){
  vec2 uv = gl_FragCoord.xy / u_res.xy;
  vec2 p = uv;
  p.x *= u_res.x / u_res.y;

  float t = u_time * 0.08;

  // gentle fbm warp so blobs feel fluid
  vec2 warp = vec2(fbm(p*1.5 + t), fbm(p*1.5 - t)) - 0.5;
  vec2 q = p + warp * 0.35;

  vec3 navy = u_base;
  vec3 blue = u_colA;
  vec3 gold = u_colB;

  vec3 col = navy;

  // drifting blobs
  vec2 m = (u_mouse - 0.5) * 0.25;
  col += blob(q, vec2(0.30 + sin(t*1.3)*0.12 + m.x, 0.65 + cos(t*1.1)*0.10 + m.y), blue, 0.55) * 0.55;
  col += blob(q, vec2(0.78 + cos(t*0.9)*0.10, 0.30 + sin(t*1.4)*0.12), gold, 0.45) * 0.40;
  col += blob(q, vec2(0.55 + sin(t*0.7)*0.18, 0.85 + cos(t*0.8)*0.08), blue, 0.50) * 0.30;
  col += blob(q, vec2(0.15 + cos(t*1.2)*0.08, 0.20 + sin(t*0.6)*0.10), gold, 0.35) * 0.22;

  // vignette toward edges
  float vig = smoothstep(1.25, 0.25, distance(uv, vec2(0.5)));
  col *= mix(0.55, 1.0, vig);

  // film grain
  col += (hash(uv * u_time) - 0.5) * 0.018;

  gl_FragColor = vec4(col, 1.0);
}
`

const VERT = `
attribute vec2 a_pos;
void main(){ gl_Position = vec4(a_pos, 0.0, 1.0); }
`

export default function MeshBackground({ theme = 'default' }) {
  const canvasRef = useRef(null)
  // Live target the render loop lerps toward, updated when the theme changes.
  const targetRef = useRef(getTheme(theme).mesh)

  useEffect(() => {
    targetRef.current = getTheme(theme).mesh
  }, [theme])

  useEffect(() => {
    const canvas = canvasRef.current
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false })
    if (!gl) {
      canvas.style.background = '#060E1E'
      return
    }

    const compile = (type, src) => {
      const s = gl.createShader(type)
      gl.shaderSource(s, src)
      gl.compileShader(s)
      return s
    }
    const prog = gl.createProgram()
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT))
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG))
    gl.linkProgram(prog)
    gl.useProgram(prog)

    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(prog, 'a_pos')
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)

    const uRes = gl.getUniformLocation(prog, 'u_res')
    const uTime = gl.getUniformLocation(prog, 'u_time')
    const uMouse = gl.getUniformLocation(prog, 'u_mouse')
    const uBase = gl.getUniformLocation(prog, 'u_base')
    const uColA = gl.getUniformLocation(prog, 'u_colA')
    const uColB = gl.getUniformLocation(prog, 'u_colB')

    // Current (animated) colours, lerped toward targetRef each frame.
    const cur = {
      base: [...targetRef.current.base],
      a: [...targetRef.current.a],
      b: [...targetRef.current.b],
    }
    const lerpInto = (arr, dst, k) => {
      for (let i = 0; i < 3; i++) arr[i] += (dst[i] - arr[i]) * k
    }

    const mouse = { x: 0.5, y: 0.5 }
    const onMouse = (e) => {
      mouse.x = e.clientX / window.innerWidth
      mouse.y = 1 - e.clientY / window.innerHeight
    }
    window.addEventListener('mousemove', onMouse, { passive: true })

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    const resize = () => {
      canvas.width = Math.floor(window.innerWidth * dpr)
      canvas.height = Math.floor(window.innerHeight * dpr)
      gl.viewport(0, 0, canvas.width, canvas.height)
    }
    resize()
    window.addEventListener('resize', resize)

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const start = performance.now()
    let raf
    const render = (now) => {
      const t = reduce ? 0 : (now - start) / 1000
      const tgt = targetRef.current
      lerpInto(cur.base, tgt.base, 0.05)
      lerpInto(cur.a, tgt.a, 0.05)
      lerpInto(cur.b, tgt.b, 0.05)
      gl.uniform2f(uRes, canvas.width, canvas.height)
      gl.uniform1f(uTime, t)
      gl.uniform2f(uMouse, mouse.x, mouse.y)
      gl.uniform3fv(uBase, cur.base)
      gl.uniform3fv(uColA, cur.a)
      gl.uniform3fv(uColB, cur.b)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      raf = requestAnimationFrame(render)
    }
    raf = requestAnimationFrame(render)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      window.removeEventListener('mousemove', onMouse)
    }
  }, [])

  return <canvas id="mesh-canvas" ref={canvasRef} aria-hidden="true" />
}
