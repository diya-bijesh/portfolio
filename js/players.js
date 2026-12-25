/* Players and ball, all built from code: no model files. */

/* A smooth tube through rings of [height, half-width, half-depth, forward shift]. */
function loft(rings, seg = 20, sub = 4) {
  const cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
  const R = [], n = rings.length, at = i => rings[Math.max(0, Math.min(n - 1, i))];
  for (let i = 0; i < n - 1; i++) for (let s = 0; s < sub; s++) {
    const t = s / sub; R.push([0, 1, 2, 3].map(k => cr(at(i - 1)[k] || 0, at(i)[k] || 0, at(i + 1)[k] || 0, at(i + 2)[k] || 0, t)));
  }
  R.push([0, 1, 2, 3].map(k => at(n - 1)[k] || 0));
  const y0 = Math.min(...R.map(r => r[0])), y1 = Math.max(...R.map(r => r[0])), pos = [], uv = [], idx = [];
  for (const [y, rx, rz, cz] of R) for (let j = 0; j <= seg; j++) {
    const a = j / seg * Math.PI * 2;
    pos.push(-Math.sin(a) * Math.max(rx, .0005), y, -Math.cos(a) * Math.max(rz, .0005) + cz); uv.push(j / seg, (y - y0) / (y1 - y0));
  }
  const up = R[R.length - 1][0] > R[0][0];
  for (let i = 0; i < R.length - 1; i++) for (let j = 0; j < seg; j++) {
    const a = i * (seg + 1) + j, b = a + seg + 1;
    up ? idx.push(a, a + 1, b, b, a + 1, b + 1) : idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const nr = g.attributes.normal;
  for (let i = 0; i < R.length; i++) { /* hide the seam down the back */
    const a = i * (seg + 1), b = a + seg, v = new THREE.Vector3(nr.getX(a) + nr.getX(b), nr.getY(a) + nr.getY(b), nr.getZ(a) + nr.getZ(b)).normalize();
    nr.setXYZ(a, v.x, v.y, v.z); nr.setXYZ(b, v.x, v.y, v.z);
  }
  return g;
}

const GEO = {
  shirt: loft([[.80, .186, .135], [.95, .174, .126], [1.12, .206, .14], [1.26, .24, .148], [1.355, .224, .128], [1.42, .13, .094], [1.455, .078, .075]], 32, 5),
  hips: loft([[.96, .165, .118], [.88, .186, .138], [.79, .184, .138], [.72, .1, .09]], 24),
  sleeve: loft([[.075, .015, .015], [.055, .05, .05], [0, .08, .08], [-.1, .083, .081], [-.2, .086, .083], [-.202, .06, .06]]),
  upperArm: loft([[-.08, .056, .056], [-.2, .056, .054], [-.3, .04, .04]]),
  foreArm: loft([[.03, .025, .025], [0, .042, .042], [-.09, .046, .043], [-.23, .029, .027], [-.27, .03, .026]]),
  hand: loft([[-.25, .026, .024], [-.31, .024, .046], [-.37, .022, .044], [-.41, .015, .026], [-.42, .001, .001]], 14),
  thumb: loft([[-.27, .012, .012, .03], [-.31, .014, .014, .055], [-.35, .011, .011, .066], [-.36, .001, .001, .066]], 8),
  shortLeg: loft([[.05, .07, .08], [0, .1, .115], [-.12, .108, .122], [-.27, .116, .128], [-.275, .085, .095]]),
  thigh: loft([[-.12, .08, .09], [-.25, .078, .088], [-.36, .06, .066], [-.42, .053, .058]]),
  knee: loft([[.05, .035, .04], [.015, .054, .062, .004], [-.04, .051, .055], [-.1, .053, .055, -.006]]),
  sock: loft([[-.055, .054, .056, -.004], [-.07, .06, .064, -.006], [-.13, .069, .08, -.018], [-.22, .05, .056, -.008], [-.32, .04, .044], [-.4, .042, .048]]),
  neck: loft([[1.38, .066, .064], [1.46, .056, .056], [1.54, .058, .06]], 16),
  head: loft([[1.475, .015, .02, .04], [1.485, .05, .055, .034], [1.52, .086, .092, .02], [1.58, .106, .116, .008], [1.65, .117, .13], [1.72, .112, .126], [1.785, .072, .085], [1.81, .002, .002]], 28),
  crop: loft([[1.56, .095, .07, -.052], [1.61, .117, .1, -.036], [1.68, .125, .121, -.018], [1.74, .119, .131, -.002], [1.795, .08, .097, 0], [1.826, .002, .002]], 28),
  high: loft([[1.6, .11, .085, -.046], [1.67, .121, .114, -.024], [1.74, .122, .134, .001], [1.795, .108, .124, .01], [1.825, .08, .096, .016], [1.838, .002, .002, .016]], 28),
  beard: loft([[1.468, .015, .02, .044], [1.478, .054, .062, .036], [1.515, .091, .1, .02], [1.56, .106, .112, .006], [1.6, .108, .1, -.014]], 28),
  boot: (() => { const g = loft([[-.075, .02, .02, .01], [-.068, .045, .032, .008], [-.02, .05, .036, .008], [.06, .05, .03], [.13, .044, .02, -.006], [.175, .022, .01, -.012], [.182, .001, .001, -.014]], 18); g.rotateX(Math.PI / 2); return g; })(),
  ball: new THREE.SphereGeometry(1, 48, 32),
  band: new THREE.CylinderGeometry(.0665, .0665, .014, 18, 1, true),
  eye: new THREE.SphereGeometry(1, 14, 10), box: new THREE.BoxGeometry(1, 1, 1), curl: new THREE.IcosahedronGeometry(.036, 1),
  mouth: new THREE.BoxGeometry(.05, .0085, .008)
};

function shirtTexture(kit, number, name) {
  return makeTexture(1024, 640, (g, w, h) => {
    g.fillStyle = kit.main; g.fillRect(0, 0, w, h);
    g.fillStyle = kit.stripe; for (let i = 0; i < 16; i++) g.fillRect(i * 64, 0, 32, h);
    g.fillStyle = kit.trim; g.fillRect(0, 0, w, 52); g.fillRect(0, h - 14, w, 14);
    if (number == null) return;
    g.fillStyle = kit.ink; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '800 170px Saira, sans-serif'; g.fillText(number, w / 2, 285);
    for (const x of [0, w]) { g.font = '800 300px Saira, sans-serif'; g.fillText(number, x, 330); }
  });
}

const KITS = {
  home: { main: '#ffd51c', stripe: '#fbcb0c', trim: '#0a8a3f', ink: '#0a7a38', shorts: '#2347b8', socks: '#f7f7f2', boots: '#15161a' },
  keeper: { main: '#35b8e6', stripe: '#27a5d4', trim: '#101828', ink: '#101828', shorts: '#101828', socks: '#35b8e6', boots: '#f2f2ee' },
  away: { main: '#b81d26', stripe: '#a3161f', trim: '#f0e9e0', ink: '#f0e9e0', shorts: '#1d1f2b', socks: '#b81d26', boots: '#15181d' }
};

const ARMS = { /* [shoulder back, shoulder out, twist, elbow] for right and left arm */
  rest:  [[-.02, .16, -.3, -.3], [-.02, .16, -.3, -.3]],
  hip:   [[.04, .2, -.4, -.35], [.34, .84, -1.2, -1.5]],
  hips:  [[.34, .84, -1.2, -1.5], [.34, .84, -1.2, -1.5]],
  raise: [[-.1, 2.5, 0, -.4], [.34, .84, -1.2, -1.5]]
};

class Player {
  constructor(o) {
    this.o = o; const kit = this.kit = KITS[o.kit], look = o.look;
    const mat = (color, rough = .75) => new THREE.MeshStandardMaterial({ color, roughness: rough });
    const skin = mat(look.skin, .6), hair = mat(look.hairColor, .85), shorts = mat(kit.shorts), socks = mat(kit.socks), boots = mat(kit.boots, .35), sleeve = mat(kit.main), dark = mat('#14100e', .3), cuff = mat(kit.trim);
    const shirt = new THREE.MeshStandardMaterial({ map: shirtTexture(kit, o.number), roughness: .75 });
    const root = this.root = new THREE.Group(), body = this.body = new THREE.Group(); root.add(body);
    const add = (p, geo, m, x = 0, y = 0, z = 0) => { const k = new THREE.Mesh(geo, m); k.position.set(x, y, z); k.castShadow = k.receiveShadow = true; p.add(k); return k; };
    const joint = (p, x, y, z = 0) => { const j = new THREE.Group(); j.rotation.order = 'YZX'; j.position.set(x, y, z); p.add(j); return j; };

    const chest = this.chest = joint(body, 0, .9), up = new THREE.Group(); up.position.y = -.9; chest.add(up);
    add(up, GEO.shirt, shirt); add(up, GEO.neck, skin); add(body, GEO.hips, shorts);
    const head = this.head = joint(up, 0, 1.46), hd = new THREE.Group(); hd.position.y = -1.46; head.scale.setScalar(1.03); head.add(hd);
    add(hd, GEO.head, skin);
    if (look.style === 'curls') {
      add(hd, GEO.crop, hair); const r = seeded(o.number * 31 + 5);
      for (let i = 0; i < 90; i++) { const a = r() * 6.283, t = r(), y = 1.66 + t * .15, k = Math.sqrt(1 - ((y - 1.66) / .2) ** 2) * .122; const z = -Math.cos(a) * k * 1.05; if (z > .05 && y < 1.755) continue; add(hd, GEO.curl, hair, Math.sin(a) * k, y, z); }
    } else add(hd, GEO[look.style], hair);
    if (look.style === 'high') { /* swept-forward tufts */
      const r = seeded(o.number * 17 + 3);
      for (let i = 0; i < 46; i++) { const x = (r() - .5) * .19, z = (r() - .5) * .21 + .015, k = add(hd, GEO.curl, hair, x, 1.838 - x * x * 5 - (z - .015) ** 2 * 3.6, z); k.scale.set(.5, .55, 1.25); k.rotation.set(-.35 + r() * .3, x * 3 + (r() - .5) * .8, 0); }
    }
    if (look.beard) add(hd, GEO.beard, hair);
    const eyeWhite = mat('#f7f3ec', .3);
    for (const s of [-1, 1]) {
      add(hd, GEO.eye, eyeWhite, s * .043, 1.655, .113).scale.set(.0175, .0105, .012);
      add(hd, GEO.eye, dark, s * .042, 1.655, .1215).scale.set(.0095, .0105, .006);
      const brow = add(hd, GEO.box, hair, s * .044, 1.688, .119); brow.scale.set(.046, .0125, .014); brow.rotation.set(0, s * .32, s * .2);
      add(hd, GEO.eye, skin, s * .117, 1.635, -.008).scale.set(.014, .032, .02);
    }
    add(hd, GEO.eye, skin, 0, 1.618, .13).scale.set(.0165, .019, .022); add(hd, GEO.eye, skin, 0, 1.642, .125).scale.set(.0105, .032, .014);
    const mouth = add(hd, GEO.mouth, mat(new THREE.Color(look.skin).multiplyScalar(.38), .6), 0, 1.597, .1235); mouth.rotation.x = .12;

    this.arms = [-1, 1].map(s => {
      const sh = joint(up, s * .212, 1.325), el = joint(sh, 0, -.29); sh.rotation.order = 'XZY'; add(sh, GEO.sleeve, sleeve); add(sh, GEO.upperArm, skin);
      const c = add(sh, GEO.sleeve, cuff, 0, -.172); c.scale.set(1.035, .16, 1.035);
      const palm = look.keeper ? cuff : skin; add(el, GEO.foreArm, skin); add(el, GEO.hand, palm); add(el, GEO.thumb, palm);
      return { s, sh, el };
    });
    this.legs = [-1, 1].map(s => {
      const hip = joint(body, s * .092, .86), kn = joint(hip, 0, -.4); add(hip, GEO.shortLeg, shorts); add(hip, GEO.thigh, skin);
      add(kn, GEO.knee, skin); add(kn, GEO.sock, socks); for (const y of [-.075, -.1]) { const b = add(kn, GEO.band, cuff, 0, y, -.006); b.scale.set(1, 1, 1.08); } const ft = joint(kn, 0, -.415); add(ft, GEO.boot, boots, 0, 0, .035);
      return { s, hip, kn, ft };
    });

    this.pose = { onBall: 0, arms: 0, run: 0 }; this.goal = { onBall: 0, arms: 0, run: 0 };
    this.phase = (o.number || 3) * 1.7; this.yaw = this.wantYaw = 0; this.lookYaw = 0; root.scale.setScalar(1.6);
  }
  update(dt, t) {
    const p = this.pose, g = this.goal, k = 1 - Math.exp(-dt * 7);
    for (const n in g) p[n] += (g[n] - p[n]) * k;
    let d = this.wantYaw - this.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); this.yaw += d * (1 - Math.exp(-dt * 6)); this.root.rotation.y = this.yaw;
    this.phase += dt * (2 + 9 * p.run);
    const breathe = Math.sin(t * 1.9 + (this.o.number || 0)), st = Math.sin(this.phase), idle = 1 - p.run, mix = (a, b, w) => a + (b - a) * w;
    this.body.position.y = -.012 * idle * (1 - p.onBall) + Math.abs(Math.cos(this.phase)) * .05 * p.run;
    this.body.rotation.x = .16 * p.run; this.body.position.x = -.028 * p.onBall;
    this.chest.rotation.set(.02 + breathe * .012 - .03 * p.onBall, st * .22 * p.run, .035 * p.onBall);
    this.head.rotation.set(breathe * .02 - .05 * p.onBall, Math.sin(t * .6 + this.yaw) * .14 * idle, -.05 * p.onBall);
    this.arms.forEach(({ s, sh, el }, i) => {
      const r = ARMS.rest[i], q = ARMS[this.o.look.arms][i], a = r.map((v, n) => mix(v, q[n], p.arms)), sw = st * s * p.run;
      const wave = this.o.look.arms === 'raise' && i === 0 ? Math.sin(t * 5) * .12 * p.arms : 0;
      sh.rotation.set(a[0] + sw * .95, s * a[2], s * (a[1] + breathe * .015 + wave));
      el.rotation.set(a[3] - 1.2 * p.run, 0, 0);
    });
    this.legs.forEach(({ s, hip, kn, ft }) => {
      const sw = -st * s * p.run, on = s < 0 ? p.onBall : 0;
      const h = mix(sw * .95 - .02 * idle, -1.17, on), n = mix(Math.max(0, .35 - sw * 1.1) * p.run + .04, 1.26, on);
      hip.rotation.set(h, 0, s * mix(.06, .1, on)); kn.rotation.set(n, 0, 0); ft.rotation.set(-(h + n) * (1 - .6 * p.run) + .1 * on, s * .22, 0);
    });
  }
}

/* A real 32-panel ball: each pixel belongs to its nearest pentagon or hexagon. */
function makeBall() {
  const f = (1 + Math.sqrt(5)) / 2, faces = [];
  for (const a of [-1, 1]) for (const b of [-f, f]) faces.push([0, a, b, 1], [a, b, 0, 1], [b, 0, a, 1]);
  for (const a of [-1, 1]) for (const b of [-1, 1]) { for (const c of [-1, 1]) faces.push([a, b, c, 0]); faces.push([0, a / f, b * f, 0], [a / f, b * f, 0, 0], [a * f, 0, b / f, 0]); }
  for (const v of faces) { const l = Math.hypot(v[0], v[1], v[2]); v[0] /= l; v[1] /= l; v[2] /= l; v[4] = v[3] ? 1 / .9393 : 1 / .9149; }
  const W = 1024, H = 512, bump = new Uint8ClampedArray(W * H * 4);
  const paint = g => {
    const im = g.createImageData(W, H), D = im.data;
    for (let y = 0; y < H; y++) {
      const th = (y + .5) / H * Math.PI, sy = Math.cos(th), sr = Math.sin(th);
      for (let x = 0; x < W; x++) {
        const ph = (x + .5) / W * Math.PI * 2, px = -Math.cos(ph) * sr, pz = Math.sin(ph) * sr; let a = -9, b = -9, k = 0;
        for (const v of faces) { const d = (px * v[0] + sy * v[1] + pz * v[2]) * v[4]; if (d > a) { b = a; a = d; k = v[3]; } else if (d > b) b = d; }
        const e = Math.min(1, (a - b) / .016), i = (y * W + x) * 4, c = k ? [28, 25, 24] : [250, 249, 244], q = k ? 1 : .45 + .55 * e;
        D[i] = c[0] * q; D[i + 1] = c[1] * q; D[i + 2] = c[2] * q; D[i + 3] = 255;
        bump[i] = bump[i + 1] = bump[i + 2] = 255 * Math.min(1, (a - b) / .05) ** .5; bump[i + 3] = 255;
      }
    }
    g.putImageData(im, 0, 0);
  };
  const map = makeTexture(W, H, paint), bm = new THREE.CanvasTexture(makeCanvas(W, H, g => g.putImageData(new ImageData(bump, W, H), 0, 0)));
  const m = new THREE.Mesh(GEO.ball, new THREE.MeshStandardMaterial({ map, bumpMap: bm, bumpScale: 1.5, roughness: .38 }));
  m.castShadow = true; return m;
}
