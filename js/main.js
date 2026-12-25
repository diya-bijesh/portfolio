(() => {
  const $ = id => document.getElementById(id), root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas: $('game'), antialias: true }); }
  catch (e) { $('fallback').hidden = false; $('skip').hidden = true; return; }
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene(); scene.fog = new THREE.Fog('#050a1c', 60, 220);
  const camera = new THREE.PerspectiveCamera(32, 1, .3, 700);
  const BALL = .22;
  let stadium, screen, ball, squad = [], others = [], mates = [], spots = [], title, veil, W = 1, H = 1, tall = false, now = 0;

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
    ? { x: 0, y: 0, z: 0, r: fit(33, H / W < 1.95 ? 78 : 68), p: .16, a: Math.PI / 2, f: 32, sx: 0, sy: .01 }
    : { x: 0, y: 0, z: 0, r: fit(48, 34.5), p: .24, a: 0, f: 32, sx: 0, sy: 0 };
  /* after a goal the scorer runs here and turns to the camera, with the goal behind him and the ball in the net */
  const HERO = { x: 17.2, z: .1 }, NET = { x: 23, z: -2 };
  const closeView = s => s.goal
    ? { x: HERO.x, y: 1.75, z: HERO.z, r: tall ? 11.4 : 6.3, p: 1.57, a: s.turn, f: 34, sx: tall ? 0 : .2, sy: tall ? .18 : 0 }
    : s.look.ball === 'feet' /* whole figure when the ball is under his boot, thighs up when he holds it */
    ? { x: s.x, y: tall ? 1.5 : 1.5, z: s.z, r: tall ? 10.4 : 5.9, p: 1.555, a: s.turn, f: 34, sx: tall ? 0 : .21, sy: tall ? .205 : 0 }
    : { x: s.x, y: tall ? 2.0 : 2.04, z: s.z, r: tall ? 5.9 : 3.75, p: 1.54, a: s.turn, f: 34, sx: tall ? 0 : .21, sy: tall ? .2 : 0 };

  /* ---------- ball ---------- */
  const last = V(), axis = V(), step = V();
  function placeBall(x, y, z) { ball.position.set(x, y + BALL * ball.scale.x / BALL, z); }
  function roll(dt) {
    step.subVectors(ball.position, last); const d = Math.hypot(step.x, step.z);
    if (d > 1e-5) { axis.set(step.z / d, 0, -step.x / d); ball.rotateOnWorldAxis(axis, d / ball.scale.x); }
    if (st.spin) ball.rotateOnWorldAxis(st.spin.axis, st.spin.speed * dt);
    last.copy(ball.position);
  }

  /* ---------- the opening: an almost black screen with the name written on it ----------
     Layer 1 is drawn after everything else, so the ball and the name stay bright on the black. */
  function buildTitle() {
    veil = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
      blending: THREE.CustomBlending, depthTest: false, depthWrite: false, uniforms: { o: { value: 0 }, full: { value: 0 } },
      vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: 'uniform float o,full;void main(){gl_FragColor=vec4(.0012,.0022,.003,mix(.99,1.,full)*o);}'
    }));
    veil.frustumCulled = false; veil.renderOrder = -1; /* first, so the ball lands on top of it */ veil.visible = false; veil.layers.set(1); scene.add(veil);

    const cw = 2048, ch = 440, holder = new THREE.Group(); scene.add(holder);
    const font = px => px + 'px "Saira Stencil One", sans-serif', probe = makeCanvas(8, 8, () => {}).getContext('2d'); probe.font = font(100);
    const base = 100 * (cw - 60) / probe.measureText(INTRO_NAME[1]).width, sizes = [Math.min(base * 1.5, 100 * (cw - 60) / probe.measureText(INTRO_NAME[0]).width), base];
    const rows = INTRO_NAME.map((text, n) => {
      const row = {}, tex = makeTexture(cw, ch, g => {
        g.textAlign = 'center'; g.font = font(sizes[n]);
        const m = g.measureText(text), up = m.actualBoundingBoxAscent, y = ch / 2 + up / 2; row.ink = m.width / cw; row.cap = up / cw;
        const fill = g.createLinearGradient(0, y - up, 0, y); fill.addColorStop(0, '#ffffff'); fill.addColorStop(.6, '#ffffff'); fill.addColorStop(1, '#a9e0b8');
        g.fillStyle = fill; g.fillText(text, cw / 2, y);
      });
      const mesh = row.mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, ch / cw).translate(.5, 0, 0), new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(3, 3, 3), transparent: true, depthWrite: false, fog: false }));
      mesh.layers.set(1); mesh.renderOrder = 2; mesh.visible = false; mesh.position.x = -.5; holder.add(mesh);
      row.show = p => { const u = Math.max(.0001, .5 + row.ink * (p - .5)); mesh.visible = p > 0; mesh.scale.x = u; tex.repeat.x = u; };
      return row;
    });
    title = {
      far: 8, rows, edge: 0, h: 1,
      place() { /* square to the camera, sized to the screen */
        aimCamera(); const vh = 2 * this.far * Math.tan(rig.f * Math.PI / 360), vw = vh * W / H, w = Math.min(vw * (tall ? .94 : .8), vh * 1.75);
        holder.position.copy(camera.position); holder.quaternion.copy(camera.quaternion); holder.translateZ(-this.far); holder.scale.setScalar(w); this.edge = vw / 2;
        const [a, b] = rows, gap = b.cap * .5, full = a.cap + gap + b.cap; a.mesh.position.y = full / 2 - a.cap / 2; b.mesh.position.y = -full / 2 + b.cap / 2;
        for (const r of rows) { r.x1 = w * r.ink / 2; r.x0 = -r.x1; r.y = r.mesh.position.y * w; r.h = r.cap * w; r.show(0); r.mesh.material.opacity = 1; }
        holder.updateMatrixWorld();
      },
      at(x, y, near) { return new THREE.Vector3(x, y, near).applyQuaternion(holder.quaternion).add(holder.position); },
      fade(o) { for (const r of rows) { r.mesh.material.opacity = o; if (o <= 0) r.mesh.visible = false; } }
    };
  }
  const dark = (o, full = 0) => { veil.material.uniforms.o.value = o; veil.material.uniforms.full.value = full; veil.visible = o > 0; };

  const TAG = { wide: { x: 21.6, z: 2.6 }, tall: { x: 22.2, z: 0 } }; /* where the goal's name hangs */
  const REST = { hold: 0, feet: 0, run: 0, close: 0 }, star = p => ({ hold: p.feet ? 0 : 1, feet: p.feet ? 1 : 0, run: 0, close: 1 });
  const faceUp = (p, x, z) => Math.atan2(x - p.home.x, z - p.home.z); /* everyone watches the ball */

  /* ---------- the other team: they chase the ball, then drop back when you return to the pitch ---------- */
  function chase(target) {
    if (calm) return;
    const field = others.filter(p => !p.keeper).sort((a, b) => Math.hypot(a.root.position.x - target.x, a.root.position.z - target.z) - Math.hypot(b.root.position.x - target.x, b.root.position.z - target.z));
    field.forEach((p, i) => {
      const from = i < 2 ? p.root.position : p.home, dx = target.x - from.x, dz = target.z - from.z, d = Math.hypot(dx, dz) || 1;
      /* the nearest two close him down, the rest shift across a few steps */
      const go = i < 2 ? Math.min(d - 2.5 - i * .7, 8.5 - i * 1.5) : Math.min(d - 4.5, 4.6 - i * .4), q = Math.max(0, go) / d;
      let x = from.x + dx * q, z = from.z + dz * q;
      const near = Math.hypot(x - target.x, z - target.z); /* leave a clear view for the close-up camera */
      if (near < 9) { const a = Math.atan2(x - target.x, z - target.z), off = Math.atan2(Math.sin(a - target.turn), Math.cos(a - target.turn)); if (Math.abs(off) < 1) { const b = target.turn + (off < 0 ? -1 : 1) * 1.05; x = target.x + Math.sin(b) * near; z = target.z + Math.cos(b) * near; } }
      p.dest = { x: THREE.MathUtils.clamp(x, -21, 21), z: THREE.MathUtils.clamp(z, -13, 13), wait: .08 + i * .07, pace: 7.6 - i * .35 };
    });
    const k = others.find(p => p.keeper); if (k) k.dest = { x: k.home.x - .5, z: THREE.MathUtils.clamp(target.z * .28, -2.3, 2.3), wait: .15, pace: 3 };
  }
  /* our team: whoever is not getting the ball moves up to support him, each into his own space */
  function support(target, star) {
    if (calm) return;
    const runs = squad.filter(p => p !== star).map((p, i) => {
      const dx = target.x - p.home.x, dz = target.z - p.home.z, d = Math.hypot(dx, dz) || 1, go = THREE.MathUtils.clamp(d * .3, 2.6, 4.6), side = i % 2 ? .55 : -.55;
      return { p, x: p.home.x + (dx / d - dz / d * side) * go + .8, z: p.home.z + (dz / d + dx / d * side) * go };
    });
    const taken = others.filter(p => p.dest).map(p => p.dest), lim = THREE.MathUtils.clamp;
    for (let n = 0; n < 40; n++) for (const r of runs) {
      const shove = (o, gap) => { const ox = r.x - o.x, oz = r.z - o.z, l = Math.hypot(ox, oz) || .01; if (l < gap) { r.x += ox / l * (gap - l) * .6; r.z += oz / l * (gap - l) * .6; } };
      for (const o of runs) if (o !== r) shove(o, 4);
      for (const o of taken) shove(o, 2.6);
      shove(target, 5.5);
      const a = Math.atan2(r.x - target.x, r.z - target.z), off = Math.atan2(Math.sin(a - target.turn), Math.cos(a - target.turn)), l = Math.hypot(r.x - target.x, r.z - target.z);
      if (l < 10 && Math.abs(off) < 1) { const b = a + (off < 0 ? -.12 : .12); r.x = target.x + Math.sin(b) * l; r.z = target.z + Math.cos(b) * l; } /* out of the camera's way */
      if (Math.abs(off) > Math.PI - .85) { const b = a + (off < 0 ? .12 : -.12); r.x = target.x + Math.sin(b) * l; r.z = target.z + Math.cos(b) * l; } /* nor peeking over his shoulder */
      r.x = lim(r.x, -19, 19.5); r.z = lim(r.z, -12.5, 12.5);
    }
    runs.forEach(({ p, x, z }, i) => { p.dest = { x, z, wait: .05 + i * .09, pace: 6.8 - i * .3 }; });
    for (const k of mates) k.dest = { x: k.home.x + 1.2, z: lim(target.z * .25, -2.2, 2.2), wait: .2, pace: 3 };
  }
  const goHome = (p, wait = 0, pace = 7) => { p.dest = { x: p.home.x, z: p.home.z, wait, pace }; };
  const dropBack = () => { others.forEach((p, i) => goHome(p, .1 + i * .06, 5.4)); [...squad, ...mates].forEach(p => away(p) ? goHome(p) : p.dest = null); };
  const away = p => Math.hypot(p.root.position.x - p.home.x, p.root.position.z - p.home.z) > .15;
  function runAbout(dt) {
    for (const p of everyone()) {
      const t = p.dest, at = p.root.position; if (!t) continue;
      if ((t.wait -= dt) > 0) continue;
      const dx = t.x - at.x, dz = t.z - at.z, d = Math.hypot(dx, dz), want = d < .12 ? 0 : Math.min(t.pace, d * 3.2 + .5);
      p.pace = (p.pace || 0) + (want - (p.pace || 0)) * (1 - Math.exp(-dt * 7));
      if (want) {
        let vx = dx / d, vz = dz / d; /* step round anyone in the way */
        for (const q of everyone()) if (q !== p) { const ox = at.x - q.root.position.x, oz = at.z - q.root.position.z, o = Math.hypot(ox, oz); if (o < 1.9 && o > .01) { const push = (1.9 - o) / 1.9 * 1.5; vx += (ox / o - oz / o * .7) * push; vz += (oz / o + ox / o * .7) * push; } }
        const l = Math.hypot(vx, vz) || 1, step = Math.min(p.pace * dt, d); at.x += vx / l * step; at.z += vz / l * step;
        if (p.pace > 1) p.wantYaw = Math.atan2(vx, vz);
      }
      p.goal.run = THREE.MathUtils.clamp((p.pace - .4) / 4.5, 0, 1);
      if (!want && p.pace < .6) p.wantYaw = Math.atan2(ball.position.x - at.x, ball.position.z - at.z); /* arrived: eyes on the ball */
      if (!want && !others.includes(p)) { p.dest = null; p.pace = p.goal.run = 0; p.wantYaw = p === st.star && st.face != null ? st.face : Math.atan2(ball.position.x - at.x, ball.position.z - at.z); }
    }
  }

  /* ---------- sequences ---------- */
  function setMode(m) { ball.layers[m === 'intro' ? 'disable' : 'enable'](2); ball.material.emissiveIntensity = m === 'intro' ? 0 : .32; st.mode = m; root.classList.toggle('play', m === 'play'); root.classList.toggle('close', m === 'close'); $('skip').hidden = m !== 'intro'; $('replay').hidden = m === 'intro'; }
  const everyone = () => [...squad, ...mates, ...others];
  function lineUp(show) { for (const p of everyone()) { p.dest = null; p.pace = 0; p.root.visible = show; p.root.position.set(p.home.x, 0, p.home.z); Object.assign(p.goal, REST); Object.assign(p.pose, REST); p.wantYaw = faceUp(p, 0, 0); if (show) p.yaw = p.wantYaw; } }

  async function intro() {
    const me = fresh(), on = () => me === run;
    setMode('intro'); lineUp(false); st.at = null; st.focus = [0, 0]; st.drift = 0; $('panel').hidden = true; stadium.newMatch();
    dark(0); title.fade(0);
    if (calm) { await wait(.05); return on() && kickOff(true); }

    /* 1. black screen: the ball bounces in from the side */
    const top = topView(); Object.assign(rig, top, { r: top.r * .7 });
    title.place(); dark(1, 1); tween(1.2, t => dark(1, 1 - t), ease.sine);
    const [a, b] = title.rows, R = b.h * .62, go = p => ball.position.copy(p); st.spin = null;
    ball.scale.setScalar(R); go(title.at(-title.edge - R * 3, a.y, R)); last.copy(ball.position); await wait(.35);
    await tween(.95, t => { const x = mix(-title.edge - R * 1.5, a.x0, t), k = t < .6 ? t / .6 : (t - .6) / .4, hgt = t < .6 ? 1.1 : .45; go(title.at(x, a.y - a.h / 2 + R + 4 * k * (1 - k) * hgt * a.h, R)); }, ease.lin);

    /* 2. it writes both lines */
    const write = (r, d) => tween(d, t => { r.show(t); go(title.at(mix(r.x0, r.x1, t), r.y + Math.cos(t * 20) * (r.h / 2 - R * .8) * -1, R)); }, ease.sine);
    await write(a, 1.05); a.show(1);
    const p0 = ball.position.clone(), p1 = title.at(a.x1 + a.h * 1.4, a.y, R * 2), p2 = title.at(b.x0 - a.h * 1.4, b.y, R * 2), p3 = title.at(b.x0, b.y - (b.h / 2 - R * .8), R);
    await tween(.6, t => { const q = 1 - t; ball.position.set(0, 0, 0).addScaledVector(p0, q * q * q).addScaledVector(p1, 3 * q * q * t).addScaledVector(p2, 3 * q * t * t).addScaledVector(p3, t * t * t); }, ease.sine);
    await write(b, 1.35); b.show(1);

    /* 3. it comes to the middle, right up to the screen, and rotates */
    const s0 = ball.position.clone(), big = .42, mid = title.at(0, 0, tall ? 3 : 4.2);
    await tween(.35, t => go(s0.clone().lerp(title.at(b.x1 + R * 2, b.y, R), t)), ease.out);
    const s1 = ball.position.clone(), via = title.at(b.x1 * .8, -b.h * 3.2, 2.6);
    await tween(.8, t => { const q = 1 - t; ball.scale.setScalar(mix(R, big, t)); ball.position.set(0, 0, 0).addScaledVector(s1, q * q).addScaledVector(via, 2 * q * t).addScaledVector(mid, t * t); }, ease.sine);
    const turn = st.spin = { axis: new THREE.Vector3(.2, 1, .15).normalize(), speed: 4 };
    tween(.8, t => title.fade(1 - t), ease.sine);
    await tween(1, t => { turn.speed = mix(4, 15, t); }, ease.sine);

    /* 4. it falls away from you onto the centre spot while the lights come up */
    const R1 = BALL * (tall ? 2.4 : 1.9), spot0 = new THREE.Vector3(0, R1, 0);
    moveRig(top, 2.3, ease.sine); tween(1.9, t => dark(1 - t), ease.sine);
    await tween(1.05, t => { ball.scale.setScalar(mix(big, R1, t)); ball.position.lerpVectors(mid, spot0, t); }, t => t * t * (1.6 - .6 * t));
    turn.axis.set(0, 1, 0);
    for (const [d, y] of [[.5, 5], [.34, 2], [.2, .6]]) await tween(d, t => { ball.position.y = R1 + 4 * t * (1 - t) * y; }, ease.lin);
    await wait(.35);
    if (on()) kickOff();
  }

  /* camera lifts to the top view while both teams run on */
  async function kickOff(cut) {
    const me = fresh(); lineUp(true); st.at = null;
    dark(0); title.fade(0);
    const top = topView();
    if (cut) { Object.assign(rig, top); placeBall(0, 0, 0); last.copy(ball.position); st.spin = null; return setMode('play'); }
    const from = ball.position.clone(); st.spin = st.spin || { axis: new THREE.Vector3(0, 1, 0), speed: 13 };
    tween(.7, t => placeBall(mix(from.x, 0, t), Math.sin(Math.PI * t) * (from.length() > 1 ? 1.5 : 0), mix(from.z, 0, t)), ease.sine);
    moveRig(top, 2.1);
    everyone().forEach((p, i) => {
      const side = i % 2 ? 1 : -1, x = p.home.x * .55, z = side * 19, d = 1.5 + (i % 4) * .13;
      p.root.position.set(x, 0, z); p.yaw = p.wantYaw = Math.atan2(p.home.x - x, p.home.z - z); p.goal.run = p.pose.run = 1;
      tween(d, t => p.root.position.set(mix(x, p.home.x, t), 0, mix(z, p.home.z, t)), ease.out).then(() => { p.goal.run = 0; p.wantYaw = faceUp(p, 0, 0); });
    });
    await wait(1.75); if (me !== run) return;
    setMode('play');
    const sp = st.spin; await tween(.9, t => { sp.speed = 13 * (1 - t); }, ease.out); st.spin = null;
  }

  function tidy() { /* leave nobody half way through a run-on */
    st.spin = null; dark(0); title.fade(0);
    for (const p of others) p.root.visible = true; /* wherever they have run to, they carry on from there */
    for (const p of [...squad, ...mates]) { p.root.visible = true; Object.assign(p.goal, REST); if (away(p)) goHome(p); else { p.dest = null; p.root.position.set(p.home.x, 0, p.home.z); } } st.hold = null;
  }

  /* pass to a player, then swing from overhead down to their face */
  async function passTo(i) {
    if (spots[i].home.goal) return shoot(i);
    const me = fresh(), on = () => me === run, p = spots[i], s = p.home, wasClose = st.mode === 'close', from = st.at;
    setMode('pass'); tidy(); st.at = st.star = p; st.face = null; st.hover = null; st.drift = 0;
    fillPanel(i);
    const close = closeView(s), final = s.turn - .12;
    if (calm) { Object.assign(p.goal, star(p)); Object.assign(p.pose, star(p)); p.yaw = p.wantYaw = final; Object.assign(rig, close); st.hold = p; return arrive(p); }
    if (wasClose) { await rise(from); if (!on()) return; }

    const b0 = ball.position.clone(), g0 = b0.y - ball.scale.x;
    const dir = Math.atan2(b0.x - s.x, b0.z - s.z); p.wantYaw = faceUp(p, b0.x, b0.z);
    if (from && from !== p) { from.wantYaw = faceUp(from, s.x, s.z); }
    for (const q of [...squad, ...mates]) if (q !== p && q !== from) q.wantYaw = faceUp(q, s.x, s.z);
    chase(s); support(s, p);
    const reach = Math.hypot(b0.x - s.x, b0.z - s.z), secs = Math.min(1.5, .75 + reach * .04), loft = reach > 9 ? reach * .13 : 0;
    const bend = (s.z > b0.z ? 1 : -1) * Math.min(2.4, reach * .13), nx = -(s.z - b0.z) / (reach || 1), nz = (s.x - b0.x) / (reach || 1);
    const tx = s.x + Math.sin(dir) * .85, tz = s.z + Math.cos(dir) * .85;
    stadium.plantGrass(s.x, s.z);
    const pass = tween(secs, t => { const c = Math.sin(Math.PI * t); placeBall(mix(b0.x, tx, t) + nx * c * bend, mix(g0, 0, t) + c * loft, mix(b0.z, tz, t) + nz * c * bend); }, t => 1 - (1 - t) ** 1.7);
    moveRig({ x: s.x * .35, z: s.z * .35, r: topView().r * .82 }, secs, ease.sine);
    await pass; if (!on()) return;

    /* the swoop: distance closes faster than the tilt, so you turn round the player as you land */
    const r0 = { ...rig }, spin = s.turn > 0 ? 1 : -1, over = close.a - r0.a;
    p.wantYaw = st.face = final; Object.assign(p.goal, star(p));
    const f0 = ball.position.clone(), hand = V(); /* he traps it under his boot, or flicks it up and catches it */
    tween(1.05, t => { p.holdPoint(hand); ball.position.lerpVectors(f0, hand, t); ball.position.y += Math.sin(Math.PI * t) * (p.feet ? .15 : 1.1); }, ease.sine).then(() => { st.hold = p; });
    tween(1.9, t => {
      const near = ease.out(Math.min(1, t * 1.02));
      for (const k of ['x', 'y', 'z']) rig[k] = mix(r0[k], close[k], near);
      rig.r = Math.exp(mix(Math.log(r0.r), Math.log(close.r), t)); rig.p = mix(r0.p, close.p, ease.io(t));
      rig.a = r0.a + over * t - spin * Math.sin(Math.PI * t) * 1.15; rig.f = mix(r0.f, close.f, t); rig.sx = mix(r0.sx, close.sx, t); rig.sy = mix(r0.sy, close.sy, t);
    }, ease.sine);
    await wait(1.45); if (on()) arrive(p);
  }
  /* camera back up between two close-ups; a ball in the net is fetched on the way */
  function rise(from) {
    moveRig(topView(), 1.25);
    if (from && from.home.goal) toSpot(.9);
    return wait(.95);
  }
  const toSpot = d => { const b = ball.position.clone(), r = () => ball.scale.x; return tween(d, t => ball.position.set(mix(b.x, 0, t), mix(b.y, r(), t) + Math.sin(Math.PI * t) * 5, mix(b.z, 0, t)), ease.sine); };

  /* the goal: lay it off to the scorer, he bends it into the net, the camera drops in behind him as he turns round */
  async function shoot(i) {
    const me = fresh(), on = () => me === run, g = spots[i], s = g.home, p = squad.find(q => q.home.id === s.scorer), h = p.home, wasClose = st.mode === 'close', from = st.at, close = closeView(s), face = s.turn + .1;
    setMode('pass'); tidy(); st.at = g; st.star = p; st.face = null; st.hover = null; st.drift = 0; fillPanel(i); stadium.plantGrass(HERO.x, HERO.z);
    const pose = { hold: 0, feet: 0, run: 0, close: 1 };
    if (calm) { p.dest = null; p.root.position.set(HERO.x, 0, HERO.z); Object.assign(p.goal, pose); Object.assign(p.pose, pose); p.yaw = p.wantYaw = face; Object.assign(rig, close); placeBall(NET.x, 0, NET.z); stadium.count(); others.find(q => q.keeper).root.position.z = 3; return arrive(); }
    if (wasClose) { await rise(from); if (!on()) return; }

    /* the lay-off */
    const b0 = ball.position.clone(), g0 = b0.y - ball.scale.x, tx = h.x + .95, tz = h.z + .35, reach = Math.hypot(b0.x - tx, b0.z - tz), secs = THREE.MathUtils.clamp(.3 + reach * .035, .35, 1), loft = reach > 9 ? reach * .08 : 0;
    p.wantYaw = faceUp(p, b0.x, b0.z); for (const q of [...squad, ...mates]) if (q !== p) q.wantYaw = faceUp(q, h.x, h.z);
    { const there = { x: HERO.x, z: HERO.z, turn: s.turn }; chase(there); support(there, p); }
    const k = others.find(q => q.keeper); k.dest = { x: k.home.x + .6, z: k.home.z + .5, wait: .1, pace: 3 };
    moveRig({ x: 9, z: 0, r: topView().r * .72 }, secs + .2, ease.sine);
    await tween(secs, t => placeBall(mix(b0.x, tx, t), mix(g0, 0, t) + Math.sin(Math.PI * t) * loft, mix(b0.z, tz, t)), t => 1 - (1 - t) ** 1.5); if (!on()) return;

    /* the swoop runs under the shot, so the net shakes in front of you */
    const r0 = { ...rig }, over = close.a - r0.a;
    tween(2.3, t => {
      const near = ease.out(Math.min(1, t * 1.02));
      for (const n of ['x', 'y', 'z']) rig[n] = mix(r0[n], close[n], near);
      rig.r = Math.exp(mix(Math.log(r0.r), Math.log(close.r), t)); rig.p = mix(r0.p, close.p, ease.sine(t)); rig.a = r0.a + over * ease.out(t);
      for (const n of ['f', 'sx', 'sy']) rig[n] = mix(r0[n], close[n], t);
    }, ease.sine);
    p.dest = null; p.wantYaw = Math.PI / 2; p.goal.run = 1;
    const p0 = p.root.position.clone();
    tween(1.25, t => p.root.position.set(mix(p0.x, HERO.x, t), 0, mix(p0.z, HERO.z, t)), ease.sine).then(() => { Object.assign(p.goal, pose); p.wantYaw = face; });
    await wait(.3); if (!on()) return;
    k.dest = { x: k.home.x + .8, z: 3, wait: 0, pace: 7 }; /* he goes the wrong way */
    const hit = { x: 23.1, y: 1.75, z: -1.9 }, spin = st.spin = { axis: new THREE.Vector3(.25, 1, 0).normalize(), speed: 22 };
    await tween(.62, t => placeBall(mix(tx, hit.x, t), mix(0, hit.y, ease.out(t)), mix(tz, hit.z, t) - Math.sin(Math.PI * t) * 1.1), ease.lin); if (!on()) return;
    stadium.score(hit.y, hit.z);
    tween(1.7, t => { spin.speed = 22 * (1 - t); }, ease.out).then(() => { st.spin = null; });
    tween(.62, t => placeBall(mix(hit.x, NET.x, t) + Math.sin(Math.PI * t) * .28, hit.y * (1 - t * t), mix(hit.z, NET.z, t)), ease.lin).then(() => tween(.3, t => placeBall(NET.x, Math.sin(Math.PI * t) * .28, NET.z), ease.lin));
    await wait(1.15); if (on()) arrive();
  }
  function arrive() { st.focus = [st.at.home.x, st.at.home.z]; $('panel').hidden = false; void $('panel').offsetWidth; setMode('close'); $('panel-title').focus({ preventScroll: true }); if (st.then != null) { Menu.pick(st.then, st.origin); st.then = st.origin = null; } }

  async function back() {
    const at = st.at, p = st.star, me = fresh(); if (!at) return;
    st.then = st.origin = st.face = null; st.spin = null; setMode('pass'); dropBack(); Object.assign(p.goal, REST); st.drift = 0; p.wantYaw = faceUp(p, 0, 0);
    const top = topView(), b1 = ball.position.clone(), fx = p.home.x + (tall ? 1.1 : .5), fz = p.home.z + (tall ? -.4 : 1.1); st.hold = null;
    if (at.home.goal) toSpot(1.3); /* ready for the next kick-off */
    else tween(.8, t => { ball.position.set(mix(b1.x, fx, t), mix(b1.y, ball.scale.x, t * t), mix(b1.z, fz, t)); }, ease.lin);
    if (calm) Object.assign(rig, top);
    else { const r0 = { ...rig }; await tween(1.5, t => { for (const k in top) rig[k] = k === 'r' ? Math.exp(mix(Math.log(r0.r), Math.log(top.r), t)) : mix(r0[k], top[k], t); }, ease.sine); }
    if (me !== run) return;
    setMode('play'); $('panel').hidden = true; at.tag.focus({ preventScroll: true });
  }

  function fillPanel(i) {
    const s = SECTIONS[i], n = (i + 1) % SECTIONS.length;
    const forward = () => { $('next').textContent = (SECTIONS[n].goal ? 'Shoot: ' : 'Pass to ') + SECTIONS[n].title.toLowerCase(); $('next').onclick = () => passTo(n); };
    menu.reset = forward; Menu.close(); forward();
    if (s.entries) Menu.open(s.title, s.entries); else if (s.page) Menu.page(s.page, s.title); else { $('panel-title').textContent = s.title; $('panel-content').innerHTML = s.html; }
    $('panel-body').scrollTop = 0;
  }
  const menu = { panel: $('panel'), scroll: $('panel-body'), title: $('panel-title'), body: $('panel-content'), back: $('back'), next: $('next'), reset() {},
    go(id, entry, origin) { st.then = entry; st.origin = origin || null; passTo(SECTIONS.findIndex(s => s.id === id)); } }; /* jump to an entry in another section, remembering where from */
  Menu.init(menu);
  const stepBack = () => { if (!Menu.up()) back(); };

  /* ---------- frame ---------- */
  const v = V();
  function aimCamera(a = rig.a) {
    v.set(Math.sin(rig.p) * Math.sin(a), Math.cos(rig.p), Math.sin(rig.p) * Math.cos(a)).multiplyScalar(rig.r);
    camera.position.set(rig.x + v.x, rig.y + v.y, rig.z + v.z); camera.lookAt(rig.x, rig.y, rig.z);
    camera.fov = rig.f; camera.aspect = W / H; camera.setViewOffset(W, H, rig.sx * W, rig.sy * H, W, H); camera.updateMatrixWorld();
  }
  function frame(dt) {
    now += dt;
    for (const j of [...jobs]) { if (!jobs.includes(j)) continue; j.t = Math.min(1, j.t + dt / j.dur); j.fn(j.e(j.t)); if (j.t >= 1) { jobs = jobs.filter(k => k !== j); j.done(); } }
    const high = 1 - THREE.MathUtils.smoothstep(rig.p, .3, 1.2); /* 1 overhead, 0 at eye level */
    if (st.mode === 'close' && !calm) st.drift += dt;
    const a = rig.a + Math.sin(st.drift * .35) * .09;

    aimCamera(a);
    scene.fog.near = rig.r + mix(14, 40, high); scene.fog.far = rig.r + mix(95, 260, high); stadium.sky.position.copy(camera.position);

    const grow = tall ? 1.7 : 1.4;
    runAbout(dt);
    for (const p of squad) p.ring.visible = p.root.visible;
    for (const p of everyone()) if (p.root.visible) {
      const want = SIZE * mix(1, grow, high) * (p.lift = mix(p.lift || 1, p === st.hover ? 1.12 : 1, 1 - Math.exp(-dt * 12)));
      p.root.scale.setScalar(want); p.update(dt, now);
p.root.rotation.y = p.yaw;
      p.body.visible = p === st.star || camera.position.distanceTo(p.root.position) > (!p.keeper && (p.dest || away(p)) ? mix(10.5, 4.6, high) : 4.6); /* never let anyone block the shot */
      if (p.ring) { const m = p.ring.material, hot = p === st.hover || p === st.at && st.mode === 'pass'; p.ring.position.set(p.root.position.x, .03, p.root.position.z); p.ring.scale.setScalar(want / SIZE * (hot ? 1.12 + Math.sin(now * 7) * .05 : 1)); m.opacity = high * (hot ? 1 : .8); p.ring.visible = m.opacity > .01; }
    }
    for (const g of spots) if (g.home.goal) { const hot = g === st.hover || g === st.at && st.mode === 'pass'; g.mat.opacity = squad[0].root.visible ? high * (hot ? .75 + Math.sin(now * 7) * .12 : .42) : 0; g.mark.visible = g.mat.opacity > .01; }
    if (st.mode !== 'intro') { const y = ball.position.y - ball.scale.x; ball.scale.setScalar(mix(ball.scale.x, (st.hold || st.mode === 'close' ? .185 : BALL * mix(1, tall ? 2.4 : 1.9, high)), 1 - Math.exp(-dt * 9))); ball.position.y = y + ball.scale.x; }
    if (st.hold) { st.hold.root.updateMatrixWorld(true); st.hold.holdPoint(ball.position); }
    roll(dt);
    stadium.placeBoards(camera, high, tall); stadium.wave(now); stadium.blades.visible = rig.r < 24; stadium.aimSun(rig.x, rig.z, Math.min(32, Math.max(5, rig.r * .75)));

    if (st.mode === 'play') for (const p of spots) { /* hang each name tag just below its player */
      const o = p.home.goal ? tall ? TAG.tall : TAG.wide : p.root.position; v.set(o.x, 0, o.z).project(camera);
      const px = (v.x + 1) / 2 * W, py = (1 - v.y) / 2 * H, off = (tall ? 1.35 : 1.45) * H / (2 * TAN * rig.r), w = p.tag.offsetWidth;
      p.tag.style.transform = `translate(${Math.min(W - w - 4, Math.max(4, px - w / 2)).toFixed(1)}px,${(py + off - 6).toFixed(1)}px)`;
    }
    draw();
  }

  /* ---------- the 16-bit look: draw small, outline every shape in black, limit the colours ---------- */
  function buildScreen() {
    const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    rt.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType);
    const u = { c: { value: rt.texture }, d: { value: rt.depthTexture }, s: { value: new THREE.Vector2() }, px: { value: 1 }, flip: { value: 0 }, nf: { value: new THREE.Vector2(camera.near, camera.far) } };
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
      uniforms: u, depthTest: false, depthWrite: false, vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: `
        uniform sampler2D c,d; uniform vec2 s,nf; uniform float px;
        #define FC (floor(gl_FragCoord.xy/px)+.5)
        float inv(vec2 o){float z=texture2D(d,(FC+o)/s).x*2.-1.;return (nf.y+nf.x-z*(nf.y-nf.x))/(2.*nf.x*nf.y);} /* 1 / distance */
        float bayer(vec2 p){p=mod(floor(p),4.);vec2 a=mod(p,2.),b=floor(p/2.);float m=a.x*2.+a.y*3.-4.*a.x*a.y,n=b.x*2.+b.y*3.-4.*b.x*b.y;return (m*4.+n+.5)/16.;}
        void main(){
          vec3 k=texture2D(c,FC/s).rgb*1.12;
          k=clamp(k*(2.51*k+.03)/(k*(2.43*k+.59)+.14),0.,1.);
          k=pow(k,vec3(1./2.2));
          float g=dot(k,vec3(.3,.59,.11)); k=clamp(mix(vec3(g),k,1.12),0.,1.);
          float i=inv(vec2(0.)),x=inv(vec2(1.,0.))+inv(vec2(-1.,0.))-2.*i,y=inv(vec2(0.,1.))+inv(vec2(0.,-1.))-2.*i;
          float e=smoothstep(.018,.034,max(x,y)/i); /* flat ground gives 0, the far side of an edge gives a lot */
          k*=1.-.82*e;
          vec2 q=FC/s-.5; k*=1.-.55*dot(q,q)*1.6;
          k=floor(k*15.+mix(.5,bayer(FC),.6))/15.;
          gl_FragColor=vec4(k,1.);
        }`
    }));
    quad.frustumCulled = false; const flat = new THREE.Scene(); flat.add(quad);
    return { rt, flat, resize(px) { const v2 = renderer.getDrawingBufferSize(new THREE.Vector2()); v2.set(Math.ceil(v2.x / px), Math.ceil(v2.y / px)); rt.setSize(v2.x, v2.y); u.s.value.copy(v2); u.px.value = px; } };
  }
  function draw() {
    renderer.setRenderTarget(screen.rt);
    camera.layers.set(0); renderer.render(scene, camera);
    if (veil.visible) {
      renderer.autoClear = false; if (veil.material.uniforms.o.value > .5) renderer.clearDepth(); renderer.shadowMap.autoUpdate = false; camera.layers.set(1);
      renderer.render(scene, camera);
      renderer.autoClear = true; renderer.shadowMap.autoUpdate = true; camera.layers.set(0);
    }
    renderer.setRenderTarget(null); renderer.render(screen.flat, camera);
    if (!squad.length || !squad[0].root.visible) return;
    Anime.width.value = Anime.fullLine * mix(1, .62, 1 - THREE.MathUtils.smoothstep(rig.p, .3, 1.2));
    renderer.autoClear = false; renderer.clearDepth(); renderer.shadowMap.autoUpdate = false; camera.layers.set(2);
    renderer.render(scene, camera);
    renderer.autoClear = true; renderer.shadowMap.autoUpdate = true; camera.layers.set(0);
  }

  function resize() {
    W = innerWidth; H = innerHeight; tall = W / H < .9;
    /* one game pixel is a whole number of screen pixels, so the grid stays even; the characters are drawn at full sharpness on top */
    const dpr = Math.min(devicePixelRatio || 1, 2), px = Math.max(1, Math.round((tall ? 1.6 : Math.max(1.9, H / 400)) * dpr));
    renderer.setPixelRatio(dpr); renderer.setSize(W, H, false); screen.resize(px);
    const full = renderer.getDrawingBufferSize(new THREE.Vector2()); Anime.screen.value.copy(full); Anime.fullLine = Math.min(full.y / 520, 2.6);
    if (st.mode === 'play') Object.assign(rig, topView()); if (st.mode === 'close') Object.assign(rig, closeView(st.at.home));
  }

  /* ---------- start ---------- */
  async function boot() {
    const fonts = document.fonts ? Promise.all(['300px "Saira Stencil One"', '800 80px Saira', '20px "Jersey 15"'].map(f => document.fonts.load(f))) : 0;
    await Promise.race([fonts, new Promise(r => setTimeout(r, 2500))]).catch(() => {});
    await Anime.load();
    screen = buildScreen(); stadium = buildStadium(scene); ball = makeBall(); ball.scale.setScalar(BALL); scene.add(ball); buildTitle();
    ball.layers.enable(1); scene.traverse(o => { if (o.isLight) { o.layers.enable(1); o.layers.enable(2); } });

    const add = (o, home) => { const p = new Player(o); p.home = home; scene.add(p.root); return p; };
    spots = SECTIONS.map((s, i) => {
      if (s.goal) { /* the goal mouth lights up instead of a ring */
        const mat = new THREE.MeshBasicMaterial({ color: '#ffd51c', transparent: true, depthWrite: false }), mark = new THREE.Mesh(new THREE.PlaneGeometry(2, 6).rotateX(-Math.PI / 2), mat); mark.position.set(s.x + 1.05, .03, s.z); scene.add(mark);
        const hit = new THREE.Mesh(new THREE.BoxGeometry(3, 3.6, 6.6), new THREE.MeshBasicMaterial()); hit.position.set(s.x + .9, 1.8, s.z); hit.visible = false; scene.add(hit);
        return label({ home: s, mat, mark, hit }, s, i);
      }
      const p = add({ kit: 'home', number: s.number, look: s.look }, s);
      p.ring = new THREE.Mesh(new THREE.RingGeometry(1.02, 1.17, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#fbfaf2', transparent: true, depthWrite: false })); scene.add(p.ring);
      p.hit = new THREE.Mesh(new THREE.CylinderGeometry(.9, .9, 2, 10), new THREE.MeshBasicMaterial()); p.hit.position.y = 1; p.hit.visible = false; p.root.add(p.hit);
      return label(p, s, i);
    });
    function label(p, s, i) {
      p.hit.userData.i = i; const b = p.tag = document.createElement('button'), t = document.createElement('span'); b.type = 'button'; t.textContent = s.title; b.append(t);
      b.onclick = () => passTo(i); b.onpointerenter = b.onfocus = () => { st.hover = p; }; b.onpointerleave = b.onblur = () => { st.hover = null; }; $('squad').append(b);
      return p;
    }
    squad = spots.filter(p => !p.home.goal); mates = [add({ kit: 'keeper', number: KEEPER.number, look: KEEPER.look }, KEEPER)];
    const RIVALS = [['spiky', '#4a3a34', '#f3d2b3', 0], ['swept', '#1f2230', '#fff0e2', 1], ['tied', '#6d4a2c', '#e6b58e', 0], ['swept', '#3a3f55', '#f7dcc2', 0], ['spiky', '#a8622c', '#c98f66', 1], ['swept', '#d8b06a', '#fff3e8', 0]]
      .map(([hair, hairColor, skin, mirror]) => ({ hair, hairColor, skin, mirror, eyes: '#6b7f9c', shine: '#dfe6f5', smile: .2 }));
    others = OPPONENTS.map(([x, z], i) => add({ kit: 'away', number: [5, 6, 3, 11, 2, 12][i % 6], look: RIVALS[i % RIVALS.length] }, { x, z }));
    others[others.length - 1].keeper = true; /* the last one stays on his goal line */

    const ray = new THREE.Raycaster(), pt = new THREE.Vector2();
    const pick = e => { if (st.mode !== 'play') return -1; pt.set(e.clientX / W * 2 - 1, 1 - e.clientY / H * 2); ray.setFromCamera(pt, camera); const h = ray.intersectObjects(spots.map(p => p.hit))[0]; return h ? h.object.userData.i : -1; };
    const c = $('game');
    c.onpointermove = e => { const i = pick(e); st.hover = spots[i] || null; c.style.cursor = i < 0 ? '' : 'pointer'; spots.forEach((p, k) => p.tag.classList.toggle('on', k === i)); };
    c.onclick = e => { const i = pick(e); if (i >= 0) { c.style.cursor = ''; spots.forEach(p => p.tag.classList.remove('on')); passTo(i); } };
    $('skip').onclick = () => { tidy(); kickOff(true); }; $('replay').onclick = intro; $('back').onclick = stepBack;
    addEventListener('keydown', e => { if (e.key === 'Escape') st.mode === 'close' ? stepBack() : st.mode === 'intro' && $('skip').click(); });
    addEventListener('resize', resize); resize(); intro();

    let t0 = performance.now();
    renderer.setAnimationLoop(() => { const t = performance.now(), dt = Math.min(.05, (t - t0) / 1000); t0 = t; frame(dt); });
  }
  boot();
})();
