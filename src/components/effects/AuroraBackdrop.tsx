import { useEffect, useRef, useState } from 'react'
import { useReducedMotionPref } from '@/hooks/useReducedMotion'

interface AuroraBackdropProps {
  theme: 'dark' | 'light'
}

const VERT_SHADER = `
  attribute vec2 position;
  void main() {
    gl_Position = vec4(position, 0.0, 1.0);
  }
`

const FRAG_SHADER = `
  precision mediump float;
  uniform vec2 u_resolution;
  uniform float u_time;
  uniform float u_isDark;

  vec3 hash33(vec3 p3) {
    p3 = fract(p3 * vec3(0.1031, 0.1030, 0.0973));
    p3 += dot(p3, p3.yxz + 33.33);
    return fract((p3.xxy + p3.yxx) * p3.zyx);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = fract(sin(dot(i, vec2(127.1, 311.7))) * 43758.5453123);
    float b = fract(sin(dot(i + vec2(1.0, 0.0), vec2(127.1, 311.7))) * 43758.5453123);
    float c = fract(sin(dot(i + vec2(0.0, 1.0), vec2(127.1, 311.7))) * 43758.5453123);
    float d = fract(sin(dot(i + vec2(1.0, 1.0), vec2(127.1, 311.7))) * 43758.5453123);
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / u_resolution.xy;
    float aspect = u_resolution.x / max(u_resolution.y, 1.0);
    vec2 p = (uv - 0.5) * vec2(aspect, 1.0);

    float t = u_time * 0.14;
    float n1 = noise(p * 2.1 + vec2(t, -t * 0.7));
    float n2 = noise(p * 3.0 - vec2(t * 0.55, t * 0.45) + n1 * 0.9);
    float wave = sin(p.x * 2.2 + n2 * 3.2 + t * 1.4) * 0.5 + 0.5;

    float radial = smoothstep(1.25, 0.1, length(p - vec2(0.05, 0.25)));
    float ribbon = smoothstep(0.18, 0.88, wave) * radial;

    vec3 darkBase = vec3(0.027, 0.031, 0.043);
    vec3 darkTeal = vec3(0.08, 0.56, 0.52);
    vec3 darkSky = vec3(0.11, 0.34, 0.56);
    vec3 darkCol = mix(darkBase, darkSky, ribbon * 0.32);
    darkCol = mix(darkCol, darkTeal, pow(ribbon, 1.6) * 0.36);

    vec3 lightBase = vec3(0.968, 0.968, 0.957);
    vec3 lightTeal = vec3(0.08, 0.52, 0.48);
    vec3 lightSky = vec3(0.18, 0.46, 0.72);
    vec3 lightCol = mix(lightBase, lightSky, ribbon * 0.08);
    lightCol = mix(lightCol, lightTeal, pow(ribbon, 1.4) * 0.09);

    vec3 color = mix(lightCol, darkCol, u_isDark);
    float grain = (hash33(vec3(gl_FragCoord.xy, floor(u_time * 6.0))).r - 0.5) * 0.02;
    gl_FragColor = vec4(color + grain, 1.0);
  }
`

export function AuroraBackdrop({ theme }: AuroraBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const reducedMotion = useReducedMotionPref()
  const [useCssFallback, setUseCssFallback] = useState(() => {
    if (typeof navigator !== 'undefined' && 'hardwareConcurrency' in navigator) {
      return navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 2
    }
    return false
  })
  const themeRef = useRef(theme)

  useEffect(() => {
    themeRef.current = theme
  }, [theme])

  useEffect(() => {
    if (reducedMotion || useCssFallback) return

    const canvas = canvasRef.current
    if (!canvas) return

    const gl = canvas.getContext('webgl', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'low-power',
    })
    if (!gl) {
      setUseCssFallback(true)
      return
    }

    const compileShader = (type: number, source: string) => {
      const shader = gl.createShader(type)
      if (!shader) return null
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader)
        return null
      }
      return shader
    }

    const vert = compileShader(gl.VERTEX_SHADER, VERT_SHADER)
    const frag = compileShader(gl.FRAGMENT_SHADER, FRAG_SHADER)
    if (!vert || !frag) {
      setUseCssFallback(true)
      return
    }

    const program = gl.createProgram()
    if (!program) {
      setUseCssFallback(true)
      return
    }
    gl.attachShader(program, vert)
    gl.attachShader(program, frag)
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      setUseCssFallback(true)
      return
    }

    gl.useProgram(program)

    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW,
    )

    const posLoc = gl.getAttribLocation(program, 'position')
    gl.enableVertexAttribArray(posLoc)
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0)

    const resLoc = gl.getUniformLocation(program, 'u_resolution')
    const timeLoc = gl.getUniformLocation(program, 'u_time')
    const darkLoc = gl.getUniformLocation(program, 'u_isDark')

    const resize = () => {
      // Keep shader resolution intentionally modest for silky 60fps & battery efficiency
      const scale = Math.min(window.devicePixelRatio || 1, 1) * 0.55
      const width = Math.max(240, Math.floor(canvas.clientWidth * scale))
      const height = Math.max(180, Math.floor(canvas.clientHeight * scale))
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width
        canvas.height = height
        gl.viewport(0, 0, width, height)
      }
    }

    resize()
    window.addEventListener('resize', resize, { passive: true })

    let rafId = 0
    let running = true
    const start = performance.now()

    const draw = (now: number) => {
      if (!running) return
      const elapsed = (now - start) / 1000
      gl.uniform2f(resLoc, canvas.width, canvas.height)
      gl.uniform1f(timeLoc, elapsed)
      gl.uniform1f(darkLoc, themeRef.current === 'dark' ? 1.0 : 0.0)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
      rafId = window.requestAnimationFrame(draw)
    }

    const onVisibility = () => {
      if (document.hidden) {
        running = false
        window.cancelAnimationFrame(rafId)
      } else if (!running) {
        running = true
        rafId = window.requestAnimationFrame(draw)
      }
    }

    document.addEventListener('visibilitychange', onVisibility)
    rafId = window.requestAnimationFrame(draw)

    return () => {
      running = false
      window.cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', onVisibility)
      gl.deleteBuffer(buffer)
      gl.deleteProgram(program)
      gl.deleteShader(vert)
      gl.deleteShader(frag)
    }
  }, [reducedMotion, useCssFallback])

  if (reducedMotion || useCssFallback) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              theme === 'dark'
                ? 'radial-gradient(ellipse 70% 55% at 50% 10%, rgba(45, 212, 191, 0.14), transparent 68%), radial-gradient(ellipse 55% 45% at 78% 28%, rgba(56, 189, 248, 0.09), transparent 72%)'
                : 'radial-gradient(ellipse 70% 55% at 50% 10%, rgba(15, 118, 110, 0.10), transparent 68%), radial-gradient(ellipse 55% 45% at 78% 28%, rgba(14, 165, 233, 0.07), transparent 72%)',
          }}
        />
      </div>
    )
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-95"
    />
  )
}
