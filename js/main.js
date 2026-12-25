(() => {
  const $ = id => document.getElementById(id), root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas: $('game'), antialias: true }); }
  catch (e) { $('fallback').hidden = false; $('skip').hidden = true; return; }
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = .92;

  const scene = new THREE.Scene(); scene.fog = new THREE.Fog('#f3dcb6', 60, 220);
  const camera = new THREE.PerspectiveCamera(32, 1, .3, 700);
  const BALL = .22;
  let stadium, ball, squad = [], others = [], words = [], W = 1, H = 1, tall = false, now = 0;

  /* The camera orbits a target. p: 0 looks straight down, 1.5 is eye level. sx, sy push the subject off centre. */
  const rig = { x: 0, y: 0, z: 0, r: 60, p: .2, a: 0, f: 32, sx: 0, sy: 0 };
  const st = { mode: 'intro', at: null, hover: null, spin: null, focus: [0, 0], big: 1, drift: 0 };
  const V = () => new THREE.Vector3();

  /* ---------- timing: starting a new sequence drops whatever was running ---------- */
  let jobs = [], run = 0;
  const ease = {
    io: t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2, out: t => 1 - (1 - t) ** 3, in: t => t * t, lin: t => t,
    sine: t => .5 - Math.cos(Math.PI * t) / 2
  };
  const tween = (dur, fn, e = ease.io) => new Promise(done => jobs.push({ t: 0, dur: Math.max(dur, 1e-4), fn, e, done }));
  const wait = d => tween(d, () => {});
  const fresh = () => { jobs = []; return ++run; };
  const mix = (a, b, t) => a + (b - a) * t;
  const moveRig = (to, dur, e) => { const from = { ...rig }; return tween(dur, t => { for (const k in to) rig[k] = mix(from[k], to[k], t); }, e); };

  /* ---------- views ---------- */
  const TAN = Math.tan(16 * Math.PI / 180);
  const fit = (w, h) => Math.max(h / 2 / TAN, w / 2 / (TAN * W / H));
  const topView = () => tall
    ? { x: 0, y: 0, z: 0, r: fit(33, 52), p: .16, a: Math.PI / 2, f: 32, sx: 0, sy: .01 }
    : { x: 0, y: 0, z: 0, r: fit(48, 34.5), p: .24, a: 0, f: 32, sx: 0, sy: 0 };
  const closeView = s => ({ x: s.x, y: tall ? 1.35 : 1.42, z: s.z, r: tall ? 12.8 : 7.4, p: 1.47, a: s.turn, f: 32, sx: tall ? 0 : .2, sy: tall ? .175 : 0 });

  /* ---------- ball ---------- */
  const last = V(), axis = V(), step = V();
  function placeBall(x, y, z) { ball.position.set(x, y + BALL * ball.scale.x / BALL, z); }
  function roll(dt) {
    step.subVectors(ball.position, last); const d = Math.hypot(step.x, step.z);
    if (d > 1e-5) { axis.set(step.z / d, 0, -step.x / d); ball.rotateOnWorldAxis(axis, d / ball.scale.x); }
    if (st.spin) ball.rotateOnWorldAxis(st.spin.axis, st.spin.speed * dt);
    last.copy(ball.position);
  }
  const footSpot = (p, yaw) => { /* where the ball sits under that player's right foot */
    const s = p.root.scale.x, lx = -.13 * s, lz = .385 * s;
    return [p.root.position.x + lx * Math.cos(yaw) + lz * Math.sin(yaw), p.root.position.z - lx * Math.sin(yaw) + lz * Math.cos(yaw)];
  };

  /* ---------- the name, painted on the grass one line at a time ---------- */
  function buildWords() {
    const rows = [{ text: NAME[0], z: -2.1 }, { text: NAME[1], z: 2.1 }];
    words = rows.map(({ text, z }) => {
      const w = 26, h = 4.1, cw = 2048, ch = Math.round(cw * h / w), r = seeded(text.length * 77);
      let ink = 1;
      const tex = makeTexture(cw, ch, g => {
        g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '300px "Saira Stencil One", sans-serif';
        const m = g.measureText(text).width, sx = Math.min((cw - 24) / m, 1.12); ink = m * sx / cw;
        g.save(); g.translate(cw / 2, ch / 2 + 16); g.scale(sx, 1); g.fillText(text, 0, 0); g.restore();
        g.globalCompositeOperation = 'destination-out'; /* grass showing through the paint */
        for (let i = 0; i < 9000; i++) { g.globalAlpha = r() * .5; g.fillRect(r() * cw, r() * ch, 1 + r() * 2, 2 + r() * 7); }
      });
      const geo = new THREE.PlaneGeometry(w, h); geo.rotateX(-Math.PI / 2); geo.translate(w / 2, 0, 0);
      const mesh = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: tex, transparent: true, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
      mesh.position.set(-w / 2, .02, z); mesh.receiveShadow = true; scene.add(mesh);
      const half = w * ink / 2;
      return { mesh, z, x0: -half, x1: half, show(p) { const u = Math.max(.0001, (mix(-half, half, p) + w / 2) / w); mesh.visible = p > 0; mesh.scale.x = u; tex.repeat.x = u; }, fade(o) { mesh.material.opacity = o; mesh.visible = o > 0; } };
    });
  }

  /* ---------- sequences ---------- */
  function setMode(m) { st.mode = m; root.classList.toggle('play', m === 'play'); root.classList.toggle('close', m === 'close'); $('skip').hidden = m !== 'intro'; $('replay').hidden = m === 'intro'; }
  const everyone = () => [...squad, ...others];
  function lineUp(show) { for (const p of everyone()) { p.root.visible = show; p.root.position.set(p.home.x, 0, p.home.z); p.goal.run = p.pose.run = 0; p.goal.onBall = p.goal.arms = 0; p.wantYaw = Math.atan2(-p.home.x, -p.home.z); if (show) p.yaw = p.wantYaw; } }

  async function intro() {
    const me = fresh(), on = () => me === run;
    setMode('intro'); lineUp(false); st.at = null; st.focus = [0, 0]; st.drift = 0; $('panel').hidden = true;
    words.forEach(w => { w.show(0); w.fade(1); w.mesh.visible = false; });
    if (calm) { await wait(.05); return on() && kickOff(true); }

    /* 1. the ball comes at you */
    ball.scale.setScalar(.42); st.spin = null; stadium.plantGrass(0, 5);
    Object.assign(rig, { x: 0, y: 1.25, z: 5, r: 6.2, p: 1.53, a: 0, f: 38, sx: 0, sy: 0 });
    const hop = [[-5, 9, -30], [1.6, 0, -9], [.7, 0, -.5], [0, .62, tall ? 7.9 : 9.2]], peak = [5.5, 3.1, 1.3], secs = [.95, .7, .62];
    placeBall(...hop[0]); last.copy(ball.position);
    for (let i = 0; i < 3; i++) {
      const [x0, y0, z0] = hop[i], [x1, y1, z1] = hop[i + 1];
      await tween(secs[i], t => placeBall(mix(x0, x1, t), mix(y0, y1, t) + 4 * t * (1 - t) * peak[i] * (i ? 1 : .35), mix(z0, z1, t)), ease.lin);
    }
    st.spin = { axis: new THREE.Vector3(.25, 1, 0).normalize(), speed: 5 };
    const y1 = .62; moveRig({ r: 5.8 }, .9, ease.out);
    await tween(.8, t => placeBall(0, y1 + Math.sin(Math.PI * t) * .12, hop[3][2]), ease.lin);

    /* 2. it rolls across the grass and writes the name */
    st.spin = null;
    const [a, b] = words, nameR = tall ? fit(29, 20) : fit(33, 17);
    moveRig({ x: 0, y: 0, z: 0, r: nameR, p: .3, f: 32 }, 1.35);
    const s = [ball.position.x, ball.position.z];
    await tween(1.05, t => { const q = 1 - t; ball.scale.setScalar(mix(.42, .55, t)); placeBall(q * q * s[0] + 2 * q * t * -13 + t * t * a.x0, y1 * q * q, q * q * s[1] + 2 * q * t * 7 + t * t * a.z); }, ease.sine);
    const write = w => tween(w === a ? .85 : 1.2, t => { w.show(t); placeBall(mix(w.x0, w.x1, t), 0, w.z + Math.sin(t * 22) * .5); }, ease.sine);
    await write(a);
    await tween(.6, t => { const q = 1 - t; placeBall(q * q * q * a.x1 + 3 * q * q * t * (a.x1 + 5) + 3 * q * t * t * (b.x0 - 5) + t * t * t * b.x0, Math.sin(Math.PI * t) * 2.2, mix(a.z, b.z, t)); }, ease.sine);
    await write(b);

    /* 3. it comes back to the centre spot and spins */
    const e = [ball.position.x, ball.position.z];
    await tween(.8, t => placeBall(mix(e[0], 0, t), Math.sin(Math.PI * t) * 1.6, mix(e[1], 0, t) + Math.sin(Math.PI * t) * 6), ease.sine);
    st.spin = { axis: new THREE.Vector3(0, 1, 0), speed: 13 };
    await wait(.7);
    if (on()) kickOff();
  }

  /* camera lifts to the top view while both teams run on */
  async function kickOff(cut) {
    const me = fresh(); lineUp(true); st.at = null;
    words.forEach(w => { if (!w.mesh.visible) w.fade(0); });
    const top = topView();
    if (cut) { Object.assign(rig, top); words.forEach(w => w.fade(0)); placeBall(0, 0, 0); last.copy(ball.position); st.spin = null; return setMode('play'); }
    const from = ball.position.clone(); st.spin = st.spin || { axis: new THREE.Vector3(0, 1, 0), speed: 13 };
    tween(.7, t => placeBall(mix(from.x, 0, t), Math.sin(Math.PI * t) * (from.length() > 1 ? 1.5 : 0), mix(from.z, 0, t)), ease.sine);
    moveRig(top, 2.1);
    const o0 = words[0].mesh.visible ? words[0].mesh.material.opacity : 0; tween(1.1, t => words.forEach(w => w.fade(o0 * (1 - t))));
    everyone().forEach((p, i) => {
      const side = i % 2 ? 1 : -1, x = p.home.x * .55, z = side * 19, d = 1.5 + (i % 4) * .13;
      p.root.position.set(x, 0, z); p.yaw = p.wantYaw = Math.atan2(p.home.x - x, p.home.z - z); p.goal.run = p.pose.run = 1;
      tween(d, t => p.root.position.set(mix(x, p.home.x, t), 0, mix(z, p.home.z, t)), ease.out).then(() => { p.goal.run = 0; p.wantYaw = Math.atan2(-p.home.x, -p.home.z); });
    });
    await wait(1.75); if (me !== run) return;
    setMode('play');
    const sp = st.spin; await tween(.9, t => { sp.speed = 13 * (1 - t); }, ease.out); st.spin = null;
  }

  function tidy() { /* leave nobody half way through a run-on */
    st.spin = null; words.forEach(w => w.fade(0));
    for (const p of everyone()) { p.root.visible = true; p.root.position.set(p.home.x, 0, p.home.z); p.goal.run = 0; p.goal.onBall = p.goal.arms = 0; }
  }
  const angleTo = (p, x, z) => Math.atan2(x - p.root.position.x, z - p.root.position.z);

  /* pass to a player, then swing from overhead down to their face */
  async function passTo(i) {
    const me = fresh(), on = () => me === run, p = squad[i], s = p.home, wasClose = st.mode === 'close', from = st.at;
    setMode('pass'); tidy(); st.at = p; st.hover = null; st.drift = 0;
    fillPanel(i);
    const close = closeView(s), final = s.turn - .12;
    if (calm) { p.goal.onBall = p.goal.arms = 1; p.yaw = p.wantYaw = final; Object.assign(rig, close); p.root.scale.setScalar(1.6); placeBall(...spot(p, final)); return arrive(p); }
    if (wasClose) { moveRig(topView(), 1.25); await wait(.95); if (!on()) return; }

    const b0 = ball.position.clone(), g0 = b0.y - ball.scale.x;
    const dir = Math.atan2(b0.x - s.x, b0.z - s.z); p.wantYaw = dir;
    if (from && from !== p) { from.wantYaw = angleTo(from, s.x, s.z); }
    for (const q of everyone()) if (q !== p && q !== from) q.wantYaw = angleTo(q, s.x, s.z);
    const reach = Math.hypot(b0.x - s.x, b0.z - s.z), secs = Math.min(1.25, .55 + reach * .035), loft = reach > 9 ? reach * .13 : 0;
    const bend = (s.z > b0.z ? 1 : -1) * Math.min(2.4, reach * .13), nx = -(s.z - b0.z) / (reach || 1), nz = (s.x - b0.x) / (reach || 1);
    const tx = s.x + Math.sin(dir) * .85, tz = s.z + Math.cos(dir) * .85;
    stadium.plantGrass(s.x, s.z);
    const pass = tween(secs, t => { const c = Math.sin(Math.PI * t); placeBall(mix(b0.x, tx, t) + nx * c * bend, mix(g0, 0, t) + c * loft, mix(b0.z, tz, t) + nz * c * bend); }, t => 1 - (1 - t) ** 1.7);
    moveRig({ x: s.x * .35, z: s.z * .35, r: topView().r * .82 }, secs, ease.sine);
    await pass; if (!on()) return;

    /* the swoop: distance closes faster than the tilt, so you turn round the player as you land */
    const r0 = { ...rig }, spin = s.turn > 0 ? 1 : -1, over = close.a - r0.a;
    p.wantYaw = final; p.goal.onBall = p.goal.arms = 1;
    const f0 = [ball.position.x, ball.position.z];
    tween(.9, t => { const [x, , z] = spot(p, final); placeBall(mix(f0[0], x, t), 0, mix(f0[1], z, t)); }, ease.sine);
    tween(1.9, t => {
      const near = ease.out(Math.min(1, t * 1.02));
      for (const k of ['x', 'y', 'z']) rig[k] = mix(r0[k], close[k], near);
      rig.r = Math.exp(mix(Math.log(r0.r), Math.log(close.r), t)); rig.p = mix(r0.p, close.p, ease.io(t));
      rig.a = r0.a + over * t - spin * Math.sin(Math.PI * t) * 1.15; rig.f = mix(r0.f, close.f, t); rig.sx = mix(r0.sx, close.sx, t); rig.sy = mix(r0.sy, close.sy, t);
    }, ease.sine);
    await wait(1.45); if (on()) arrive(p);
  }
  const spot = (p, yaw) => { const [x, z] = footSpot({ root: { position: p.root.position, scale: { x: 1.6 } } }, yaw); return [x, 0, z]; };
  function arrive() { st.focus = [st.at.home.x, st.at.home.z]; $('panel').hidden = false; void $('panel').offsetWidth; setMode('close'); $('panel-title').focus({ preventScroll: true }); }

  async function back() {
    const p = st.at, me = fresh(); if (!p) return;
    setMode('pass'); p.goal.onBall = p.goal.arms = 0; st.drift = 0;
    const top = topView();
    if (calm) Object.assign(rig, top);
    else { const r0 = { ...rig }; await tween(1.5, t => { for (const k in top) rig[k] = k === 'r' ? Math.exp(mix(Math.log(r0.r), Math.log(top.r), t)) : mix(r0[k], top[k], t); }, ease.sine); }
    if (me !== run) return;
    setMode('play'); $('panel').hidden = true; p.tag.focus({ preventScroll: true });
  }

  function fillPanel(i) {
    $('panel-title').textContent = SECTIONS[i].title; $('panel-content').innerHTML = SECTIONS[i].html; $('panel-body').scrollTop = 0;
    const n = (i + 1) % SECTIONS.length; $('next').textContent = 'Pass to ' + SECTIONS[n].title.toLowerCase(); $('next').onclick = () => passTo(n);
  }

  /* ---------- frame ---------- */
  const v = V();
  function frame(dt) {
    now += dt;
    for (const j of [...jobs]) { if (!jobs.includes(j)) continue; j.t = Math.min(1, j.t + dt / j.dur); j.fn(j.e(j.t)); if (j.t >= 1) { jobs = jobs.filter(k => k !== j); j.done(); } }
    const high = 1 - THREE.MathUtils.smoothstep(rig.p, .3, 1.2); /* 1 overhead, 0 at eye level */
    if (st.mode === 'close' && !calm) st.drift += dt;
    const a = rig.a + Math.sin(st.drift * .35) * .09;

    v.set(Math.sin(rig.p) * Math.sin(a), Math.cos(rig.p), Math.sin(rig.p) * Math.cos(a)).multiplyScalar(rig.r);
    camera.position.set(rig.x + v.x, rig.y + v.y, rig.z + v.z); camera.lookAt(rig.x, rig.y, rig.z);
    camera.fov = rig.f; camera.aspect = W / H; camera.setViewOffset(W, H, rig.sx * W, rig.sy * H, W, H); camera.updateMatrixWorld();
    scene.fog.near = rig.r + mix(9, 25, high); scene.fog.far = rig.r + mix(78, 230, high); stadium.sky.position.copy(camera.position);

    const grow = tall ? 1.75 : 1.45;
    for (const p of squad) p.ring.visible = p.root.visible;
    for (const p of everyone()) if (p.root.visible) {
      const want = 1.6 * mix(1, grow, high) * (p.lift = mix(p.lift || 1, p === st.hover ? 1.12 : 1, 1 - Math.exp(-dt * 12)));
      p.root.scale.setScalar(want); p.update(dt, now);
      p.body.visible = p === st.at || camera.position.distanceTo(p.root.position) > 4.6; /* never let anyone block the shot */
      if (p.ring) { const m = p.ring.material, hot = p === st.hover || p === st.at && st.mode === 'pass'; p.ring.position.set(p.root.position.x, .03, p.root.position.z); p.ring.scale.setScalar(want / 1.6 * (hot ? 1.12 + Math.sin(now * 7) * .05 : 1)); m.opacity = high * (hot ? 1 : .8); p.ring.visible = m.opacity > .01; }
    }
    if (st.mode !== 'intro') { const y = ball.position.y - ball.scale.x; ball.scale.setScalar(mix(ball.scale.x, BALL * mix(1, tall ? 2.4 : 1.9, high), 1 - Math.exp(-dt * 9))); ball.position.y = y + ball.scale.x; }
    roll(dt);
    stadium.blades.visible = rig.r < 24; stadium.aimSun(rig.x, rig.z, Math.min(32, Math.max(5, rig.r * .75)));

    if (st.mode === 'play') for (const p of squad) { /* hang each name tag just below its player */
      v.set(p.root.position.x, 0, p.root.position.z).project(camera);
      const px = (v.x + 1) / 2 * W, py = (1 - v.y) / 2 * H, off = (tall ? 1.35 : 1.45) * H / (2 * TAN * rig.r), w = p.tag.offsetWidth;
      p.tag.style.transform = `translate(${Math.min(W - w - 4, Math.max(4, px - w / 2)).toFixed(1)}px,${(py + off - 6).toFixed(1)}px)`;
    }
    renderer.render(scene, camera);
  }

  function resize() {
    W = innerWidth; H = innerHeight; tall = W / H < .9;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.setSize(W, H, false);
    if (st.mode === 'play') Object.assign(rig, topView()); if (st.mode === 'close') Object.assign(rig, closeView(st.at.home));
  }

  /* ---------- start ---------- */
  async function boot() {
    const fonts = document.fonts ? Promise.all(['300px "Saira Stencil One"', '800 80px Saira'].map(f => document.fonts.load(f))) : 0;
    await Promise.race([fonts, new Promise(r => setTimeout(r, 2500))]).catch(() => {});
    stadium = buildStadium(scene); ball = makeBall(); ball.scale.setScalar(BALL); scene.add(ball); buildWords();

    const add = (o, home) => { const p = new Player(o); p.home = home; scene.add(p.root); return p; };
    squad = SECTIONS.map((s, i) => {
      const p = add({ kit: s.look.keeper ? 'keeper' : 'home', number: s.number, look: s.look }, s);
      p.ring = new THREE.Mesh(new THREE.RingGeometry(1.02, 1.17, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#fbfaf2', transparent: true, depthWrite: false })); scene.add(p.ring);
      p.hit = new THREE.Mesh(new THREE.CylinderGeometry(.9, .9, 2, 10), new THREE.MeshBasicMaterial()); p.hit.position.y = 1; p.hit.visible = false; p.hit.userData.i = i; p.root.add(p.hit);
      const b = p.tag = document.createElement('button'), t = document.createElement('span'); b.type = 'button'; t.textContent = s.title; b.append(t);
      b.onclick = () => passTo(i); b.onpointerenter = b.onfocus = () => { st.hover = p; }; b.onpointerleave = b.onblur = () => { st.hover = null; }; $('squad').append(b);
      return p;
    });
    const skins = ['#8a5434', '#c98b62', '#dba67f', '#6f4329'];
    others = OPPONENTS.map(([x, z], i) => add({ kit: 'away', number: [5, 6, 3, 11, 2, 12][i % 6], look: { skin: skins[i % 4], hair: '#1a120d', style: ['crop', 'high'][i % 2], arms: 'rest' } }, { x, z }));

    const ray = new THREE.Raycaster(), pt = new THREE.Vector2();
    const pick = e => { if (st.mode !== 'play') return -1; pt.set(e.clientX / W * 2 - 1, 1 - e.clientY / H * 2); ray.setFromCamera(pt, camera); const h = ray.intersectObjects(squad.map(p => p.hit))[0]; return h ? h.object.userData.i : -1; };
    const c = $('game');
    c.onpointermove = e => { const i = pick(e); st.hover = squad[i] || null; c.style.cursor = i < 0 ? '' : 'pointer'; squad.forEach((p, k) => p.tag.classList.toggle('on', k === i)); };
    c.onclick = e => { const i = pick(e); if (i >= 0) { c.style.cursor = ''; squad.forEach(p => p.tag.classList.remove('on')); passTo(i); } };
    $('skip').onclick = () => { tidy(); kickOff(true); }; $('replay').onclick = intro; $('back').onclick = back;
    addEventListener('keydown', e => { if (e.key === 'Escape') st.mode === 'close' ? back() : st.mode === 'intro' && $('skip').click(); });
    addEventListener('resize', resize); resize(); intro();

    let t0 = performance.now();
    renderer.setAnimationLoop(() => { const t = performance.now(), dt = Math.min(.05, (t - t0) / 1000); t0 = t; frame(dt); });
  }
  boot();
})();
