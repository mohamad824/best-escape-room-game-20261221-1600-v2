// A small hand-written WebGL renderer: textured boxes, cylinders, cones,
// spheres and quads, rebuilt each frame into two batches (opaque and
// transparent). Per-vertex colour carries tint + emissive; the fragment
// shader does warm stage lighting, a flickering fire light and fog.
// No library, no network — just the canvas and painted textures.

const VERT = `
attribute vec3 aPos; attribute vec2 aUv; attribute vec4 aCol; attribute vec3 aNor;
uniform mat4 uMvp; varying vec2 vUv; varying vec4 vCol; varying vec3 vNor; varying vec3 vWorld;
void main(){ vUv=aUv; vCol=aCol; vNor=aNor; vWorld=aPos;
  gl_Position = uMvp * vec4(aPos,1.0); }`;

const FRAG = `
precision mediump float;
uniform sampler2D uTex; uniform vec3 uCam; uniform float uTime; uniform vec3 uFog; uniform float uAlpha;
varying vec2 vUv; varying vec4 vCol; varying vec3 vNor; varying vec3 vWorld;
void main(){
  vec4 tex = texture2D(uTex, vUv);
  vec3 n = normalize(vNor);
  vec3 key = normalize(vec3(0.35,0.85,0.4));
  float diff = 0.52 + 0.55*max(dot(n,key),0.0);
  // warm footlight pool near the stage centre
  vec3 toFoot = vec3(0.0,1.2,3.0)-vWorld; float dFoot = length(toFoot);
  float foot = 0.55/(1.0+0.045*dFoot*dFoot)*max(dot(n,normalize(toFoot)),0.0);
  // fire light to the north, flickering
  vec3 toFire = vec3(0.0,3.4,-9.0)-vWorld; float dFire = length(toFire);
  float flick = 0.85+0.3*sin(uTime*11.0)+0.15*sin(uTime*23.7);
  float fire = flick*1.15/(1.0+0.05*dFire*dFire)*max(dot(n,normalize(toFire)),0.0);
  vec3 lit = tex.rgb * vCol.rgb * (diff + foot*vec3(1.0,0.82,0.55) + fire*vec3(1.0,0.45,0.18));
  lit += tex.rgb * vCol.a; // emissive channel
  float dist = length(uCam - vWorld);
  float fogF = smoothstep(16.0, 34.0, dist);
  lit = mix(lit, uFog, fogF*0.75);
  gl_FragColor = vec4(lit, tex.a * uAlpha);
}`;

function mat4Perspective(fov, aspect, near, far) {
  const f = 1 / Math.tan(fov / 2), nf = 1 / (near - far);
  return [f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) * nf, -1, 0, 0, 2 * far * near * nf, 0];
}
function mat4View(cam) {
  const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw);
  const cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
  // forward = (-sinYaw*cosPitch, sinPitch, -cosYaw*cosPitch); build lookAt by hand
  const f = [-sy * cp, sp, -cy * cp];
  const r = [cy, 0, -sy];
  const u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
  const p = cam.pos;
  return [
    r[0], u[0], -f[0], 0,
    r[1], u[1], -f[1], 0,
    r[2], u[2], -f[2], 0,
    -(r[0] * p[0] + r[1] * p[1] + r[2] * p[2]),
    -(u[0] * p[0] + u[1] * p[1] + u[2] * p[2]),
    f[0] * p[0] + f[1] * p[1] + f[2] * p[2], 1,
  ];
}
function mat4Mul(a, b) {
  const o = new Array(16).fill(0);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++)
    for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k];
  return o;
}

export function hexRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

// Immediate-mode scene builder. Every primitive appends triangles tagged
// with a texture name; the renderer groups by texture at draw time.
export class Scene {
  constructor() { this.opaque = []; this.glass = []; }
  tri(list, tex, a, b, c, col, nor) {
    list.push({ tex, v: [a, b, c], col, nor });
  }
  quad(list, tex, p, uv, col, nor) {
    // p: 4 corners counter-clockwise seen from the normal side
    const u = uv || [[0, 0], [1, 0], [1, 1], [0, 1]];
    const mk = (i) => [p[i][0], p[i][1], p[i][2], u[i][0], u[i][1]];
    list.push({ tex, v: [mk(0), mk(1), mk(2)], col, nor });
    list.push({ tex, v: [mk(0), mk(2), mk(3)], col, nor });
  }
  // Axis-aligned or yaw-rotated box. opts: {tex, col, emissive, yaw, glass, uvScale}
  box(cx, cy, cz, sx, sy, sz, opts = {}) {
    const list = opts.glass ? this.glass : this.opaque;
    const tex = opts.tex || 'plaster';
    const col = [...(opts.col ? hexRgb(opts.col) : [1, 1, 1]), opts.emissive || 0];
    const yaw = opts.yaw || 0, c = Math.cos(yaw), s = Math.sin(yaw);
    const hx = sx / 2, hy = sy / 2, hz = sz / 2;
    const rot = (x, y, z) => [cx + x * c + z * s, cy + y, cz - x * s + z * c];
    const us = opts.uvScale || 1;
    const faces = [
      { n: [0, 0, 1], p: [[-hx, -hy, hz], [hx, -hy, hz], [hx, hy, hz], [-hx, hy, hz]], w: sx, h: sy },
      { n: [0, 0, -1], p: [[hx, -hy, -hz], [-hx, -hy, -hz], [-hx, hy, -hz], [hx, hy, -hz]], w: sx, h: sy },
      { n: [1, 0, 0], p: [[hx, -hy, hz], [hx, -hy, -hz], [hx, hy, -hz], [hx, hy, hz]], w: sz, h: sy },
      { n: [-1, 0, 0], p: [[-hx, -hy, -hz], [-hx, -hy, hz], [-hx, hy, hz], [-hx, hy, -hz]], w: sz, h: sy },
      { n: [0, 1, 0], p: [[-hx, hy, hz], [hx, hy, hz], [hx, hy, -hz], [-hx, hy, -hz]], w: sx, h: sz },
      { n: [0, -1, 0], p: [[-hx, -hy, -hz], [hx, -hy, -hz], [hx, -hy, hz], [-hx, -hy, hz]], w: sx, h: sz },
    ];
    for (const f of faces) {
      if (opts.skip && opts.skip.includes(f.n.join(','))) continue;
      const n = [f.n[0] * c + f.n[2] * s, f.n[1], -f.n[0] * s + f.n[2] * c];
      const uv = [[0, 0], [f.w * us, 0], [f.w * us, f.h * us], [0, f.h * us]];
      this.quad(list, tex, f.p.map((p) => rot(p[0], p[1], p[2])), uv, col, n);
    }
  }
  // Flat textured panel facing a yaw (0 = facing +z/south, PI = facing -z).
  panel(cx, cy, cz, w, h, yaw, opts = {}) {
    const list = opts.glass ? this.glass : this.opaque;
    const col = [...(opts.col ? hexRgb(opts.col) : [1, 1, 1]), opts.emissive || 0];
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const hw = w / 2, hh = h / 2;
    const pt = (x, y) => [cx + x * c, cy + y, cz - x * s];
    this.quad(list, opts.tex || 'plaster',
      [pt(-hw, -hh), pt(hw, -hh), pt(hw, hh), pt(-hw, hh)],
      [[0, 0], [1, 0], [1, 1], [0, 1]], col, [s, 0, c]);
    if (opts.double) {
      this.quad(list, opts.tex || 'plaster',
        [pt(hw, -hh), pt(-hw, -hh), pt(-hw, hh), pt(hw, hh)],
        [[0, 0], [1, 0], [1, 1], [0, 1]], col, [-s, 0, -c]);
    }
  }
  cylinder(cx, cy, cz, r, h, opts = {}) {
    const list = opts.glass ? this.glass : this.opaque;
    const tex = opts.tex || 'metal';
    const col = [...(opts.col ? hexRgb(opts.col) : [1, 1, 1]), opts.emissive || 0];
    const seg = opts.seg || 14;
    const axis = opts.axis || 'y';
    const spin = opts.spin || 0;
    const pt = (a, t) => {
      const x = Math.cos(a) * r, z = Math.sin(a) * r;
      if (axis === 'y') return [cx + x, cy + t, cz + z];
      if (axis === 'z') return [cx + x, cy + z, cz + t];
      return [cx + t, cy + z, cz + x];
    };
    const nor = (a) => {
      const x = Math.cos(a), z = Math.sin(a);
      if (axis === 'y') return [x, 0, z];
      if (axis === 'z') return [x, z, 0];
      return [0, z, x];
    };
    for (let i = 0; i < seg; i++) {
      const a0 = spin + (i / seg) * Math.PI * 2, a1 = spin + ((i + 1) / seg) * Math.PI * 2;
      const am = (a0 + a1) / 2;
      this.quad(list, tex,
        [pt(a0, -h / 2), pt(a1, -h / 2), pt(a1, h / 2), pt(a0, h / 2)],
        [[i / seg * 3, 0], [(i + 1) / seg * 3, 0], [(i + 1) / seg * 3, 1], [i / seg * 3, 1]],
        col, nor(am));
      if (opts.caps !== false) {
        const capN = axis === 'y' ? [0, 1, 0] : axis === 'z' ? [0, 0, 1] : [1, 0, 0];
        const capN2 = capN.map((v) => -v);
        const uvC = (a) => [0.5 + Math.cos(a) * 0.5, 0.5 + Math.sin(a) * 0.5];
        list.push({ tex, v: [[...pt(a0, h / 2), ...uvC(a0)], [...pt(a1, h / 2), ...uvC(a1)], [cx + (axis === 'x' ? h / 2 : 0), cy + (axis === 'y' ? h / 2 : 0), cz + (axis === 'z' ? h / 2 : 0), 0.5, 0.5]], col, nor: capN });
        list.push({ tex, v: [[...pt(a1, -h / 2), ...uvC(a1)], [...pt(a0, -h / 2), ...uvC(a0)], [cx - (axis === 'x' ? h / 2 : 0), cy - (axis === 'y' ? h / 2 : 0), cz - (axis === 'z' ? h / 2 : 0), 0.5, 0.5]], col, nor: capN2 });
      }
    }
  }
  cone(cx, cy, cz, r, h, opts = {}) {
    const list = opts.glass ? this.glass : this.opaque;
    const tex = opts.tex || 'plaster';
    const col = [...(opts.col ? hexRgb(opts.col) : [1, 1, 1]), opts.emissive || 0];
    const seg = opts.seg || 14;
    for (let i = 0; i < seg; i++) {
      const a0 = (i / seg) * Math.PI * 2, a1 = ((i + 1) / seg) * Math.PI * 2;
      const am = (a0 + a1) / 2;
      list.push({
        tex,
        v: [
          [cx + Math.cos(a0) * r, cy - h / 2, cz + Math.sin(a0) * r, i / seg * 3, 0],
          [cx + Math.cos(a1) * r, cy - h / 2, cz + Math.sin(a1) * r, (i + 1) / seg * 3, 0],
          [cx, cy + h / 2, cz, (i + 0.5) / seg * 3, 1],
        ],
        col, nor: [Math.cos(am), 0.45, Math.sin(am)],
      });
    }
  }
  sphere(cx, cy, cz, r, opts = {}) {
    const list = opts.glass ? this.glass : this.opaque;
    const tex = opts.tex || 'plaster';
    const col = [...(opts.col ? hexRgb(opts.col) : [1, 1, 1]), opts.emissive || 0];
    const seg = opts.seg || 12, rings = opts.rings || 8;
    const pt = (i, j) => {
      const th = (j / rings) * Math.PI, ph = (i / seg) * Math.PI * 2;
      const x = Math.sin(th) * Math.cos(ph), y = Math.cos(th), z = Math.sin(th) * Math.sin(ph);
      return { p: [cx + x * r, cy + y * r * (opts.squashY || 1), cz + z * r], n: [x, y, z], uv: [i / seg * 2, j / rings] };
    };
    for (let j = 0; j < rings; j++) for (let i = 0; i < seg; i++) {
      const a = pt(i, j), b = pt(i + 1, j), c2 = pt(i + 1, j + 1), d = pt(i, j + 1);
      const nm = a.n;
      list.push({ tex, v: [[...a.p, ...a.uv], [...b.p, ...b.uv], [...c2.p, ...c2.uv]], col, nor: nm });
      list.push({ tex, v: [[...a.p, ...a.uv], [...c2.p, ...c2.uv], [...d.p, ...d.uv]], col, nor: nm });
    }
  }
  // A beam / rope / ray between two points, as a thin oriented box.
  beam(a, b, thick, opts = {}) {
    const list = opts.glass ? this.glass : this.opaque;
    const tex = opts.tex || 'plain';
    const col = [...(opts.col ? hexRgb(opts.col) : [1, 1, 1]), opts.emissive || 0];
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const len = Math.hypot(...d) || 1;
    const f = d.map((v) => v / len);
    const up = Math.abs(f[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
    let r = [up[1] * f[2] - up[2] * f[1], up[2] * f[0] - up[0] * f[2], up[0] * f[1] - up[1] * f[0]];
    const rl = Math.hypot(...r); r = r.map((v) => v / rl);
    const u = [f[1] * r[2] - f[2] * r[1], f[2] * r[0] - f[0] * r[2], f[0] * r[1] - f[1] * r[0]];
    const t = thick / 2;
    const corner = (p, sr, su) => [p[0] + r[0] * t * sr + u[0] * t * su, p[1] + r[1] * t * sr + u[1] * t * su, p[2] + r[2] * t * sr + u[2] * t * su];
    const A = [corner(a, -1, -1), corner(a, 1, -1), corner(a, 1, 1), corner(a, -1, 1)];
    const B = [corner(b, -1, -1), corner(b, 1, -1), corner(b, 1, 1), corner(b, -1, 1)];
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      this.quad(list, tex, [A[i], A[j], B[j], B[i]], [[0, 0], [1, 0], [1, 1], [0, 1]], col, u);
    }
  }
}

export class Renderer {
  constructor(canvas, textures) {
    const gl = canvas.getContext('webgl', { antialias: true });
    if (!gl) throw new Error('WebGL unavailable');
    this.gl = gl;
    this.canvas = canvas;
    const compile = (type, src) => {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src); gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
      return sh;
    };
    const prog = gl.createProgram();
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    this.prog = prog;
    this.loc = {};
    for (const n of ['aPos', 'aUv', 'aCol', 'aNor']) this.loc[n] = gl.getAttribLocation(prog, n);
    for (const n of ['uMvp', 'uTex', 'uCam', 'uTime', 'uFog', 'uAlpha']) this.loc[n] = gl.getUniformLocation(prog, n);
    this.textures = {};
    for (const [name, cnv] of Object.entries(textures)) {
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cnv);
      const pot = (v) => (v & (v - 1)) === 0;
      if (pot(cnv.width) && pot(cnv.height)) {
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.generateMipmap(gl.TEXTURE_2D);
      } else {
        // WebGL1: non-power-of-two art (poster, doors, keypad) clamps, no mips
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      }
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      this.textures[name] = tex;
    }
    this.buffer = gl.createBuffer();
    gl.enable(gl.DEPTH_TEST);
  }
  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.floor(this.canvas.clientWidth * dpr);
    const h = Math.floor(this.canvas.clientHeight * dpr);
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w; this.canvas.height = h;
    }
    this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    this.aspect = this.canvas.width / this.canvas.height;
  }
  drawBatch(tris, alpha) {
    const gl = this.gl;
    const byTex = new Map();
    for (const t of tris) {
      if (!byTex.has(t.tex)) byTex.set(t.tex, []);
      byTex.get(t.tex).push(t);
    }
    gl.uniform1f(this.loc.uAlpha, alpha);
    for (const [texName, list] of byTex) {
      const data = new Float32Array(list.length * 3 * 12);
      let o = 0;
      for (const t of list) for (const v of t.v) {
        data[o++] = v[0]; data[o++] = v[1]; data[o++] = v[2];
        data[o++] = v[3]; data[o++] = v[4];
        data[o++] = t.col[0]; data[o++] = t.col[1]; data[o++] = t.col[2]; data[o++] = t.col[3];
        data[o++] = t.nor[0]; data[o++] = t.nor[1]; data[o++] = t.nor[2];
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
      const stride = 12 * 4;
      gl.enableVertexAttribArray(this.loc.aPos); gl.vertexAttribPointer(this.loc.aPos, 3, gl.FLOAT, false, stride, 0);
      gl.enableVertexAttribArray(this.loc.aUv); gl.vertexAttribPointer(this.loc.aUv, 2, gl.FLOAT, false, stride, 3 * 4);
      gl.enableVertexAttribArray(this.loc.aCol); gl.vertexAttribPointer(this.loc.aCol, 4, gl.FLOAT, false, stride, 5 * 4);
      gl.enableVertexAttribArray(this.loc.aNor); gl.vertexAttribPointer(this.loc.aNor, 3, gl.FLOAT, false, stride, 9 * 4);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.textures[texName] || this.textures.plain);
      gl.uniform1i(this.loc.uTex, 0);
      gl.drawArrays(gl.TRIANGLES, 0, list.length * 3);
    }
  }
  render(scene, cam, time, fov = 1.25) {
    const gl = this.gl;
    this.resize();
    gl.clearColor(0.05, 0.03, 0.05, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(this.prog);
    const mvp = mat4Mul(mat4Perspective(fov, this.aspect, 0.08, 80), mat4View(cam));
    gl.uniformMatrix4fv(this.loc.uMvp, false, mvp);
    gl.uniform3fv(this.loc.uCam, cam.pos);
    gl.uniform1f(this.loc.uTime, time);
    gl.uniform3f(this.loc.uFog, 0.09, 0.05, 0.07);
    gl.disable(gl.BLEND); gl.depthMask(true);
    this.drawBatch(scene.opaque, 1);
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    this.drawBatch(scene.glass, 0.55);
    gl.depthMask(true);
  }
}

// Project a world point to screen pixels; null when behind the camera.
export function project(cam, aspect, fov, p, w, h) {
  const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw);
  const cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
  const f = [-sy * cp, sp, -cy * cp];
  const r = [cy, 0, -sy];
  const u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
  const d = [p[0] - cam.pos[0], p[1] - cam.pos[1], p[2] - cam.pos[2]];
  const z = d[0] * f[0] + d[1] * f[1] + d[2] * f[2];
  if (z < 0.25) return null;
  const t = Math.tan(fov / 2);
  const x = (d[0] * r[0] + d[1] * r[1] + d[2] * r[2]) / (z * t * aspect);
  const y = (d[0] * u[0] + d[1] * u[1] + d[2] * u[2]) / (z * t);
  return { x: (x * 0.5 + 0.5) * w, y: (0.5 - y * 0.5) * h, depth: z };
}
