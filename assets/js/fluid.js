// The page is the cup: one liquid surface that follows the edge between two sections,
// with coffee beans that float on it, leap out and splash back in. Units are CSS pixels.
import * as THREE from '../vendor/three.module.min.js';
const R = Math.random, TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const COLS = 150, DROPS = 90;

// Bean shapes and textures are baked from the detailed model in tools/render.
async function loadBean(n, light) {
  const q = light ? 'lo' : 'hi', tex = (f, srgb) => new THREE.TextureLoader().loadAsync(new URL(`../3d/bean${n}_${f}.webp`, import.meta.url).href).then(t => { if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 4; return t; });
  const [d, col, nrm, rgh] = await Promise.all([fetch(new URL(`../3d/bean${n}_${q}.json`, import.meta.url)).then(r => r.json()), tex('col', true), tex('nrm'), tex('rgh')]);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(d.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(d.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(d.u, 2)); g.setIndex(d.i);
  return { g, col, nrm, rgh };
}
function studio(renderer) {
  const s = new THREE.Scene(); s.background = new THREE.Color('#8a7a70');
  const box = (c, k, w, h, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  box('#ffffff', 9, 5, 6, -6, 6, 5); box('#ffd9b0', 5, 3, 8, 8, 1, 2); box('#ffffff', 4, 8, 3, 0, 9, 0);
  const p = new THREE.PMREMGenerator(renderer), t = p.fromScene(s, .03).texture; p.dispose(); return t;
}
const LIQUID_V = 'attribute float depth;varying float d;varying vec2 w;void main(){d=depth;w=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const LIQUID_F = `varying float d;varying vec2 w;uniform vec3 c;uniform float t,back,calm;
float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return ns(p)*.5+ns(p*2.1+3.)*.3+ns(p*4.3+9.)*.2;}
// small bubbles: rim, shade and a glint in each cell
vec2 bub(vec2 p,float dens){vec2 i=floor(p),f=fract(p)-.5;float r=h1(i+7.)*.34+.08;if(h1(i)>dens)return vec2(0.);vec2 o=(vec2(h1(i+3.),h1(i+5.))-.5)*.3;float l=length(f-o);
 return vec2(smoothstep(r,r-.06,l)*smoothstep(r-.2,r-.02,l),smoothstep(.09,.02,length(f-o+vec2(r*.38,-r*.38))));}
void main(){
  float lum=dot(c,vec3(.3,.6,.1));vec3 lite=mix(c,vec3(1.),.5),deep=c*mix(.62,.86,lum);
  if(back>.5){float g=exp(-d/34.);vec3 b=mix(deep,mix(c,vec3(1.),.22),g);b=mix(b,vec3(1.),smoothstep(3.5,.5,d)*.55*fb(vec2(w.x*.012-t*.3,1.)));gl_FragColor=vec4(b,1.);return;}
  vec3 col=c;
  // light entering at the surface, a shaded fold under it, then the plain section colour
  float roll=fb(vec2(w.x*.006+t*.10,d*.018-t*.05));
  col=mix(col,lite,exp(-d/15.)*(.45+.4*roll));
  float fold=exp(-pow((d-30.-roll*26.)/15.,2.));col=mix(col,deep,fold*.42);
  float sheen=smoothstep(.56,.80,fb(vec2(w.x*.0085-t*.13,d*.045+w.x*.002+t*.06)))*exp(-d/62.);col=mix(col,lite,sheen*.55);
  // crisp meniscus
  float gl=fb(vec2(w.x*.02+t*.5,2.));col=mix(col,vec3(1.),smoothstep(4.6,1.2,d)*smoothstep(-.4,1.,d)*(.25+.75*smoothstep(.35,.65,gl)));
  // foam bubbles clinging to the edge
  float clump=smoothstep(.45,.7,ns(vec2(w.x*.011-t*.05,4.)));vec2 q=vec2(w.x-t*5.,d);
  vec2 B1=bub(q/11.,.75*clump)*step(d,34.)*step(5.5,d),B2=bub(q/6.5+31.,.6*clump)*step(d,26.)*step(3.,d);
  col=mix(col,lite,(B1.x*.75+B2.x*.6));col=mix(col,vec3(1.),max(B1.y,B2.y)*step(.01,clump)*.0+B1.y*.8*step(h1(floor(q/11.)),.75*clump)*step(d,34.));
  gl_FragColor=vec4(col,1.);}`;

export async function createFluid(canvas, light, still) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;
  const scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(0, 1, 0, -1, -2000, 2000);
  scene.environment = studio(renderer);
  const sun = new THREE.DirectionalLight('#fff', 2); sun.position.set(-3, 6, 5); scene.add(sun);
  let W = 1, H = 1, time = 0;

  /* surface: a row of springs plus a slow swell */
  const d = new Float32Array(COLS), v = new Float32Array(COLS);
  const st = { B: 1e4, floor: null };
  const swell = (x, t) => (Math.sin(x * .006 + t * 1.1) * 8 + Math.sin(x * .013 - t * 1.7) * 4 + Math.sin(x * .0021 + t * .6) * 7) * (light ? .75 : 1);
  const col = x => clamp(Math.round(x / W * (COLS - 1)), 0, COLS - 1);
  const surface = x => st.B + swell(x, time) + d[col(x)];
  const poke = (x, f, r = 3) => { const c = col(x); for (let i = -r; i <= r; i++) if (d[c + i] !== undefined) v[c + i] += f * (1 - Math.abs(i) / (r + 1)); };

  const strip = back => {
    const g = new THREE.BufferGeometry(), pos = new Float32Array(COLS * 6), dep = new Float32Array(COLS * 2), idx = [];
    for (let i = 0; i < COLS - 1; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('depth', new THREE.Float32BufferAttribute(dep, 1)); g.setIndex(idx);
    const u = { c: { value: new THREE.Vector3() }, t: { value: 0 }, back: { value: +back } };
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: u, vertexShader: LIQUID_V, fragmentShader: LIQUID_F, side: THREE.DoubleSide }));
    m.frustumCulled = false; scene.add(m);
    return (c, z) => {
      const P = g.attributes.position.array, D = g.attributes.depth.array;
      for (let i = 0; i < COLS; i++) {
        const x = i / (COLS - 1) * W, y = back ? st.B - 9 + swell(x * 1.15 + 400, time * .8) * 1.25 + d[i] * .5 : st.B + swell(x, time) + d[i];
        P.set([x, -y, z, x, -(Math.max(H, y) + 80), z], i * 6); D[i * 2] = 0; D[i * 2 + 1] = Math.max(H, y) + 80 - y;
      }
      g.attributes.position.needsUpdate = g.attributes.depth.needsUpdate = true;
      u.c.value.set(...c); u.t.value = time; m.visible = st.B < H + 90;
    };
  };
  const drawBack = strip(true), drawFront = strip(false);

  /* beans */
  const kinds = await Promise.all([loadBean(1, light), loadBean(2, light)]);
  const N = light ? 54 : 120, SHOW = light ? 18 : 42; // the rest only join in to build the giant bean
  const roastU = { rc: { value: new THREE.Color() }, ra: { value: 0 } };
  const beans = kinds.map(k => {
    const m = new THREE.MeshPhysicalMaterial({ map: k.col, normalMap: k.nrm, roughnessMap: k.rgh, roughness: 1, clearcoat: .22, clearcoatRoughness: .3 });
    // recolour by roast while keeping every speck and wrinkle of the texture
    m.onBeforeCompile = sh => { Object.assign(sh.uniforms, roastU); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 rc;uniform float ra;').replace('#include <map_fragment>', '#include <map_fragment>\nfloat lm=dot(diffuseColor.rgb,vec3(.45,.4,.15));diffuseColor.rgb=mix(diffuseColor.rgb,rc*clamp(lm/.085,.25,1.9),ra);'); };
    const mesh = new THREE.InstancedMesh(k.g, m, Math.ceil(N / 2)); mesh.frustumCulled = false; scene.add(mesh); return mesh;
  });
  const green = new THREE.Color('#8f9a4c'), gold = new THREE.Color('#b9803a'), mid = new THREE.Color('#6d3a1a'), black = new THREE.Color('#1d0d06'), tint = new THREE.Color();
  const B = Array.from({ length: N }, (_, i) => {
    beans[i % 2].setColorAt(i >> 1, tint.setScalar(.8 + R() * .5));
    return { x: R(), y: -R() * 1500 - 60, z: R() < .45 ? -60 - R() * 40 : 20 + R() * 80, vx: 0, vy: 0, a: R() * TAU, b: R() * TAU, c: R() * TAU, wa: R() - .5, wb: R() - .5, wc: R() - .5, size: (light ? 15 : 20) + R() * (light ? 9 : 15), r: R(), wet: false, tz: 0 };
  });

  /* splash drops share the liquid's colour */
  const dropMat = new THREE.MeshPhysicalMaterial({ roughness: .15, clearcoat: 1, clearcoatRoughness: .1 });
  const drops = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 10), dropMat, DROPS); drops.frustumCulled = false; scene.add(drops);
  const D = Array.from({ length: DROPS }, () => ({ x: 0, y: 0, vx: 0, vy: 0, s: 0 })); let di = 0;
  const splash = (x, y, n, p) => { if (!still) for (let i = 0; i < n; i++) Object.assign(D[di = (di + 1) % DROPS], { x: x + (R() - .5) * 20, y, vx: (R() - .5) * p * .7, vy: -p * (.5 + R() * .7), s: 3 + R() * 6 }); };

  /* a stream poured from the pointer into the surface */
  const SG = 40, sg = new THREE.BufferGeometry(), sIdx = [];
  sg.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(SG * 6), 3));
  for (let i = 0; i < SG - 1; i++) sIdx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); sg.setIndex(sIdx);
  sg.setAttribute('e', new THREE.Float32BufferAttribute(Array.from({ length: SG * 2 }, (_, i) => i % 2 ? 1 : -1), 1));
  const streamMat = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { c: { value: new THREE.Vector3() }, t: { value: 0 } }, vertexShader: 'attribute float e;varying float k,y;void main(){k=e;y=position.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float k,y;uniform vec3 c;uniform float t;void main(){float w=sin(y*.05+t*18.)*.12,n=sqrt(max(0.,1.-k*k));vec3 l=mix(c*.55,mix(c,vec3(1.),.18),n);l+=vec3(1.)*(pow(max(0.,1.-abs(k+.42+w)*2.6),3.)*.75+pow(max(0.,1.-abs(k-.6+w)*5.),2.)*.25);gl_FragColor=vec4(l,1.);}' });
  const stream = new THREE.Mesh(sg, streamMat); stream.frustumCulled = false; scene.add(stream);
  const pour = { on: 0, x: 0, y: 0, tip: 0, tail: 0 };

  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3();
  let roast = .75, turn = 0;

  return {
    surface, poke,
    resize(w, h) {
      if (W === 1) B.forEach(b => { b.x *= w; }); W = w; H = h;
      renderer.setPixelRatio(Math.min(devicePixelRatio, light ? 2 : 1.75)); renderer.setSize(w, h, false);
      cam.right = w; cam.bottom = -h; cam.updateProjectionMatrix();
    },
    leap(n = 12, x) { let k = 0; for (const b of B) if (k < n && b.wet && (x === undefined || Math.abs(b.x - x) < W * .25)) { b.vy = -420 - R() * 280; b.vx += (R() - .5) * 180; b.wa = (R() - .5) * 7; b.wc = (R() - .5) * 7; b.wet = false; k++; } },
    // beans tossed up from a point, used when something is added to the order
    toss(x, y, n = 10) { for (let i = 0; i < n; i++) { const b = B[(R() * SHOW) | 0]; Object.assign(b, { x, y, vx: (R() - .5) * 420, vy: -360 - R() * 260, wet: false, wa: (R() - .5) * 18, wc: (R() - .5) * 18, free: .9 }); } },
    // a wave that rolls outwards from x
    wave(x) { const c = col(x); for (let k = 0; k < 9; k++) setTimeout(() => { for (const q of [c - k * 4, c + k * 4]) for (let i = -3; i <= 3; i++) if (v[q + i] !== undefined) v[q + i] -= 230 * (1 - k / 11) * (1 - Math.abs(i) / 4); }, k * 55); },
    // a small drip shaken off the pointer
    drip(x, y, vx) { if (!still) Object.assign(D[di = (di + 1) % DROPS], { x, y, vx: vx * 6 + (R() - .5) * 60, vy: -40 - R() * 80, s: 2 + R() * 3 }); },
    pourAt(x, y, s = .8) { Object.assign(pour, { on: s, x, y, tip: 0, tail: 0 }); },
    // f: boundary, colour (0..1 rgb), scroll delta, gather { x, y, r } | null, roast, pointer
    frame(dt, f) {
      if (!still) time += dt;
      const jumped = Math.abs(f.B - st.B - -f.dy) > 200; st.B = f.B; const last = f.B > 9e3;
      if (!still) {
        const kick = clamp(f.dy, -50, 50) * .5;
        for (let n = 0; n < 2; n++) {
          for (let i = 0; i < COLS; i++) {
            const l = d[Math.max(0, i - 1)], r = d[Math.min(COLS - 1, i + 1)];
            v[i] += ((l + r - 2 * d[i]) * 620 - d[i] * 34) * dt / 2; v[i] *= 1 - 1.5 * dt / 2;
          }
          for (let i = 0; i < COLS; i++) d[i] = clamp(d[i] + v[i] * dt / 2, -42, 42);
          for (let i = 1; i < COLS - 1; i++) { d[i] += ((d[i - 1] + d[i + 1]) / 2 - d[i]) * .3; v[i] += ((v[i - 1] + v[i + 1]) / 2 - v[i]) * .3; }
        }
        if (!jumped && kick) for (let i = 0; i < COLS; i++) v[i] += kick * Math.sin(i * .16 + time * 3) * .9;
        if (f.px !== null && Math.abs(f.py - surface(f.px)) < 60) poke(f.px, clamp(f.pvy * .5 + Math.abs(f.pvx) * .12, -70, 70), 5);
      }
      const c = f.color; drawBack(c, -130); drawFront(c, -20);
      dropMat.color.setRGB(...c, 'srgb'); streamMat.uniforms.c.value.set(...c); streamMat.uniforms.t.value = time;

      roast += (f.roast - roast) * Math.min(1, dt * 5);
      roast < .33 ? roastU.rc.value.lerpColors(green, gold, roast * 3) : roast < .66 ? roastU.rc.value.lerpColors(gold, mid, (roast - .33) * 3) : roastU.rc.value.lerpColors(mid, black, (roast - .66) * 3);
      roastU.ra.value += ((f.gather ? 1 : 0) - roastU.ra.value) * Math.min(1, dt * 5);
      turn += dt * (still ? 0 : .4);

      const floor = H - 18;
      for (let i = 0; i < N; i++) {
        const b = B[i]; b.y -= f.dy; b.free = Math.max(0, (b.free || 0) - dt); let big = i < SHOW ? 1 : 0;
        if (f.gather && !b.free) {
          // sit on the surface of one huge bean
          const h = 1 - 2 * (i + .5) / N, q = Math.sqrt(1 - h * h), a = i * 2.39996;
          let x = Math.cos(a) * q * .72, y = Math.sin(a) * q; const z = h, s = Math.exp(-((x + Math.sin(z * 2.8) * .07) ** 2) / .014);
          y = y > 0 ? y * .5 - s * .42 : y * .5;
          const k = turn, X = x * Math.cos(k) - z * Math.sin(k), Y = x * Math.sin(k) + z * Math.cos(k), L = f.gather.r;
          const tx = f.gather.x + X * L, ty = f.gather.y - (Y * .94 + y * .3) * L;
          b.vx += ((tx - b.x) * 42 - b.vx * 9) * dt; b.vy += ((ty - b.y) * 42 - b.vy * 9) * dt; b.tz = y * L; big = L / (light ? 104 : 150); b.wet = false;
        } else if (i >= SHOW) { b.vx *= 1 - 3 * dt; b.vy *= 1 - 3 * dt; b.tz = 0; b.wet = false;
        } else if (i % 7 === 0 && (f.B > H + 60 || last) && !b.free) {
          // a few stay at the edges of long sections
          const tx = i % 2 ? W - 10 - b.r * W * .035 : 10 + b.r * W * .035;
          b.vx += ((tx - b.x) * 6 - b.vx * 3) * dt; b.vy += (-18 - b.r * 30 - b.vy) * dt * 2; if (b.y < -60) b.y = H + 50; if (b.y > H + 70) b.y = -40; b.tz = 0; b.wet = false;
        } else {
          b.tz = 0;
          const sy = last ? floor : Math.min(surface(b.x), H + 150), depth = b.y - sy + b.size * .15;
          if (depth > 0) {
            if (!b.wet && b.vy > 260 && !last) { poke(b.x, b.vy * .1, 5); if (R() < .4) splash(b.x, sy, 2, b.vy * .5); }
            if (last) {
              b.y = sy - b.size * .15; if (b.vy > 90) { b.vy *= -.5; b.wa *= .6; b.vx *= .8; } else { b.vy = 0; b.vx *= .92; b.wa *= .85; b.wb *= .85; b.wc *= .85; }
            } else {
              if (depth > H * .6) { b.y = sy + 20; b.vy = 0; }
              b.vy += -(Math.min(depth, 60) * 34 + Math.max(0, depth - 80) * 26) * dt; b.vy *= 1 - 3.4 * dt; b.vx += clamp(surface(b.x + 14) - surface(b.x - 14), -20, 20) * 9 * dt + (R() - .5) * 16 * dt; b.vx *= 1 - 1.5 * dt;
              b.wa *= 1 - 2.4 * dt; b.wb *= 1 - 1.2 * dt; b.wc *= 1 - 2.4 * dt;
            }
            b.wet = true;
            if (!still && R() < dt * .022) { b.vy = -300 - R() * 240; b.vx = (R() - .5) * 110; b.wa = (R() - .5) * 5; b.wb = (R() - .5) * 2; b.wc = (R() - .5) * 5; b.wet = false; if (!last) { poke(b.x, -28, 5); } }
          } else { b.vy += (f.B > H ? 1500 : 950) * dt; if (depth < -30) b.wet = false; }
          if (b.x < 8) { b.x = 8; b.vx = Math.abs(b.vx) * .6; } if (b.x > W - 8) { b.x = W - 8; b.vx = -Math.abs(b.vx) * .6; }
        }
        if (!still && f.px !== null) { const dx = b.x - f.px, dy = b.y - f.py, l = Math.hypot(dx, dy); if (l < 80) { const k = (80 - l) * 18 * dt / (l + 8); b.vx += dx * k; b.vy += dy * k; b.wc += dx * k * .02; } }
        // keep words readable: beans bounce off the top of text and slide out from behind it
        if (!f.gather && f.avoid) for (const r of f.avoid) {
          const m = b.size * .6, L = r[0] - m, T = r[1] - m, X = r[2] + m, Y = r[3] + m; if (b.x < L || b.x > X || b.y < T || b.y > Y) continue;
          if (X - L > W * .72 || r[1] < 170) { b.g = Math.max(.3, (b.g ?? 1) - dt * 8); continue; }
          if (!still && !b.wet && b.vy > 0 && b.y - T < Math.max(26, b.vy * dt * 2)) { b.y = T; b.vy *= -.25; b.vx += (b.x < (L + X) / 2 && L > 30 ? -1 : 1) * (40 + R() * 50); b.wc += b.vx * .02; continue; }
          const left = X > W - 30 || (L > 30 && b.x - L < X - b.x); if (still) b.x = left ? L : X; else { b.vx += ((left ? L - 8 : X + 8) - b.x) * 24 * dt; b.vx = clamp(b.vx * (1 - 4 * dt), -420, 420); b.g = Math.max(.35, (b.g ?? 1) - dt * 6); }
        }
        b.vy = clamp(b.vy, -1100, f.B > H ? 1300 : 800);
        b.x += b.vx * dt; b.y += b.vy * dt;
        if (!still) { b.a += b.wa * dt; b.b += b.wb * dt; b.c += b.wc * dt; }
        b.g = (b.g ?? 1) + (big - (b.g ?? 1)) * Math.min(1, dt * 5);
        beans[i % 2].setMatrixAt(i >> 1, M.compose(P.set(b.x, -b.y, b.tz ? b.tz : b.z), Q.setFromEuler(E.set(b.a + .9, b.b, b.c)), S.setScalar(b.size * b.g)));
      }
      beans.forEach(b => { b.instanceMatrix.needsUpdate = true; });

      for (let i = 0; i < DROPS; i++) {
        const o = D[i]; if (o.s > 0) { o.vy += 1500 * dt; o.x += o.vx * dt; o.y += o.vy * dt - f.dy; if (o.vy > 0 && (o.y > surface(o.x) || o.y > H + 30)) { poke(o.x, 14, 1); o.s = 0; } }
        drops.setMatrixAt(i, M.compose(P.set(o.x, -o.y, 30), Q.identity(), S.setScalar(Math.max(o.s, 1e-4))));
      }
      drops.instanceMatrix.needsUpdate = true;

      const end = Math.min(last ? H + 20 : surface(pour.x), H + 60), len = Math.max(1, end - pour.y);
      pour.on = Math.max(0, pour.on - dt); if (pour.tip < 1 && (pour.on || pour.tip)) pour.tip = Math.min(1, pour.tip + dt * 1500 / len + dt); if (!pour.on && pour.tip) pour.tail += dt * 1500 / len + dt;
      stream.visible = pour.tip > 0 && pour.tail < 1;
      if (stream.visible) {
        const A = sg.attributes.position.array;
        for (let i = 0; i < SG; i++) { const k = i / (SG - 1), y = pour.y + len * (pour.tail + (pour.tip - pour.tail) * k), w = Math.sin(Math.min(1, k * 6) * Math.PI / 2) * (11 - k * 3 + Math.sin(y * .03 - time * 22) * 1.8), x = pour.x + Math.sin(y * .012 - time * 6) * 3; A.set([x - w, -y, 5, x + w, -y, 5], i * 6); }
        sg.attributes.position.needsUpdate = true;
        if (pour.tip >= 1 && !last) { poke(pour.x, 60, 3); if (R() < .5) splash(pour.x, end, 1, 380); }
      } else if (pour.tail >= 1) pour.tip = pour.tail = 0;
      renderer.render(scene, cam);
    }
  };
}
