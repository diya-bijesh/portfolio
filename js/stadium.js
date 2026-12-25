/* Pitch, stands, light. Builds into the scene it is given. */
const PITCH = { hw: 22, hh: 14 };

function makeCanvas(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  return c;
}
function makeTexture(w, h, draw) {
  const t = new THREE.CanvasTexture(makeCanvas(w, h, draw));
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
function seeded(s) { return () => (s = (s * 16807) % 2147483647) / 2147483647; }

const STRIPES = ['#3f9a2c', '#318423'].map(c => new THREE.Color(c));
const STRIPE_W = 44 / 12;
function grassColor(x, z) {
  if (Math.abs(x) > 24 || Math.abs(z) > 16) return new THREE.Color('#25681f');
  return STRIPES[((Math.floor((x + 22) / STRIPE_W) % 2) + 2) % 2];
}

function buildStadium(scene) {
  const rand = seeded(7);

  /* grass */
  const grain = makeTexture(512, 512, (g, w, h) => {
    g.fillStyle = '#e4e4e4'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 15000; i++) {
      const v = 175 + rand() * 80 | 0;
      g.strokeStyle = `rgba(${v},${v},${v * .9 | 0},.5)`;
      const x = rand() * w, y = rand() * h;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rand() - .5) * 5, y - 3 - rand() * 7); g.stroke();
    }
  });
  grain.wrapS = grain.wrapT = THREE.RepeatWrapping;
  const flat = (w, h, color, x, z, y) => {
    const geo = new THREE.PlaneGeometry(w, h); geo.rotateX(-Math.PI / 2); geo.translate(x, y, z);
    const p = geo.attributes.position, uv = geo.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 5, p.getZ(i) / 5);
    const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color, map: grain }));
    m.receiveShadow = true; scene.add(m);
  };
  flat(56, 40, '#25681f', 0, 0, -.02);
  for (let i = -1; i < 13; i++) {
    const x0 = Math.max(-24, -22 + i * STRIPE_W), x1 = Math.min(24, -22 + (i + 1) * STRIPE_W);
    flat(x1 - x0, 32, grassColor((x0 + x1) / 2, 0), (x0 + x1) / 2, 0, 0);
  }

  /* white lines, as geometry so they stay sharp up close */
  const paint = new THREE.MeshLambertMaterial({ color: '#f6f6ec', depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const line = (geo, x, z) => { geo.rotateX(-Math.PI / 2); const m = new THREE.Mesh(geo, paint); m.position.set(x, .012, z); m.renderOrder = 1; m.receiveShadow = true; scene.add(m); };
  const T = .21, bar = (x0, z0, x1, z1) => line(new THREE.PlaneGeometry(Math.abs(x1 - x0) + T, Math.abs(z1 - z0) + T), (x0 + x1) / 2, (z0 + z1) / 2);
  const { hw, hh } = PITCH;
  bar(-hw, -hh, hw, -hh); bar(-hw, hh, hw, hh); bar(-hw, -hh, -hw, hh); bar(hw, -hh, hw, hh); bar(0, -hh, 0, hh);
  const ring = (r, a, len, x, z) => line(new THREE.RingGeometry(r - T / 2, r + T / 2, 72, 1, a, len), x, z);
  ring(4, 0, Math.PI * 2, 0, 0); line(new THREE.CircleGeometry(.2, 20), 0, 0);
  for (const s of [-1, 1]) {
    const g = s * hw, b = s * (hw - 7), c = s * (hw - 2.6);
    bar(g, -8, b, -8); bar(g, 8, b, 8); bar(b, -8, b, 8);
    bar(g, -4, c, -4); bar(g, 4, c, 4); bar(c, -4, c, 4);
    line(new THREE.CircleGeometry(.17, 16), s * (hw - 4.8), 0);
    const a = Math.acos(2.2 / 4); ring(4, s > 0 ? Math.PI - a : -a, a * 2, s * (hw - 4.8), 0);
    for (const t of [-1, 1]) ring(.8, s > 0 ? (t > 0 ? Math.PI / 2 : Math.PI) : (t > 0 ? 0 : -Math.PI / 2), Math.PI / 2, g, t * hh);
  }

  /* goals */
  let goalNet, crowdT = 9, lastT = 0;
  const white = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .4 });
  const net = makeTexture(64, 64, g => { g.strokeStyle = '#fff'; g.lineWidth = 5; g.strokeRect(0, 0, 64, 64); });
  net.wrapS = net.wrapT = THREE.RepeatWrapping;
  for (const s of [-1, 1]) {
    const grp = new THREE.Group(); grp.position.x = s * hw; grp.rotation.y = s > 0 ? 0 : Math.PI; scene.add(grp);
    const post = (len, x, y, z, rx, rz) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, len, 12), white); m.position.set(x, y, z); m.rotation.set(rx, 0, rz); m.castShadow = true; grp.add(m); };
    post(3.6, 0, 1.8, -3, 0, 0); post(3.6, 0, 1.8, 3, 0, 0); post(6.18, 0, 3.6, 0, Math.PI / 2, 0);
    const sheet = (pts, ru, rv) => {
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pts.flat(), 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, ru, 0, ru, rv, 0, rv], 2)); geo.setIndex([0, 1, 2, 0, 2, 3]); geo.computeVertexNormals();
      grp.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: net, transparent: true, opacity: .55, side: THREE.DoubleSide, depthWrite: false })));
    };
    if (s < 0) sheet([[1.9, 0, -3], [1.9, 0, 3], [.9, 3.6, 3], [.9, 3.6, -3]], 20, 12);
    else { /* the net he scores in: a fine sheet, so it can bulge */
      const geo = new THREE.PlaneGeometry(6, 1, 30, 18), p = geo.attributes.position, uv = geo.attributes.uv;
      for (let i = 0; i < p.count; i++) { const v = p.getY(i) + .5; uv.setXY(i, uv.getX(i) * 20, v * 12); p.setXYZ(i, 1.9 - v, v * 3.6, p.getX(i)); }
      goalNet = { geo, rest: p.array.slice(), y: 0, z: 0, t: 9 };
      grp.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: net, transparent: true, opacity: .55, side: THREE.DoubleSide, depthWrite: false })));
    }
    sheet([[0, 3.6, -3], [0, 3.6, 3], [.9, 3.6, 3], [.9, 3.6, -3]], 20, 3);
    for (const z of [-3, 3]) sheet([[0, 0, z], [1.9, 0, z], [.9, 3.6, z], [0, 3.6, z]], 5, 12);
  }
  for (const x of [-hw, hw]) for (const z of [-hh, hh]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, 2.2, 8), white); pole.position.set(x, 1.1, z); pole.castShadow = true;
    const flag = new THREE.Mesh(new THREE.PlaneGeometry(.75, .5), new THREE.MeshLambertMaterial({ color: '#ffd51c', side: THREE.DoubleSide })); flag.position.set(x + .38, 1.92, z); flag.castShadow = true;
    scene.add(pole, flag);
  }

  /* the scoreboard: one on posts behind the goal he scores in, one that faces the top view */
  const score = { home: 0, away: 0, t: 9, shown: '' };
  const face = makeTexture(640, 160, () => {}), lit = new THREE.MeshBasicMaterial({ map: face, fog: false, color: new THREE.Color(1.25, 1.25, 1.25) });
  function paintScore() {
    const goal = score.t < 1.3, blink = !goal && score.t < 3.1 && Math.floor(score.t * 7) % 2 === 0, now = [score.home, score.away, goal, blink].join(); if (now === score.shown) return; score.shown = now;
    const g = face.image.getContext('2d'), font = px => px + 'px "Jersey 15", Saira, sans-serif';
    g.fillStyle = '#070b14'; g.fillRect(0, 0, 640, 160); g.strokeStyle = '#ffd51c'; g.lineWidth = 8; g.strokeRect(4, 4, 632, 152); g.textAlign = 'center'; g.textBaseline = 'middle';
    if (goal) { g.fillStyle = '#ffd51c'; g.font = font(150); g.fillText('GOAL!', 320, 82); }
    else {
      for (const [x, name, bg, fg] of [[18, 'HOME', '#ffd51c', '#0b1410'], [462, 'AWAY', '#c3202c', '#ffffff']]) { g.fillStyle = bg; g.fillRect(x, 18, 160, 124); g.fillStyle = fg; g.font = '800 58px Saira, sans-serif'; g.fillText(name, x + 80, 84, 148); }
      const size = score.home > 99 ? 84 : score.home > 9 ? 112 : 150; g.font = font(size);
      g.fillStyle = blink ? '#ffd51c' : '#ffffff'; g.fillText(score.home, 246, 82); g.fillStyle = '#ffffff'; g.fillText(score.away, 394, 82); g.fillRect(306, 74, 28, 12);
    }
    face.needsUpdate = true;
  }
  const rear = new THREE.MeshLambertMaterial({ color: '#1a2238' }), makeBoard = () => { const m = new THREE.Mesh(new THREE.BoxGeometry(7.6, 1.9, .2), [rear, rear, rear, rear, lit, rear]); scene.add(m); return m; };
  const goalBoard = new THREE.Group(), topBoard = makeBoard(), sign = makeBoard(); goalBoard.add(sign); goalBoard.rotation.y = -Math.PI / 2; scene.add(goalBoard); sign.castShadow = true;
  for (const x of [-2.6, 2.6]) { const post = new THREE.Mesh(new THREE.BoxGeometry(.16, 6, .16), rear); post.position.set(x, -3, -.14); goalBoard.add(post); }

  /* advertising boards */
  const board = makeTexture(3072, 128, (g, w, h) => {
    const p = w / SPONSORS.length; g.textAlign = 'center'; g.textBaseline = 'middle';
    SPONSORS.forEach(([name, bg, fg], i) => { g.fillStyle = bg; g.fillRect(i * p, 0, p, h); g.fillStyle = fg; g.font = '800 82px Saira, sans-serif'; g.fillText(name, (i + .5) * p, h / 2 + 6, p - 50); });
  });
  board.wrapS = THREE.RepeatWrapping;
  const boards = (len, x, z, ry) => {
    const t = board.clone(); t.repeat.x = Math.round(len / 28) || 1; t.needsUpdate = true;
    const m = new THREE.Mesh(new THREE.BoxGeometry(len, 1.05, .16), new THREE.MeshLambertMaterial({ map: t }));
    m.position.set(x, .53, z); m.rotation.y = ry; m.castShadow = m.receiveShadow = true; scene.add(m);
  };
  boards(50, 0, -16.6, 0); boards(50, 0, 16.6, Math.PI); boards(32, -25.4, 0, Math.PI / 2); boards(32, 25.4, 0, -Math.PI / 2);

  /* a bowl of stands: each row is a rounded rectangle, a little wider and higher than the last */
  const ROWS = 12, N = 240;
  const loop = off => {
    const hx = 27 + off, hz = 18.4 + off, r = 6 + off, pts = [];
    const sx = 2 * (hx - r), sz = 2 * (hz - r), q = Math.PI / 2 * r, P = 2 * (sx + sz) + 4 * q;
    for (let i = 0; i <= N; i++) {
      let d = i / N * P; const cx = hx - r, cz = hz - r;
      const seg = [[sx, t => [-cx + t, -hz]], [q, t => [cx + Math.sin(t / r) * r, -cz - Math.cos(t / r) * r]], [sz, t => [hx, -cz + t]], [q, t => [cx + Math.cos(t / r) * r, cz + Math.sin(t / r) * r]],
        [sx, t => [cx - t, hz]], [q, t => [-cx - Math.sin(t / r) * r, cz + Math.cos(t / r) * r]], [sz, t => [-hx, cz - t]], [q, t => [-cx - Math.cos(t / r) * r, -cz - Math.sin(t / r) * r]]];
      for (const [L, f] of seg) { if (d <= L + 1e-6) { pts.push(f(d)); break; } d -= L; }
      if (pts.length <= i) pts.push(pts[0]);
    }
    return pts;
  };
  const pos = [], idx = [], col = [];
  const strip = (a, ya, b, yb, c) => {
    const o = pos.length / 3; c = new THREE.Color(c);
    a.forEach((p, i) => { pos.push(p[0], ya, p[1], b[i][0], yb, b[i][1]); col.push(c.r, c.g, c.b, c.r, c.g, c.b); });
    for (let i = 0; i < N; i++) { const k = o + i * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
  };
  const stepY = i => 1.5 + i * .72;
  strip(loop(-1.2), .04, loop(0), .04, '#3a4152'); strip(loop(0), .04, loop(0), stepY(0), '#1c2950');
  const seats = [];
  for (let i = 0; i < ROWS; i++) {
    const a = loop(i), b = loop(i + 1);
    strip(a, stepY(i), b, stepY(i), '#1b2547'); strip(b, stepY(i), b, stepY(i + 1), '#121a36');
    const mid = loop(i + .5);
    for (let k = 0; k < N; k++) for (let s = 0; s < 2; s++) if (rand() < .86) {
      const u = (s + .25 + rand() * .3) / 2, p = mid[k], n = mid[k + 1];
      if (k % 20 === 0) continue; /* aisles */
      seats.push([p[0] + (n[0] - p[0]) * u, stepY(i), p[1] + (n[1] - p[1]) * u]);
    }
  }
  strip(loop(ROWS), stepY(ROWS), loop(ROWS), stepY(ROWS) + 1.6, '#1a2444');
  strip(loop(ROWS), stepY(ROWS) + 1.6, loop(ROWS + 1.4), stepY(ROWS) + 1.6, '#2a3866');
  strip(loop(ROWS + 1.4), -.03, loop(ROWS + 1.4), stepY(ROWS) + 1.6, '#141c38');
  const bowl = new THREE.BufferGeometry();
  bowl.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); bowl.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); bowl.setIndex(idx);
  const bowlGeo = bowl.toNonIndexed(); bowlGeo.computeVertexNormals();
  scene.add(new THREE.Mesh(bowlGeo, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })));
  const around = new THREE.Mesh(new THREE.PlaneGeometry(500, 500).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: '#0c1220' })); around.position.y = -.06; scene.add(around);

  /* crowd: a body and a head per seat */
  const shirts = ['#f2c81e', '#f2c81e', '#d9a812', '#138a45', '#0d6b34', '#2546a8', '#e9e6da', '#b3242a', '#3b3f52'].map(c => new THREE.Color(c).multiplyScalar(.5));
  const skins = ['#8a5434', '#c98b62', '#dba67f', '#6f4329'].map(c => new THREE.Color(c).multiplyScalar(.6));
  const bodies = new THREE.InstancedMesh(new THREE.CylinderGeometry(.17, .23, .75, 6), new THREE.MeshLambertMaterial(), seats.length);
  const heads = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.15, 1), new THREE.MeshLambertMaterial(), seats.length);
  /* a third of them have their arms in the air */
  const limb = s => { const g = new THREE.BoxGeometry(.085, .5, .085); g.rotateZ(-s * .45); g.translate(s * .27, .28, 0); return g.toNonIndexed(); };
  const la = limb(-1), ra = limb(1), armGeo = new THREE.BufferGeometry();
  for (const k of ['position', 'normal']) armGeo.setAttribute(k, new THREE.Float32BufferAttribute([...la.attributes[k].array, ...ra.attributes[k].array], 3));
  const cheer = new THREE.InstancedMesh(armGeo, new THREE.MeshLambertMaterial(), seats.length); let cheering = 0;
  const m = new THREE.Matrix4(), turnTo = new THREE.Matrix4();
  seats.forEach((s, i) => {
    const up = rand() * .22, face = Math.atan2(-s[0], -s[2]);
    bodies.setMatrixAt(i, m.makeTranslation(s[0], s[1] + .37 + up, s[2])); bodies.setColorAt(i, shirts[rand() * shirts.length | 0]);
    heads.setMatrixAt(i, m.makeTranslation(s[0], s[1] + .88 + up, s[2])); { const c = skins[rand() * skins.length | 0]; heads.setColorAt(i, c); if (rand() < .36) { cheer.setMatrixAt(cheering, turnTo.makeRotationY(face).setPosition(s[0], s[1] + .62 + up, s[2])); cheer.setColorAt(cheering++, c); } }
  });
  cheer.count = cheering;
  bodies.frustumCulled = heads.frustumCulled = cheer.frustumCulled = false; scene.add(bodies, heads, cheer);

  /* flags in the crowd */
  const cloth = [
    g => { g.fillStyle = '#0a8a3f'; g.fillRect(0, 0, 192, 128); g.fillStyle = '#ffd51c'; g.beginPath(); g.moveTo(96, 12); g.lineTo(180, 64); g.lineTo(96, 116); g.lineTo(12, 64); g.fill(); g.fillStyle = '#1d3a9e'; g.beginPath(); g.arc(96, 64, 27, 0, 7); g.fill(); },
    g => { ['#ffd51c', '#0a8a3f', '#1d3a9e'].forEach((c, i) => { g.fillStyle = c; g.fillRect(0, i * 43, 192, 43); }); },
    g => { g.fillStyle = '#ffd51c'; g.fillRect(0, 0, 192, 128); g.fillStyle = '#0a7a38'; g.font = '800 104px Saira, sans-serif'; g.textAlign = 'center'; g.fillText('10', 96, 100); }
  ].map(d => new THREE.MeshLambertMaterial({ map: makeTexture(192, 128, d), side: THREE.DoubleSide, color: '#c8c8c8' }));
  const flags = [], stick = new THREE.MeshLambertMaterial({ color: '#8b8f9c' });
  for (let i = 0; i < 46; i++) {
    const s = seats[(i + .2 + rand() * .6) / 46 * seats.length | 0], f = new THREE.Group(), geo = new THREE.PlaneGeometry(2.3, 1.5, 10, 1).translate(1.15, 0, 0);
    f.position.set(s[0], s[1] + 2.5, s[2]); f.rotation.y = Math.atan2(-s[0], -s[2]); f.rotation.z = (rand() - .5) * .4;
    const pole = new THREE.Mesh(new THREE.BoxGeometry(.07, 2.8, .07), stick); pole.position.y = -.65; const sheet = new THREE.Mesh(geo, cloth[[0, 0, 1, 2][i % 4]]);
    f.add(pole, sheet); scene.add(f); flags.push({ f, geo, tilt: f.rotation.z, ph: rand() * 6 });
  }

  /* banks of floodlights on the roof line */
  const steel = new THREE.MeshLambertMaterial({ color: '#39415a' }), lamp = new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 4.2, 4.6), fog: false });
  const haloTex = makeTexture(128, 128, g => { const r = g.createRadialGradient(64, 64, 4, 64, 64, 64); r.addColorStop(0, 'rgba(190,215,255,.75)'); r.addColorStop(.35, 'rgba(120,160,255,.2)'); r.addColorStop(1, 'rgba(80,120,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
  const roof = stepY(ROWS) + 1.6;
  for (const [x, z] of [[-27, -31], [-9, -31], [9, -31], [27, -31], [-27, 31], [-9, 31], [9, 31], [27, 31], [-40, -9], [-40, 9], [40, -9], [40, 9]]) {
    const t = new THREE.Group(); t.position.set(x, roof, z); t.lookAt(0, roof, 0); scene.add(t);
    const mast = new THREE.Mesh(new THREE.BoxGeometry(.4, 2.4, .4), steel); mast.position.y = 1; t.add(mast);
    const rack = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.3, .4), steel); rack.position.y = 3; rack.rotation.x = .3; t.add(rack);
    for (let i = 0; i < 18; i++) { const l = new THREE.Mesh(new THREE.PlaneGeometry(.62, .5), lamp); l.position.set(-2.3 + (i % 6) * .92, -.72 + (i / 6 | 0) * .72, .22); rack.add(l); }
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); halo.position.set(0, 3, .8); halo.scale.set(15, 11, 1); t.add(halo);
  }

  /* night sky and floodlight */
  const sky = new THREE.Mesh(new THREE.SphereGeometry(300, 24, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec3 p;void main(){gl_FragColor=vec4(mix(vec3(.012,.022,.07),vec3(.002,.004,.014),smoothstep(0.,.5,p.y)),1.);}'
  }));
  scene.add(sky);
  scene.add(new THREE.HemisphereLight('#a9c2ff', '#2c5a2a', .95));
  const sun = new THREE.DirectionalLight('#f4f7ff', 2.7);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03;
  scene.add(sun, sun.target);
  const rim = new THREE.DirectionalLight('#8fb0ff', .9); rim.position.set(30, 22, -40); scene.add(rim);
  const SUN = new THREE.Vector3(-.6, .78, .66).normalize();

  /* blades of grass that follow the camera's subject, only worth drawing up close */
  const B = 24000, bladeGeo = new THREE.BufferGeometry();
  bladeGeo.setAttribute('position', new THREE.Float32BufferAttribute([-.02, 0, 0, .02, 0, 0, .02, 1, .012, .02, 0, 0, -.02, 0, 0, .02, 1, .012], 3));
  bladeGeo.setAttribute('normal', new THREE.Float32BufferAttribute(Array(6).fill([0, 1, 0]).flat(), 3));
  const blades = new THREE.InstancedMesh(bladeGeo, new THREE.MeshLambertMaterial(), B);
  blades.frustumCulled = false; blades.visible = false; blades.receiveShadow = true; blades.material.depthWrite = false; blades.renderOrder = 5; /* keeps outlines off the grass */ scene.add(blades);
  function plantGrass(x, z) {
    const r = seeded(99), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3(), c = new THREE.Color();
    for (let i = 0; i < B; i++) {
      const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 7.5, h = (.07 + r() * .1) * Math.min(1, (7.5 - d) / 3);
      p.set(x + Math.cos(a) * d, 0, z + Math.sin(a) * d); e.set((r() - .5) * .7, r() * 6.28, (r() - .5) * .7); s.set(1, h, 1);
      blades.setMatrixAt(i, m.compose(p, q.setFromEuler(e), s));
      blades.setColorAt(i, c.copy(grassColor(p.x, p.z)).multiplyScalar(.66 + r() * .5));
    }
    blades.instanceMatrix.needsUpdate = blades.instanceColor.needsUpdate = true;
  }

  return {
    sky, blades, plantGrass,
    /* the ball hits the back of the net at this height and place, and the crowd jumps */
    score(y, z) { Object.assign(goalNet, { y, z, t: 0 }); crowdT = 0; score.home++; score.t = 0; },
    count() { score.home++; score.t = 9; }, /* a goal with no animation */
    newMatch() { score.home = 0; score.t = 9; },
    /* high: 1 overhead, 0 at eye level */
    placeBoards(camera, high, tall) {
      goalBoard.visible = high < .9; goalBoard.scale.setScalar(tall ? .53 : .8); goalBoard.position.set(26.4, tall ? 4.72 : 5.35, tall ? -.95 : -1.45);
      topBoard.visible = high > .75; topBoard.quaternion.copy(camera.quaternion); topBoard.scale.setScalar(tall ? 2.5 : 1.35); if (tall) topBoard.position.set(-24.8, 13, 0); else topBoard.position.set(0, 3, -15.6);
    },
    wave(t) {
      const dt = Math.max(0, t - lastT); lastT = t; score.t += dt; paintScore();
      if (goalNet.t < 2.5) {
        goalNet.t += dt; const { geo, rest, y, z } = goalNet, k = goalNet.t, p = geo.attributes.position, push = k >= 2.5 ? 0 : .95 * Math.min(1, k / .07) * Math.exp(-k * 2.6) * Math.cos(k * 7);
        for (let i = 0; i < p.count; i++) { const a = rest[i * 3 + 1], b = rest[i * 3 + 2], pin = Math.min(1, a / .5, (3.6 - a) / .5, (3 - Math.abs(b)) / .5); p.setX(i, rest[i * 3] + push * pin * Math.exp(-((a - y) ** 2 + (b - z) ** 2) / 1.6)); }
        p.needsUpdate = true;
      }
      if (crowdT < 4) { crowdT += dt; const f = Math.max(0, 1 - crowdT / 4); bodies.position.y = heads.position.y = Math.abs(Math.sin(crowdT * 8)) * .22 * f; cheer.position.y = Math.abs(Math.sin(crowdT * 8 + .5)) * .4 * f; }
      for (const { f, geo, tilt, ph } of flags) {
        f.rotation.z = tilt + Math.sin(t * 1.7 + ph) * .16; const p = geo.attributes.position;
        for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(t * 6 + ph - p.getX(i) * 2.6) * .16 * p.getX(i));
        p.needsUpdate = true;
      }
    },
    aimSun(x, z, size) {
      sun.target.position.set(x, 0, z); sun.position.set(x, 0, z).addScaledVector(SUN, 60);
      const c = sun.shadow.camera; c.left = c.bottom = -size; c.right = c.top = size; c.near = 1; c.far = 140; c.updateProjectionMatrix();
    }
  };
}
