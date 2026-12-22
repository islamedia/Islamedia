/* moteur3d.js — rendu WebGL2 de la visite : modèles par instances, lumière précalculée par sommet, ombres du soleil, brume, étalonnage.
   Mêmes formules que le moteur du film (lancer de rayons), simplifiées pour un téléphone. */
'use strict';
const M4 = {
  mul(a, b) { const o = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) o[i * 4 + j] = a[j] * b[i * 4] + a[4 + j] * b[i * 4 + 1] + a[8 + j] * b[i * 4 + 2] + a[12 + j] * b[i * 4 + 3]; return o; },
  persp(f, as, n, F) { const t = 1 / Math.tan(f / 2); return new Float32Array([t / as, 0, 0, 0, 0, t, 0, 0, 0, 0, (F + n) / (n - F), -1, 0, 0, 2 * F * n / (n - F), 0]); },
  ortho(l, r, b, t, n, f) { return new Float32Array([2 / (r - l), 0, 0, 0, 0, 2 / (t - b), 0, 0, 0, 0, -2 / (f - n), 0, -(r + l) / (r - l), -(t + b) / (t - b), -(f + n) / (f - n), 1]); },
  view(p, r, u, f) { return new Float32Array([r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -(r[0] * p[0] + r[1] * p[1] + r[2] * p[2]), -(u[0] * p[0] + u[1] * p[1] + u[2] * p[2]), f[0] * p[0] + f[1] * p[1] + f[2] * p[2], 1]); },
};
const V3 = { cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], norm: a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); }, dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2] };
const VS_IN = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec2 aT; layout(location=3) in uint aM;
layout(location=4) in vec3 i0; layout(location=5) in vec3 i1; layout(location=6) in vec3 i2; layout(location=7) in vec3 i3;
uniform mat4 uVP; uniform vec3 uC, uH;
`;
const VS = VS_IN + `layout(location=8) in vec3 iL; layout(location=9) in vec3 iC; layout(location=10) in float iB;
uniform float uU; uniform vec3 uFill; uniform sampler2D uLight, uMat;
out vec3 vP, vN, vE, vQ, vC; out vec2 vT; flat out int vM;
void main(){ vec3 p = uC + aP * uH; vec3 P = i0 * p.x + i1 * p.y + i2 * p.z + i3; vP = P;
  vN = cross(i1, i2) * aN.x + cross(i2, i0) * aN.y + cross(i0, i1) * aN.z; vM = int(aM); vT = aT * uU; vC = iC;
  int b = int(iB) + gl_VertexID; vec3 e = texelFetch(uLight, ivec2(b & 2047, b >> 11), 0).rgb; vE = e * e * iL + uFill;
  vQ = texelFetch(uMat, ivec2(4, vM), 0).y > 1.5 ? p : P; gl_Position = uVP * vec4(P, 1.); }`;
const VS_SH = VS_IN + `void main(){ vec3 p = uC + aP * uH; gl_Position = uVP * vec4(i0 * p.x + i1 * p.y + i2 * p.z + i3, 1.); }`;
const FS_SH = `#version 300 es
precision mediump float; void main(){}`;
const COMMON = `
uniform vec3 uEye, uSunD, uSunR, uFogT; uniform vec4 uFog; /* densité, décroissance, y0, max */
uniform sampler2D uLow; uniform vec4 uG0, uG1, uShad, uHigh; /* expo, contraste, saturation, vignette | rappel, … */
uniform vec2 uRes;
vec2 dirUV(vec3 d){ return vec2(fract(atan(d.x, -d.z) / 6.2831853), acos(clamp(d.y, -1., 1.)) / 3.14159265); }
vec3 low(vec3 d){ return textureLod(uLow, dirUV(d), 0.).rgb; }
float h2(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
vec3 grade(vec3 c){ vec2 v = gl_FragCoord.xy / uRes * 2. - 1.; c *= uG0.x * (1. - uG0.w * clamp(v.x * v.x * .55 + v.y * v.y * .75 - .15, 0., 2.)); c = max(c, 0.); c = c * (1. + c * .10) / (1. + c * .86);
  float l = dot(c, vec3(.25, .6, .15)), s1 = 1. / (1. + l * 14.); s1 = s1 * s1 * uShad.w; float s2 = clamp(l * 1.15, 0., 1.); s2 = s2 * s2 * uHigh.w;
  vec3 z = l + (c - l) * uG0.z; z += (uShad.rgb * (.10 + l * 1.2) - z) * s1; z += (z * uHigh.rgb - z) * s2; z = sqrt(clamp(z, 0., 1.)); z += (uG0.y - 1.) * (z - .52) * 4. * z * (1. - z) * .9; z = clamp(z, 0., 1.); z *= z;
  z = mix(12.92 * z, 1.055 * pow(max(z, .0031308), vec3(1. / 2.4)) - .055, step(.0031308, z)); return z + (h2(gl_FragCoord.xy) - .5) / 255.; }
vec3 fog(vec3 c, vec3 D, float t, float y){ float k = uFog.y, y0 = y - t * D.y - uFog.z, dk = D.y * k; float od = abs(dk) > 1e-5 ? uFog.x * exp(-clamp(y0 * k, -6., 30.)) * (1. - exp(-clamp(t * dk, -20., 20.))) / dk : uFog.x * t * exp(-clamp(y0 * k, -6., 30.));
  float f = (1. - exp(-clamp(od, 0., 30.))) * uFog.w; vec3 h = normalize(vec3(D.x, .045 * length(D.xz), D.z)); return mix(c, low(h) * uFogT, f); }
`;
const FS = rev => `#version 300 es
precision highp float; precision highp int; precision highp sampler2D; precision mediump sampler2DArray; precision highp sampler2DShadow;
in vec3 vP, vN, vE, vQ, vC; in vec2 vT; flat in int vM; out vec4 o;
uniform sampler2D uMat; uniform sampler2DArray uTA, uTB; uniform sampler2DShadow uSh; uniform mat4 uShM; uniform float uShOn, uShT, uEm, uAmb; ${rev ? 'uniform vec4 uRv;' : ''}
${COMMON}
float shadow(vec3 P, vec3 N, float nl){ if (uShOn < .5) return 1.; vec4 q = uShM * vec4(P + N * (.06 + uShT * 1.4 * (1. - nl)), 1.); vec3 s = q.xyz * .5 + .5; if (any(lessThan(s.xy, vec2(.002))) || any(greaterThan(s.xy, vec2(.998)))) return 1.;
  float t = 1. / float(textureSize(uSh, 0).x), a = h2(gl_FragCoord.xy) * 6.2831853; vec2 r = vec2(cos(a), sin(a)) * t * 1.15; float z = s.z - .00006;
  return (texture(uSh, vec3(s.xy + r, z)) + texture(uSh, vec3(s.xy - r, z)) + texture(uSh, vec3(s.xy + vec2(-r.y, r.x), z)) + texture(uSh, vec3(s.xy + vec2(r.y, -r.x), z)) + texture(uSh, vec3(s.xy, z))) * .2; }
void main(){
  ${rev ? `float ns = (textureLod(uTA, vec3(vP.xz * .021 + vP.y * .017, 2.), 2.).r - .5) * 14.; float rd = (length(vP.xz - uRv.xy) + ns - uRv.z) * uRv.w; if (rd > 0.) discard;` : ''}
  vec4 m0 = texelFetch(uMat, ivec2(0, vM), 0), m1 = texelFetch(uMat, ivec2(1, vM), 0), m2 = texelFetch(uMat, ivec2(2, vM), 0), m3 = texelFetch(uMat, ivec2(3, vM), 0), m4 = texelFetch(uMat, ivec2(4, vM), 0); int fl = int(m4.z);
  vec3 dvx = dFdx(vP), dvy = dFdy(vP), W = vP - uEye; float t = length(W); vec3 D = W / t, G = normalize(cross(dvx, dvy)), N = normalize(vN); if (dot(G, D) > 0.) G = -G; if (dot(N, G) < 0.) N = -N;
  vec3 col = m0.rgb;
  if (m4.x >= 0.) { vec2 uv, dx, dy; vec3 Tu, Tv, qx = dFdx(vQ), qy = dFdy(vQ);
    if (m4.y < .5) { uv = vT; dx = dFdx(vT); dy = dFdy(vT); Tu = normalize(cross(vec3(0., 1., .001), N)); Tv = cross(N, Tu); }
    else { vec3 g = abs(m4.y > 1.5 ? normalize(cross(qx, qy)) : G); if (g.y > g.x * 1.02 && g.y > g.z * 1.02) { uv = vQ.xz; dx = qx.xz; dy = qy.xz; Tu = vec3(1., 0., 0.); Tv = vec3(0., 0., 1.); } else if (g.x > g.z) { uv = vec2(vQ.z, -vQ.y); dx = vec2(qx.z, -qx.y); dy = vec2(qy.z, -qy.y); Tu = vec3(0., 0., 1.); Tv = vec3(0., -1., 0.); } else { uv = vec2(vQ.x, -vQ.y); dx = vec2(qx.x, -qx.y); dy = vec2(qy.x, -qy.y); Tu = vec3(1., 0., 0.); Tv = vec3(0., -1., 0.); } }
    uv *= m3.x; dx *= m3.x; dy *= m3.x; vec2 tx = textureGrad(uTA, vec3(uv, m4.x), dx, dy).rg; float var = 1. + m3.y * (tx.r * 2. - 1.); if (m3.z > 0.) var *= 1. + m3.z * (textureGrad(uTA, vec3(uv * .0713 + vec2(.37, .11), m4.x), dx * .0713, dy * .0713).r * 2. - 1.);
    col = mix(col, m1.rgb, tx.g) * var;
    if (m3.w > 0.) { float lod = .5 * log2(max(dot(dx, dx), dot(dy, dy)) * 262144. + 1e-9), k = m3.w * clamp((4. - lod) * .33, 0., 1.); if (k > .01) { vec2 b = (textureGrad(uTB, vec3(uv, m4.x), dx, dy).rg * 255. - 128.) / 127. * k; N = normalize(N - Tu * b.x - Tv * b.y); } } }
  col *= vC; float nl = dot(N, uSunD); bool leaf = (fl & 2) != 0; float s = (nl > 0. || leaf) && dot(uSunR, vec3(1.)) > .01 ? shadow(vP, dot(G, uSunD) > 0. ? G : -G, abs(dot(G, uSunD))) : 0.;
  if (!leaf && dot(G, uSunD) <= 0.) s = 0.;
  vec3 al = col * (1. - m2.w), sun = uSunR * s, c = al * vE + al * sun * max(nl, 0.);
  if (leaf) c += col * sun * ((fl & 32) != 0 ? vec3(.98, .92, .80) : vec3(1.05, 1.15, .55)) * m4.w * (abs(nl) * .55 + .15);
  if (m1.w > 0.) { float nv = clamp(-dot(N, D), 0., 1.), f5 = pow(1. - nv, 5.), F = m1.w + (1. - m1.w) * f5 * (1. - m0.w * .8); vec3 sc = col * m2.w + (1. - m2.w) * F;
    if (nl > 0.) { vec3 h = normalize(uSunD - D); float a = max(m0.w, .12); a *= a; float nh = clamp(dot(N, h), 0., 1.), d = nh * nh * (a * a - 1.) + 1., lh = clamp(dot(uSunD, h), .25, 1.); c += sc * sun * nl * min(a * a / (d * d * 4. * lh * lh * (a * 2. + .5) * 3.14159) * .8, 12.); }
    vec3 R = reflect(D, N); if (R.y < 0.) R.y *= .25; c += sc * low(normalize(R)) * (.25 + .75 * clamp(dot(vE, vec3(.33)) / uAmb, 0., 1.)) * ((fl & 5) != 0 ? 1. : 1. - m0.w); }
  c += m2.rgb * uEm;
  ${rev ? 'c += vec3(3.4, 2.1, .7) * exp(clamp(rd, -8., 0.) * 1.1);' : ''}
  o = vec4(grade(fog(c, D, t, vP.y)), 1.); }`;
const VS_SKY = `#version 300 es
out vec2 q; void main(){ q = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2) * 2. - 1.; gl_Position = vec4(q, .99999, 1.); }`;
const FS_SKY = `#version 300 es
precision highp float; precision highp sampler2D; in vec2 q; out vec4 o; uniform vec3 uR, uU2, uF; uniform vec2 uTan; uniform sampler2D uSky, uSky2; uniform float uMix;
${COMMON}
void main(){ vec3 d = normalize(uF + uR * q.x * uTan.x + uU2 * q.y * uTan.y); vec2 uv = dirUV(vec3(d.x, max(d.y, -.02), d.z)); vec3 a = textureLod(uSky, uv, 0.).rgb, b = textureLod(uSky2, uv, 0.).rgb; o = vec4(grade(mix(a * a, b * b, uMix) * 4.), 1.); }`;
const VS_LINE = `#version 300 es
precision highp float; layout(location=0) in vec3 a; layout(location=1) in vec3 b; layout(location=2) in vec2 e; uniform mat4 uVP; uniform vec2 uRes; uniform float uW; out float vS;
void main(){ vec4 A = uVP * vec4(a, 1.), B = uVP * vec4(b, 1.); if (A.w < .1) A = mix(A, B, (.1 - A.w) / (B.w - A.w + 1e-6)); if (B.w < .1) B = mix(B, A, (.1 - B.w) / (A.w - B.w + 1e-6)); vec2 d = normalize((B.xy / B.w - A.xy / A.w) * uRes + 1e-6), n = vec2(-d.y, d.x); vec4 P = e.x < .5 ? A : B; vS = e.y; P.xy += (n * e.y + d * (e.x * 2. - 1.) * .5) * uW / uRes * 2. * P.w; P.z -= .0004 * P.w; gl_Position = P; }`;
const FS_LINE = `#version 300 es
precision mediump float; in float vS; uniform vec4 uCol; out vec4 o; void main(){ float k = 1. - abs(vS); o = vec4(uCol.rgb, uCol.a * (smoothstep(0., .35, k) * .35 + smoothstep(.55, .75, k) * .65)); }`;

class Moteur {
  constructor(cv, tactile) {
    const gl = this.gl = cv.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' }); if (!gl) throw new Error('webgl2'); this.cv = cv;
    this.P = { main: this.prog(VS, FS(false)), rev: this.prog(VS, FS(true)), sh: this.prog(VS_SH, FS_SH), sky: this.prog(VS_SKY, FS_SKY), line: this.prog(VS_LINE, FS_LINE) };
    this.protos = {}; this.eres = {}; this.skies = {}; this.void = gl.createVertexArray(); this.aniso = gl.getExtension('EXT_texture_filter_anisotropic'); this.shSize = Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE), tactile ? 3072 : 4096); this.cartes = [null, null];
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.disable(gl.CULL_FACE);
  }
  prog(v, f) {
    const gl = this.gl, p = gl.createProgram(), S = [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].map(([t, s]) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(p, o); return o; }); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('programme : ' + S.map(s => gl.getShaderInfoLog(s)).join('\n') + gl.getProgramInfoLog(p));
    const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); } return { p, u };
  }
  static lire(buf) { const n = new DataView(buf).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))); return [head, buf, 4 + n]; }
  geo(name, q, buf, o0) {                               // un modèle : sommets + indices sur la carte graphique
    const gl = this.gl, vb = gl.createBuffer(), ib = gl.createBuffer(); gl.bindVertexArray(null); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Uint8Array(buf, o0 + q.v, q.nv * 16), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint8Array(buf, o0 + q.i, q.ni * q.w), gl.STATIC_DRAW); this.protos[name] = { ...q, vb, ib, it: q.w === 4 ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT };
  }
  vao(p, ibuf) {
    const gl = this.gl, a = gl.createVertexArray(); gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, p.vb); [0, 1, 2, 3].forEach(i => gl.enableVertexAttribArray(i)); gl.vertexAttribPointer(0, 3, gl.SHORT, true, 16, 0); gl.vertexAttribPointer(1, 3, gl.BYTE, true, 16, 8); gl.vertexAttribIPointer(3, 1, gl.UNSIGNED_BYTE, 16, 11); gl.vertexAttribPointer(2, 2, gl.SHORT, true, 16, 12);
    gl.bindBuffer(gl.ARRAY_BUFFER, ibuf); [[4, 3, 0], [5, 3, 12], [6, 3, 24], [7, 3, 36], [8, 3, 48], [9, 3, 60], [10, 1, 72]].forEach(([l, n, o]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, 76, o); gl.vertexAttribDivisor(l, 1); }); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, p.ib); gl.bindVertexArray(null); return a;
  }
  tex2(w, h, ifmt, fmt, type, data, filt, wrap) { const gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, ifmt, w, h, 0, fmt, type, data); for (const k of ['MIN', 'MAG']) gl.texParameteri(gl.TEXTURE_2D, gl[`TEXTURE_${k}_FILTER`], filt); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap || gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; }
  commun(buf) {
    const gl = this.gl, [H, b, o] = Moteur.lire(buf); this.lod = H.lod; for (const [n, q] of Object.entries(H.protos)) this.geo(n, q, b, o);
    // matières : 5 texels par matière (base+rugosité | couleur 2+reflet | émission+métal | échelle, force, macro, relief | texture, projection, drapeaux, translucidité)
    const n = H.mats.length, d = new Float32Array(5 * n * 4); H.mats.forEach((m, i) => d.set(m, i * 20)); this.mat = this.tex2(5, n, gl.RGBA32F, gl.RGBA, gl.FLOAT, d, gl.NEAREST); this.matnames = H.matnames;
  }
  modeles(buf) { const [H, b, o] = Moteur.lire(buf); for (const [n, q] of Object.entries(H.protos)) if (!this.protos[n]) this.geo(n, q, b, o); }   // modèles partagés par plusieurs époques, chargés à part
  textures(img, key) {                                  // bande verticale de tuiles 512 × 512 → tableau de textures
    const gl = this.gl, N = 512, n = Math.round(img.height / N), t = gl.createTexture(), c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d', { willReadFrequently: true }); gl.bindTexture(gl.TEXTURE_2D_ARRAY, t); gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 10, gl.RGBA8, N, N, n); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    for (let i = 0; i < n; i++) { g.drawImage(img, 0, i * N, N, N, 0, 0, N, N); gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, N, N, 1, gl.RGBA, gl.UNSIGNED_BYTE, g.getImageData(0, 0, N, N)); } gl.generateMipmap(gl.TEXTURE_2D_ARRAY); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR); if (this.aniso && key === 'ta') gl.texParameterf(gl.TEXTURE_2D_ARRAY, this.aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4); this[key] = t;
  }
  ciel(name, img) { const gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, img); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); this.skies[name] = t; }
  ere(id, buf, box) {
    const gl = this.gl, [H, b, o] = Moteur.lire(buf), E = { id, env: H.env, grade: H.grade, sky: H.sky, draws: [], tris: 0 }; for (const [n, q] of Object.entries(H.protos)) if (!this.protos[n]) this.geo(n, q, b, o);
    { const h = Math.ceil(H.nl / 2048), d = new Uint8Array(2048 * h * 4), s = new Uint8Array(b, o + H.light, H.nl * 3); for (let i = 0, j = 0, k = 0; i < H.nl; i++, j += 3, k += 4) { d[k] = s[j]; d[k + 1] = s[j + 1]; d[k + 2] = s[j + 2]; d[k + 3] = 255; } E.light = this.tex2(2048, h, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, d, gl.NEAREST); }
    { const lo = new Float32Array(64 * 32 * 4); for (let i = 0; i < 2048; i++) { lo[4 * i] = H.low[3 * i]; lo[4 * i + 1] = H.low[3 * i + 1]; lo[4 * i + 2] = H.low[3 * i + 2]; lo[4 * i + 3] = 1; } E.low = this.tex2(64, 32, gl.RGBA16F, gl.RGBA, gl.FLOAT, lo, gl.LINEAR, gl.REPEAT); let s = 0; for (let i = 0; i < 640; i++) s += H.low[3 * i + 1]; E.amb = Math.max(.02, s / 640); }
    for (const d of H.draws) { const p = this.protos[d.p], inst = new Float32Array(b.slice(o + d.i, o + d.i + d.n * 76)), ib = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, ib); gl.bufferData(gl.ARRAY_BUFFER, inst, this.lod[d.p] ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW); const r = { p, n: d.n, inst, ib, vao: this.vao(p, ib), cat: d.c, name: d.p };
      // sphère englobante du lot, pour ne pas dessiner ce qui est derrière la caméra
      let lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < d.n; i++) { const k = i * 19, s = Math.max(Math.hypot(inst[k], inst[k + 1], inst[k + 2]), Math.hypot(inst[k + 3], inst[k + 4], inst[k + 5])) * p.r; for (let c = 0; c < 3; c++) { lo[c] = Math.min(lo[c], inst[k + 9 + c] - s); hi[c] = Math.max(hi[c], inst[k + 9 + c] + s); } } r.c = lo.map((x, c) => (x + hi[c]) / 2); r.r = Math.hypot(...lo.map((x, c) => hi[c] - x)) / 2;
      if (this.lod[d.p]) { const q = this.protos[this.lod[d.p]], i2 = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, i2); gl.bufferData(gl.ARRAY_BUFFER, inst.byteLength, gl.DYNAMIC_DRAW); const far = { p: q, n: 0, ib: i2, vao: this.vao(q, i2), cat: d.c, name: d.p + '_lo', c: r.c, r: r.r }; r.far = far; r.lb = d.lb; E.draws.push(far); } E.draws.push(r); E.tris += p.ni / 3 * d.n; }
    E.lum = { ...H.lum, d: new Uint8Array(b, o + H.lum.d, H.lum.w * H.lum.h).slice() }; E.box = box; this.eres[id] = E; return E;
  }
  active(E, slot) { E.slot = slot; this.ombres(E, slot); }
  ombres(E, slot) {                                    // carte d'ombre du soleil : deux cartes réutilisées (l'époque affichée et la suivante), calculées à l'arrivée
    const gl = this.gl, S = this.shSize, e = E.env, L = V3.norm(e.sundir), up = Math.abs(L[1]) > .95 ? [1, 0, 0] : [0, 1, 0], r = V3.norm(V3.cross(up, L)), u = V3.cross(L, r), [x0, x1, y1, z0, z1] = E.box, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const x of [x0, x1]) for (const y of [-2, y1]) for (const z of [z0, z1]) [r, u, L].forEach((a, i) => { const d = V3.dot(a, [x, y, z]); lo[i] = Math.min(lo[i], d); hi[i] = Math.max(hi[i], d); });
    const V = M4.view([0, 0, 0], r, u, L.map(a => -a)); E.shM = M4.mul(M4.ortho(lo[0], hi[0], lo[1], hi[1], -hi[2] - 60, -lo[2] + 5), V); E.shT = Math.max(hi[0] - lo[0], hi[1] - lo[1]) / S;
    let t = this.cartes[slot]; if (!t) { t = this.cartes[slot] = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, S, S, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); for (const k of ['MIN', 'MAG']) gl.texParameteri(gl.TEXTURE_2D, gl[`TEXTURE_${k}_FILTER`], gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); }
    const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.viewport(0, 0, S, S); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(2.2, 3); const P = this.P.sh; gl.useProgram(P.p); gl.uniformMatrix4fv(P.u.uVP, false, E.shM);
    for (const d of E.draws) if (d.n && d.cat !== 'terrain' && d.cat !== 'dedans' && d.cat !== 'eau') this.un(P, d); gl.disable(gl.POLYGON_OFFSET_FILL); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(f); E.sh = t;
  }
  clarte(E, p, toit) {                                 // l'œil s'habitue : sous les toits, l'image s'éclaircit
    const g = E.lum, x = (p[0] - g.o[0]) / g.s - .5, z = (p[2] - g.o[1]) / g.s - .5; if (x < 0 || z < 0 || x >= g.w - 1 || z >= g.h - 1) return 1; const i = x | 0, j = z | 0, a = x - i, b = z - j, q = (m, n) => g.d[n * g.w + m] / 255 * 8 - 7, l = (q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b, k = Math.max(1, Math.min(4.6, Math.pow(.62 / Math.exp(l), .62))), w = Math.max(0, Math.min(1, (toit + 1.5 - p[1]) / 3)); return 1 + (k - 1) * w;
  }
  un(P, d) { const gl = this.gl, p = d.p; gl.uniform3fv(P.u.uC, p.c); gl.uniform3fv(P.u.uH, p.h); if (P.u.uU) gl.uniform1f(P.u.uU, p.us); if (P.u.uEm) gl.uniform1f(P.u.uEm, d.cat === 'lustre' ? .6 : d.cat === 'dedans' ? 1 : 0); gl.bindVertexArray(d.vao); gl.drawElementsInstanced(gl.TRIANGLES, p.ni, p.it, 0, d.n); }
  tri(E, eye) {                                        // palmiers : modèle détaillé près de la caméra, simplifié au loin
    if (E.le && Math.hypot(E.le[0] - eye[0], E.le[1] - eye[1], E.le[2] - eye[2]) < 6) return; E.le = eye.slice(); const gl = this.gl;
    for (const d of E.draws) if (d.far) { const N = d.inst.length / 19, a = new Float32Array(d.inst.length), b = new Float32Array(d.inst.length); let na = 0, nb = 0; for (let i = 0; i < N; i++) { const s = d.inst.subarray(i * 19, i * 19 + 19), q = Math.hypot(s[9] - eye[0], s[10] + 5 - eye[1], s[11] - eye[2]); if (q < 85) a.set(s, 19 * na++); else { b.set(s, 19 * nb); b[19 * nb++ + 18] = d.lb; } }
      gl.bindBuffer(gl.ARRAY_BUFFER, d.ib); gl.bufferSubData(gl.ARRAY_BUFFER, 0, a, 0, na * 19); d.n = na; gl.bindBuffer(gl.ARRAY_BUFFER, d.far.ib); gl.bufferSubData(gl.ARRAY_BUFFER, 0, b, 0, nb * 19); d.far.n = nb; }
  }
  bind(P, E, cam) {
    const gl = this.gl, u = P.u, e = E.env, g = E.grade, t = (i, k, n, tx) => { if (u[n] === undefined) return; gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(k, tx); gl.uniform1i(u[n], i); };
    t(0, gl.TEXTURE_2D, 'uLight', E.light); t(1, gl.TEXTURE_2D, 'uMat', this.mat); t(2, gl.TEXTURE_2D_ARRAY, 'uTA', this.ta); t(3, gl.TEXTURE_2D_ARRAY, 'uTB', this.tb); t(4, gl.TEXTURE_2D, 'uSh', E.sh); t(5, gl.TEXTURE_2D, 'uLow', E.low); gl.activeTexture(gl.TEXTURE0);
    gl.uniform3fv(u.uEye, cam.p); if (u.uSunD) { gl.uniform3fv(u.uSunD, V3.norm(e.sundir)); gl.uniform3fv(u.uSunR, e.sunrad); gl.uniform1f(u.uAmb, E.amb); const f = Math.min(1, ((cam.k || 1) - 1) / 3) * E.amb; gl.uniform3f(u.uFill, f * .062, f * .052, f * .038); } gl.uniform3fv(u.uFogT, e.fogtint); gl.uniform4f(u.uFog, e.fogden, e.fogh, e.fogy0, e.fogmax);
    const di = Math.min(1, ((cam.k || 1) - 1) / 2); gl.uniform4f(u.uG0, g.expo * 1.04 * (cam.k || 1), 1 + (g.contrast - 1) * .82, g.sat * (1 - .2 * di), g.vig * .7); gl.uniform4f(u.uShad, ...g.shad, g.shadamt); gl.uniform4f(u.uHigh, ...g.high, g.highamt); gl.uniform2f(u.uRes, this.cv.width, this.cv.height);
    if (u.uShM) { gl.uniformMatrix4fv(u.uShM, false, E.shM); gl.uniform1f(u.uShOn, 1); gl.uniform1f(u.uShT, E.shT); }
  }
  /* cam : {p, r, u, f, fov} ; A : époque ; B : époque suivante et rayon du front (ou null) ; lignes : [{pts, col, w}] */
  dessine(cam, A, B, R, C0, lignes) {
    const gl = this.gl, W = this.cv.width, H = this.cv.height, as = W / H, VP = M4.mul(M4.persp(cam.fov, as, .35, 9000), M4.view(cam.p, cam.r, cam.u, cam.f)); this.VP = VP; gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.clear(gl.DEPTH_BUFFER_BIT);
    const ty = Math.tan(cam.fov / 2), tx = ty * as, side = Math.atan(Math.hypot(tx, ty));
    const lot = (P, E, extra) => { gl.useProgram(P.p); this.bind(P, E, cam); gl.uniformMatrix4fv(P.u.uVP, false, VP); extra && extra(P.u); this.tri(E, cam.p); const ici = this.ici ? this.ici(cam.p) : false; for (const d of E.draws) { if (!d.n || (d.cat === 'dedans' && !ici)) continue; const v = [d.c[0] - cam.p[0], d.c[1] - cam.p[1], d.c[2] - cam.p[2]], l = Math.hypot(...v); if (l > d.r * 1.02) { const a = Math.acos(Math.max(-1, Math.min(1, V3.dot(v, cam.f) / l))); if (a - Math.asin(d.r / l) > side) continue; } this.un(P, d); } };
    if (!B) lot(this.P.main, A); else { lot(this.P.rev, B, u => gl.uniform4f(u.uRv, C0[0], C0[1], R, 1)); lot(this.P.rev, A, u => gl.uniform4f(u.uRv, C0[0], C0[1], R, -1)); }
    // ciel
    const S = this.P.sky; gl.useProgram(S.p); const k = B ? Math.min(1, Math.max(0, (R - 40) / 500)) : 0, E = B && k > .5 ? B : A; this.bind(S, E, cam); gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, this.skies[A.sky]); gl.uniform1i(S.u.uSky, 6); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, this.skies[(B || A).sky]); gl.uniform1i(S.u.uSky2, 7); gl.activeTexture(gl.TEXTURE0); gl.uniform1f(S.u.uMix, k); gl.uniform3fv(S.u.uR, cam.r); gl.uniform3fv(S.u.uU2, cam.u); gl.uniform3fv(S.u.uF, cam.f); gl.uniform2f(S.u.uTan, tx, ty); gl.bindVertexArray(this.void); gl.drawArrays(gl.TRIANGLES, 0, 3);
    for (const l of lignes || []) this.ligne(l, VP);
  }
  ligne(l, VP) {
    const gl = this.gl, P = this.P.line; if (!l.vao) { const d = []; for (let i = 0; i + 1 < l.pts.length; i++) { const a = l.pts[i], b = l.pts[i + 1]; for (const [x, y] of [[0, -1], [1, -1], [1, 1], [0, -1], [1, 1], [0, 1]]) d.push(...a, ...b, x, y); } l.vao = gl.createVertexArray(); gl.bindVertexArray(l.vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW); [[0, 3, 0], [1, 3, 12], [2, 2, 24]].forEach(([k, n, o]) => { gl.enableVertexAttribArray(k); gl.vertexAttribPointer(k, n, gl.FLOAT, false, 32, o); }); l.n = d.length / 8; }
    gl.useProgram(P.p); gl.uniformMatrix4fv(P.u.uVP, false, VP); gl.uniform2f(P.u.uRes, this.cv.width, this.cv.height); gl.uniform1f(P.u.uW, l.w * this.cv.width / this.cv.clientWidth); gl.uniform4f(P.u.uCol, ...l.col); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); if (l.dessus) gl.disable(gl.DEPTH_TEST); gl.depthMask(false); gl.bindVertexArray(l.vao); gl.drawArrays(gl.TRIANGLES, 0, l.n); gl.depthMask(true); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
  }
  projeter(p) { const m = this.VP, w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]; if (w <= 0) return null; return [(m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]) / w * .5 + .5, .5 - (m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]) / w * .5]; }
}
