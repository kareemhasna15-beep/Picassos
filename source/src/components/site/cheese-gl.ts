/**
 * Draws the cheese strands with WebGL. Each strand is a flat ribbon of
 * triangles; the shader rounds it off with light and shade, smooths its edges
 * and hides whatever is underneath the pizza.
 */

/** Most points along one strand. */
export const MAX_POINTS = 90;
const MAX_STRIPS = 20;
const FLOATS = 4; // x, y, side (-1 to 1), half width

const VERTEX = `
attribute vec4 a;
uniform vec2 size;
uniform vec2 shift;
varying vec2 at;
varying float side;
varying float half_;
void main() {
  at = a.xy + shift;
  side = a.z;
  half_ = a.w;
  gl_Position = vec4(at.x / size.x * 2. - 1., 1. - at.y / size.y * 2., 0., 1.);
}`;

const FRAGMENT = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 at;
varying float side;
varying float half_;
uniform vec3 disc;   // pizza centre and radius
uniform vec4 gap;    // direction the gap points, then cos and sin of its half angle
uniform float px;    // canvas pixels per point
uniform float isShadow;
void main() {
  float e = abs(side);
  vec2 d = at - disc.xy;
  float under = clamp((disc.z - length(d)) * px + .5, 0., 1.);
  float beside = abs(d.x * gap.y - d.y * gap.x) * gap.z - dot(d, gap.xy) * gap.w;
  float seen = 1. - under * clamp(beside * px + .5, 0., 1.);
  if (isShadow > .5) {
    float k = .2 * (1. - smoothstep(.25, 1., e)) * seen;
    gl_FragColor = vec4(vec3(.165, .043, .059) * k, k);
    return;
  }
  float cover = clamp((1. - e) * half_ * px, 0., 1.) * seen;
  vec3 c = mix(vec3(.996, .835, .435), vec3(.87, .58, .15), smoothstep(.4, 1., e + side * .14));
  float shine = (side + .34) / .26;
  c = mix(c, vec3(1., .965, .81), .85 * exp(-shine * shine));
  gl_FragColor = vec4(c * cover, cover);
}`;

type Pizza = { x: number; y: number; r: number; tilt: number; half: number; shadow: number };

export function cheeseRenderer(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl", { alpha: true, antialias: false, depth: false, stencil: false });
  if (!gl || gl.isContextLost()) return null;

  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader || !program) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program!);
  if (!gl.getProgramParameter(program!, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  const verts = new Float32Array((MAX_POINTS * 2 + 2) * MAX_STRIPS * FLOATS);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, verts.byteLength, gl.DYNAMIC_DRAW);
  const a = gl.getAttribLocation(program!, "a");
  gl.enableVertexAttribArray(a);
  gl.vertexAttribPointer(a, FLOATS, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0, 0, 0, 0);

  const u = (name: string) => gl.getUniformLocation(program!, name);
  const size = u("size");
  const shift = u("shift");
  const disc = u("disc");
  const gap = u("gap");
  const px = u("px");
  const isShadow = u("isShadow");
  let used = 0;

  const put = (x: number, y: number, side: number, half: number) => {
    verts[used++] = x;
    verts[used++] = y;
    verts[used++] = side;
    verts[used++] = half;
  };

  return {
    resize(w: number, h: number, dpr: number) {
      const cw = Math.round(w * dpr);
      const ch = Math.round(h * dpr);
      if (canvas.width !== cw) canvas.width = cw;
      if (canvas.height !== ch) canvas.height = ch;
      gl.viewport(0, 0, cw, ch);
      gl.uniform2f(size, w, h);
      gl.uniform1f(px, dpr);
    },
    begin() {
      used = 0;
    },
    /** Adds one strand: n points with the strand's width at each. */
    strand(xs: Float32Array, ys: Float32Array, widths: Float32Array, n: number) {
      if (n < 2 || used + (n * 2 + 2) * FLOATS > verts.length) return;
      const joined = used > 0;
      if (joined) {
        // Two empty triangles carry the strip over to the next strand.
        for (let i = 0; i < FLOATS; i++) verts[used + i] = verts[used - FLOATS + i];
        used += FLOATS;
      }
      for (let i = 0; i < n; i++) {
        const p = Math.max(0, i - 1);
        const q = Math.min(n - 1, i + 1);
        const dx = xs[q] - xs[p];
        const dy = ys[q] - ys[p];
        const len = Math.hypot(dx, dy) || 1;
        const half = widths[i] * 0.58 + 0.5;
        const nx = (dy / len) * half;
        const ny = (dx / len) * half;
        if (joined && i === 0) put(xs[0] - nx, ys[0] + ny, -1, half);
        put(xs[i] - nx, ys[i] + ny, -1, half);
        put(xs[i] + nx, ys[i] - ny, 1, half);
      }
    },
    end(pizza: Pizza) {
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, verts.subarray(0, used));
      gl.uniform3f(disc, pizza.x, pizza.y, pizza.r);
      gl.uniform4f(gap, Math.sin(pizza.tilt), Math.cos(pizza.tilt), Math.cos(pizza.half), Math.sin(pizza.half));
      gl.uniform2f(shift, pizza.shadow * 0.6, pizza.shadow);
      gl.uniform1f(isShadow, 1);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, used / FLOATS);
      gl.uniform2f(shift, 0, 0);
      gl.uniform1f(isShadow, 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, used / FLOATS);
    },
  };
}
