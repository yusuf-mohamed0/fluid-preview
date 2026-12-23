// The Fluid cup: ceramic, liquid, steam and droplets. Everything is procedural, no model files.
import * as THREE from '../vendor/three.module.min.js';

const LOGO = ['M31 209V31H157M31 122H137', 'M237 31V209H343', 'M415 31V131a75 75 0 0 0 150 0V31', 'M641 31V209', 'M719 31H741a89 89 0 0 1 0 178H719Z'];
const V = (x, y) => new THREE.Vector2(x, y);
const NOISE = `
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*noise(p);p=p*2.03+7.1;a*=.5;}return s;}`;

function cupTexture(outer) {
  const c = document.createElement('canvas'); c.width = 4096; c.height = 1160;
  const g = c.getContext('2d');
  g.fillStyle = '#f4eadb'; g.fillRect(0, 0, c.width, c.height);
  // dipped base with a poured, uneven edge
  g.fillStyle = '#a8592f'; g.beginPath(); g.moveTo(0, c.height);
  for (let x = 0; x <= c.width; x += 8) {
    const a = x / c.width * Math.PI * 2;
    g.lineTo(x, c.height * .8 + Math.sin(a * 3) * 26 + Math.sin(a * 7 + 1) * 14);
  }
  g.lineTo(c.width, c.height); g.fill();
  const s = 900 / 860;
  g.translate(c.width / 2 - 450, c.height * .4 - 120 * s); g.scale(s, s);
  g.strokeStyle = '#2b140b'; g.lineWidth = 54; g.lineCap = g.lineJoin = 'round';
  LOGO.forEach(d => g.stroke(new Path2D(d)));
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

function studio(renderer) {
  const s = new THREE.Scene(); s.background = new THREE.Color('#2a1c14');
  const box = (color, power, w, h, x, y, z) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
  };
  box('#fff1dd', 9, 5, 7, -7, 4, 5); box('#ffcf9f', 4, 3, 8, 8, 1, 1); box('#ffffff', 5, 8, 3, 0, 9, 0); box('#d07a45', 2, 10, 3, 0, -7, 3);
  const p = new THREE.PMREMGenerator(renderer), rt = p.fromScene(s, .03); p.dispose();
  return rt.texture;
}

export function createCup(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.08;
  const scene = new THREE.Scene(); scene.environment = studio(renderer); scene.environmentIntensity = .75;
  const camera = new THREE.PerspectiveCamera(28, 1, .1, 60); camera.position.z = 10;
  const key = new THREE.DirectionalLight('#fff0dc', 1.5); key.position.set(-4, 6, 6); scene.add(key);
  const rim = new THREE.DirectionalLight('#ffae72', .9); rim.position.set(6, 1, -3); scene.add(rim);

  const root = new THREE.Group(), spin = new THREE.Group(); root.add(spin); scene.add(root);

  // ceramic
  const wall = new THREE.SplineCurve([V(.5, -.78), V(.6, -.66), V(.8, -.32), V(.93, .1), V(.985, .5), V(1, .78)]);
  const outer = wall.getSpacedPoints(70);
  const inner = y => { let i = outer.findIndex(p => p.y >= y); i = i < 0 ? outer.length - 1 : i; return outer[i].x - .062; };
  const glaze = { roughness: .24, clearcoat: .7, clearcoatRoughness: .16, side: THREE.DoubleSide };
  const body = new THREE.MeshPhysicalMaterial({ ...glaze, map: cupTexture() });
  const plain = new THREE.MeshPhysicalMaterial({ ...glaze, color: '#f4eadb' });
  spin.add(new THREE.Mesh(new THREE.LatheGeometry(outer, 128, Math.PI), body));
  const lip = [];
  for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI; lip.push(V(.969 + Math.cos(a) * .031, .78 + Math.sin(a) * .03)); }
  for (let y = .76; y > -.6; y -= .04) lip.push(V(inner(y), y));
  lip.push(V(0, -.62));
  spin.add(new THREE.Mesh(new THREE.LatheGeometry(lip, 128), plain));
  const foot = new THREE.MeshPhysicalMaterial({ ...glaze, color: '#a8592f' });
  spin.add(new THREE.Mesh(new THREE.LatheGeometry([V(0, -.78), V(.42, -.78), V(.44, -.84), V(.49, -.84), V(.505, -.77)], 96), foot));
  const loop = new THREE.CatmullRomCurve3([[.93, .5], [1.2, .56], [1.45, .36], [1.44, .02], [1.18, -.24], [.8, -.28]].map(p => new THREE.Vector3(p[0], p[1], 0)));
  const handle = new THREE.Mesh(new THREE.TubeGeometry(loop, 80, .088, 24), plain); handle.scale.z = 1.25; spin.add(handle);

  // liquid
  const lu = { t: { value: 0 }, milk: { value: .55 }, foam: { value: .1 }, water: { value: 0 }, stir: { value: 0 } };
  const liquid = new THREE.Mesh(new THREE.CircleGeometry(1, 96), new THREE.ShaderMaterial({
    uniforms: lu,
    vertexShader: 'varying vec2 p;varying vec3 vn,vp;void main(){p=position.xy;vn=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.);vp=m.xyz;gl_Position=projectionMatrix*m;}',
    fragmentShader: `varying vec2 p;varying vec3 vn,vp;uniform float t,milk,foam,water,stir;${NOISE}
    void main(){
      float r=length(p),a=atan(p.y,p.x);
      float tw=(1.-r)*(3.6+stir*5.)+t*.12;
      vec2 q=mat2(cos(tw),-sin(tw),sin(tw),cos(tw))*p;
      vec2 w=vec2(fbm(q*2.1+t*.05),fbm(q*2.1+4.-t*.04))-.5;
      float bands=.5+.5*sin((q.x+w.x*1.1)*8.+(q.y+w.y)*2.6);
      vec3 dark=mix(vec3(.030,.009,.003),vec3(.075,.022,.006),water);
      vec3 crema=mix(vec3(.33,.125,.034),vec3(.13,.040,.011),water*.8);
      vec3 base=mix(dark,crema,smoothstep(.25,.8,fbm(q*3.4+w*2.)+.12));
      base=mix(base,vec3(.50,.235,.095),milk*.75);
      vec3 cream=vec3(.93,.80,.62);
      float amount=clamp(milk*.95+foam*.9,0.,1.);
      float art=smoothstep(1.02-amount*.85,1.12-amount*.85,bands+.04)*smoothstep(.93,.72,r)*step(.02,amount);
      vec3 col=mix(base,cream,art*.95);
      float bub=smoothstep(.62,.8,noise(p*46.))*foam*.12;
      col=mix(col,cream*(.94-bub),smoothstep(.12,.75,foam)*smoothstep(.98,.84,r)*.8*(.75+.25*bands));
      col*=mix(.42,1.,smoothstep(1.,.86,r));
      col+=vec3(.3,.13,.04)*smoothstep(.955,.985,r)*(1.-smoothstep(.985,1.,r));
      vec3 n=normalize(vn+vec3(w*.16,0.)),v=normalize(-vp),h=normalize(v+normalize(vec3(-.45,.8,.55)));
      col+=vec3(1.,.9,.75)*(pow(max(dot(n,h),0.),70.)*.3+pow(1.-max(dot(n,v),0.),4.)*.12);
      gl_FragColor=vec4(col,1.);
      #include <colorspace_fragment>
    }`
  }));
  const surf = new THREE.Group(); surf.add(liquid); liquid.rotation.x = -Math.PI / 2; spin.add(surf);

  // steam: a camera-facing sheet that stays upright while the cup turns
  const su = { t: lu.t, power: { value: 1 } };
  const steam = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 2.7), new THREE.ShaderMaterial({
    uniforms: su, transparent: true, depthWrite: false,
    vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 u;uniform float t,power;${NOISE}
    void main(){float y=u.y;float x=(u.x-.5)+(fbm(vec2(y*2.2-t*.28,3.))-.47)*.75*y;
      float f=fbm(vec2(x*7.,y*2.3-t*.42));
      float d=smoothstep(.34,.0,abs(x)/(.45+y*.6))*smoothstep(.36,.78,f)*smoothstep(0.,.16,y)*smoothstep(1.,.35,y);
      gl_FragColor=vec4(1.,.93,.84,d*.5*power);}`
  }));
  steam.renderOrder = 3; scene.add(steam);

  // droplets that orbit the cup
  const dropMat = new THREE.MeshPhysicalMaterial({ color: '#5a2710', roughness: .08, clearcoat: 1, clearcoatRoughness: .05 });
  const ball = new THREE.SphereGeometry(1, 40, 28), drops = [];
  for (let i = 0; i < 11; i++) {
    const m = new THREE.Mesh(ball, dropMat), a = i / 11 * Math.PI * 2 + (i % 3) * .3;
    m.userData = { a, r: 1.75 + (i * 7 % 5) * .17, y: -.5 + (i * 5 % 7) * .2, s: .03 + (i * 3 % 5) * .021 };
    drops.push(m); root.add(m);
  }

  // saucer
  const saucer = new THREE.Mesh(new THREE.LatheGeometry([V(0, -.9), V(.5, -.9), V(.6, -.86), V(1.2, -.77), V(1.62, -.63), V(1.66, -.64), V(1.64, -.68), V(1.2, -.83), V(.7, -.94), V(0, -.94)], 128), plain);
  root.add(saucer);

  let W = 1, H = 1;
  const slosh = { x: 0, z: 0, vx: 0, vz: 0 }, up = new THREE.Vector3();
  return {
    resize(w, h) {
      W = w; H = h; renderer.setPixelRatio(Math.min(devicePixelRatio, w < 820 ? 1.5 : 1.75));
      renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    },
    // pose: x,y in -1..1 of the viewport, s = cup height as a fraction of the viewport height
    render(pose, mix, push, time, dt) {
      const vh = 2 * camera.position.z * Math.tan(camera.fov * Math.PI / 360), vw = vh * W / H;
      const s = Math.min(pose.s * vh / 1.62, pose.w * vw / 2.5);
      root.position.set(pose.x * vw / 2, pose.y * vh / 2 + Math.sin(time * .9) * .035 * (1 - pose.saucer), 0);
      root.scale.setScalar(s); root.rotation.set(pose.rx, 0, pose.rz); spin.rotation.y = pose.ry;

      slosh.vx += (push.y * .9 - slosh.x * 46 - slosh.vx * 2.6) * dt; slosh.x += slosh.vx * dt;
      slosh.vz += (push.x * .9 - slosh.z * 40 - slosh.vz * 2.6) * dt; slosh.z += slosh.vz * dt;
      const lim = v => Math.max(-.11, Math.min(.11, v));
      const level = .4 + mix.fill * .14;
      surf.position.y = level; surf.scale.setScalar(inner(level) + .012);
      surf.rotation.set(lim(slosh.x), 0, lim(slosh.z));
      lu.t.value = time; lu.milk.value = mix.milk; lu.foam.value = mix.foam; lu.water.value = mix.water; lu.stir.value = mix.stir;

      up.set(0, .5, 0).applyEuler(root.rotation).multiplyScalar(s);
      steam.position.set(root.position.x + up.x, root.position.y + up.y + 1.2 * s, up.z);
      steam.scale.setScalar(s); su.power.value = pose.steam;

      for (const m of drops) {
        const d = m.userData, a = d.a + time * .16 + pose.ry * .5;
        m.position.set(Math.cos(a) * d.r, d.y + Math.sin(time * .8 + d.a * 3) * .1 - push.y * .02 * d.r, Math.sin(a) * d.r);
        // shrink away before crossing the logo
        const front = Math.sin(a) > 0 ? Math.min(1, Math.max(0, (Math.abs(Math.cos(a) * d.r) - 1) / .35)) : 1;
        const k = d.s * pose.drops * front, wob = Math.sin(time * 2.1 + d.a * 5) * .12;
        m.scale.set(k * (1 + wob), k * (1 - wob), k); m.visible = pose.drops > .02;
      }
      saucer.scale.setScalar(Math.max(pose.saucer, .001)); saucer.visible = pose.saucer > .02;
      renderer.render(scene, camera);
    }
  };
}
