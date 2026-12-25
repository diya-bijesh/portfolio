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

const STRIPES = ['#5fa63c', '#4c9233'].map(c => new THREE.Color(c));
const STRIPE_W = 44 / 12;
function grassColor(x, z) {
  if (Math.abs(x) > 24 || Math.abs(z) > 16) return new THREE.Color('#437f30');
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
  flat(56, 40, '#437f30', 0, 0, -.02);
  for (let i = -1; i < 13; i++) {
    const x0 = Math.max(-24, -22 + i * STRIPE_W), x1 = Math.min(24, -22 + (i + 1) * STRIPE_W);
    flat(x1 - x0, 32, grassColor((x0 + x1) / 2, 0), (x0 + x1) / 2, 0, 0);
  }

  /* white lines, as geometry so they stay sharp up close */
  const paint = new THREE.MeshLambertMaterial({ color: '#f6f6ec', polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const line = (geo, x, z) => { geo.rotateX(-Math.PI / 2); const m = new THREE.Mesh(geo, paint); m.position.set(x, .012, z); m.receiveShadow = true; scene.add(m); };
  const T = .13, bar = (x0, z0, x1, z1) => line(new THREE.PlaneGeometry(Math.abs(x1 - x0) + T, Math.abs(z1 - z0) + T), (x0 + x1) / 2, (z0 + z1) / 2);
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
    sheet([[1.9, 0, -3], [1.9, 0, 3], [.9, 3.6, 3], [.9, 3.6, -3]], 20, 12);
    sheet([[0, 3.6, -3], [0, 3.6, 3], [.9, 3.6, 3], [.9, 3.6, -3]], 20, 3);
    for (const z of [-3, 3]) sheet([[0, 0, z], [1.9, 0, z], [.9, 3.6, z], [0, 3.6, z]], 5, 12);
  }
  for (const x of [-hw, hw]) for (const z of [-hh, hh]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, 2.2, 8), white); pole.position.set(x, 1.1, z); pole.castShadow = true;
    const flag = new THREE.Mesh(new THREE.PlaneGeometry(.75, .5), new THREE.MeshLambertMaterial({ color: '#e2321f', side: THREE.DoubleSide })); flag.position.set(x + .38, 1.92, z); flag.castShadow = true;
    scene.add(pole, flag);
  }

  /* advertising boards carry his name round the ground */
  const board = makeTexture(2048, 128, (g, w, h) => {
    [['#e2321f', '#fbfaf2'], ['#fbfaf2', '#e2321f']].forEach(([bg, fg], i) => {
      g.fillStyle = bg; g.fillRect(i * w / 2, 0, w / 2, h);
      g.fillStyle = fg; g.font = '800 84px Saira, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText('Agathian Balasubramaniam', i * w / 2 + w / 4, h / 2 + 6, w / 2 - 70);
    });
  });
  board.wrapS = THREE.RepeatWrapping;
  const boards = (len, x, z, ry) => {
    const t = board.clone(); t.repeat.x = Math.round(len / 18) || 1; t.needsUpdate = true;
    const m = new THREE.Mesh(new THREE.BoxGeometry(len, 1.05, .16), new THREE.MeshLambertMaterial({ map: t }));
    m.position.set(x, .53, z); m.rotation.y = ry; m.castShadow = m.receiveShadow = true; scene.add(m);
  };
  boards(50, 0, -16.6, 0); boards(50, 0, 16.6, Math.PI); boards(32, -25.4, 0, Math.PI / 2); boards(32, 25.4, 0, -Math.PI / 2);

  /* a bowl of stands: each row is a rounded rectangle, a little wider and higher than the last */
  const ROWS = 15, N = 240;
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
  strip(loop(-1.2), .04, loop(0), .04, '#9a9c98'); strip(loop(0), .04, loop(0), stepY(0), '#d9d8cf');
  const seats = [];
  for (let i = 0; i < ROWS; i++) {
    const a = loop(i), b = loop(i + 1);
    strip(a, stepY(i), b, stepY(i), '#b4392b'); strip(b, stepY(i), b, stepY(i + 1), '#8e2c22');
    const mid = loop(i + .5);
    for (let k = 0; k < N; k++) for (let s = 0; s < 2; s++) if (rand() < .86) {
      const u = (s + .25 + rand() * .3) / 2, p = mid[k], n = mid[k + 1];
      if (k % 20 === 0) continue; /* aisles */
      seats.push([p[0] + (n[0] - p[0]) * u, stepY(i), p[1] + (n[1] - p[1]) * u]);
    }
  }
  strip(loop(ROWS), stepY(ROWS), loop(ROWS), stepY(ROWS) + 1.6, '#e8e6dc');
  strip(loop(ROWS), stepY(ROWS) + 1.6, loop(ROWS + 1.4), stepY(ROWS) + 1.6, '#f4f2ea');
  strip(loop(ROWS + 1.4), -.03, loop(ROWS + 1.4), stepY(ROWS) + 1.6, '#c9c7bd');
  const bowl = new THREE.BufferGeometry();
  bowl.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); bowl.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); bowl.setIndex(idx);
  const bowlGeo = bowl.toNonIndexed(); bowlGeo.computeVertexNormals();
  scene.add(new THREE.Mesh(bowlGeo, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })));
  const around = new THREE.Mesh(new THREE.PlaneGeometry(500, 500).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: '#8f9b86' })); around.position.y = -.06; scene.add(around);

  /* crowd: a body and a head per seat */
  const shirts = ['#e2321f', '#e2321f', '#c22a1a', '#fbfaf2', '#fbfaf2', '#f2b632', '#2c4a7c', '#51545a', '#e98a7c'].map(c => new THREE.Color(c));
  const skins = ['#8a5434', '#c98b62', '#dba67f', '#6f4329'].map(c => new THREE.Color(c));
  const bodies = new THREE.InstancedMesh(new THREE.CylinderGeometry(.17, .23, .75, 6), new THREE.MeshLambertMaterial(), seats.length);
  const heads = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.15, 1), new THREE.MeshLambertMaterial(), seats.length);
  const m = new THREE.Matrix4();
  seats.forEach((s, i) => {
    const up = rand() * .22;
    bodies.setMatrixAt(i, m.makeTranslation(s[0], s[1] + .37 + up, s[2])); bodies.setColorAt(i, shirts[rand() * shirts.length | 0]);
    heads.setMatrixAt(i, m.makeTranslation(s[0], s[1] + .88 + up, s[2])); heads.setColorAt(i, skins[rand() * skins.length | 0]);
  });
  bodies.frustumCulled = heads.frustumCulled = false; scene.add(bodies, heads);

  /* floodlight towers */
  const steel = new THREE.MeshLambertMaterial({ color: '#e8e6dc' }), lamp = new THREE.MeshBasicMaterial({ color: '#fffbe6' });
  for (const x of [-1, 1]) for (const z of [-1, 1]) {
    const t = new THREE.Group(); t.position.set(x * 40, 0, z * 31); t.lookAt(0, 0, 0); scene.add(t);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(.35, .6, 26, 8), steel); mast.position.y = 13; t.add(mast);
    const rack = new THREE.Mesh(new THREE.BoxGeometry(7, 4, .5), steel); rack.position.set(0, 27, 0); rack.rotation.x = .35; t.add(rack);
    for (let i = 0; i < 15; i++) { const l = new THREE.Mesh(new THREE.CircleGeometry(.5, 14), lamp); l.position.set(-2.7 + (i % 5) * 1.35, -1.25 + (i / 5 | 0) * 1.25, .27); rack.add(l); }
  }

  /* late-afternoon sky and sun */
  const sky = new THREE.Mesh(new THREE.SphereGeometry(300, 24, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec3 p;void main(){float h=clamp(p.y*1.6,0.,1.);vec3 c=mix(vec3(1.,.86,.66),vec3(.52,.74,.89),smoothstep(0.,.45,h));c=mix(c,vec3(.23,.5,.77),smoothstep(.35,1.,h));gl_FragColor=vec4(c,1.);}'
  }));
  scene.add(sky);
  scene.add(new THREE.HemisphereLight('#dcecff', '#7f9a55', 1.5));
  const sun = new THREE.DirectionalLight('#ffe2b0', 3.3);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03;
  scene.add(sun, sun.target);
  const SUN = new THREE.Vector3(-.62, .62, .72).normalize();

  /* blades of grass that follow the camera's subject, only worth drawing up close */
  const B = 24000, bladeGeo = new THREE.BufferGeometry();
  bladeGeo.setAttribute('position', new THREE.Float32BufferAttribute([-.02, 0, 0, .02, 0, 0, .02, 1, .012, .02, 0, 0, -.02, 0, 0, .02, 1, .012], 3));
  bladeGeo.setAttribute('normal', new THREE.Float32BufferAttribute(Array(6).fill([0, 1, 0]).flat(), 3));
  const blades = new THREE.InstancedMesh(bladeGeo, new THREE.MeshLambertMaterial(), B);
  blades.frustumCulled = false; blades.visible = false; blades.receiveShadow = true; scene.add(blades);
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
    aimSun(x, z, size) {
      sun.target.position.set(x, 0, z); sun.position.set(x, 0, z).addScaledVector(SUN, 60);
      const c = sun.shadow.camera; c.left = c.bottom = -size; c.right = c.top = size; c.near = 1; c.far = 140; c.updateProjectionMatrix();
    }
  };
}
