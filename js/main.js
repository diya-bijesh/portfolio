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
  let stadium, ball, squad = [], others = [], title, veil, W = 1, H = 1, tall = false, now = 0;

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

  /* ---------- the dark opening: a see-through black sheet over the stadium, with the name on top ----------
     Layer 1 is drawn after everything else, so the ball and the name stay bright while the ground is dark. */
  function buildTitle() {
    veil = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
      blending: THREE.CustomBlending, depthTest: false, depthWrite: false, uniforms: { o: { value: 0 }, full: { value: 0 } },
      vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
      /* darkest in a soft band behind the name, thinner above and below */
      fragmentShader: 'varying vec2 u;uniform float o,full;void main(){float b=exp(-pow(abs(u.y-.5)/.27,4.));float a=mix(mix(.7,.93,b),1.,full);gl_FragColor=vec4(.006,.022,.014,a*o);}'
    }));
    veil.frustumCulled = false; veil.renderOrder = -1; /* first, so the ball lands on top of it */ veil.visible = false; veil.layers.set(1); scene.add(veil);

    const cw = 2048, ch = 512, r = seeded(77); let ink = 1, cap = 1;
    const tex = makeTexture(cw, ch, g => {
      g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.font = '100px "Saira Stencil One", sans-serif';
      const size = Math.min(380, 100 * (cw - 130) / g.measureText(INTRO_NAME).width); g.font = g.font.replace(/[\d.]+px/, size + 'px');
      const m = g.measureText(INTRO_NAME), up = m.actualBoundingBoxAscent, y = ch / 2 + up / 2; ink = m.width / cw; cap = up / ch;
      const fill = g.createLinearGradient(0, y - up, 0, y); fill.addColorStop(0, '#ffffff'); fill.addColorStop(.55, '#f4fff7'); fill.addColorStop(1, '#b4e8c4');
      g.fillStyle = fill; g.shadowColor = 'rgba(64,200,120,.55)'; g.shadowBlur = 34; g.fillText(INTRO_NAME, cw / 2, y);
      g.shadowBlur = 0; g.fillText(INTRO_NAME, cw / 2, y);
      g.globalCompositeOperation = 'destination-out'; /* light wear in the paint */
      for (let i = 0; i < 4500; i++) { g.globalAlpha = r() * .3; g.fillRect(r() * cw, r() * ch, 1 + r() * 2, 2 + r() * 6); }
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, ch / cw).translate(.5, 0, 0), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false, fog: false }));
    const holder = new THREE.Group(); holder.add(mesh); scene.add(holder); mesh.layers.set(1); mesh.renderOrder = 2; mesh.visible = false;
    title = {
      far: 8, x0: 0, x1: 0, h: 1, mesh,
      place() { /* square to the camera, sized to the screen */
        const vh = 2 * this.far * Math.tan(rig.f * Math.PI / 360), w = Math.min(vh * W / H * (tall ? .76 : .74), vh * 1.7) / ink;
        aimCamera(); holder.position.copy(camera.position); holder.quaternion.copy(camera.quaternion); holder.translateZ(-this.far); holder.scale.setScalar(w); mesh.position.x = -.5;
        this.x0 = -w * ink / 2; this.x1 = -this.x0; this.h = w * ch / cw * cap; holder.updateMatrixWorld();
        this.show(0); mesh.material.opacity = 1;
      },
      at(x, y, near) { return holder.position.clone().add(new THREE.Vector3(x, y, near).applyQuaternion(holder.quaternion)); },
      show(p) { const u = Math.max(.0001, .5 + ink * (p - .5)); mesh.visible = p > 0; mesh.scale.x = u; tex.repeat.x = u; },
      fade(o) { mesh.material.opacity = o; if (o <= 0) mesh.visible = false; }
    };
  }
  const dark = (o, full = 0) => { veil.material.uniforms.o.value = o; veil.material.uniforms.full.value = full; veil.visible = o > 0; };

  /* ---------- sequences ---------- */
  function setMode(m) { st.mode = m; root.classList.toggle('play', m === 'play'); root.classList.toggle('close', m === 'close'); $('skip').hidden = m !== 'intro'; $('replay').hidden = m === 'intro'; }
  const everyone = () => [...squad, ...others];
  function lineUp(show) { for (const p of everyone()) { p.root.visible = show; p.root.position.set(p.home.x, 0, p.home.z); p.goal.run = p.pose.run = 0; p.goal.onBall = p.goal.arms = 0; p.wantYaw = Math.atan2(-p.home.x, -p.home.z); if (show) p.yaw = p.wantYaw; } }

  async function intro() {
    const me = fresh(), on = () => me === run;
    setMode('intro'); lineUp(false); st.at = null; st.focus = [0, 0]; st.drift = 0; $('panel').hidden = true;
    dark(0); title.fade(0);
    if (calm) { await wait(.05); return on() && kickOff(true); }

    /* 1. out of the dark, the ball comes at you */
    st.spin = null; stadium.plantGrass(0, 5);
    Object.assign(rig, { x: 0, y: 1.25, z: 5, r: 6.2, p: 1.53, a: 0, f: 38, sx: 0, sy: 0 });
    title.place(); const big = .42, small = Math.min(.42, title.h * .36); ball.scale.setScalar(big);
    dark(1, 1); tween(1.3, t => dark(1, 1 - t), ease.sine);
    const hop = [[-5, 9, -30], [1.6, 0, -9], [.7, 0, -.5], [0, .75, tall ? 7.6 : 8.9]], peak = [5.5, 3.1, 1.3], secs = [.95, .7, .62];
    placeBall(...hop[0]); last.copy(ball.position);
    for (let i = 0; i < 3; i++) {
      const [x0, y0, z0] = hop[i], [x1, y1, z1] = hop[i + 1];
      await tween(secs[i], t => placeBall(mix(x0, x1, t), mix(y0, y1, t) + 4 * t * (1 - t) * peak[i] * (i ? 1 : .35), mix(z0, z1, t)), ease.lin);
    }
    st.spin = { axis: new THREE.Vector3(.25, 1, 0).normalize(), speed: 5 };
    await tween(.8, t => placeBall(0, hop[3][1] + Math.sin(Math.PI * t) * .1, hop[3][2]), ease.lin);

    /* 2. it swings to the left edge and writes the name across the screen */
    st.spin = null;
    const s = ball.position.clone(), start = title.at(title.x0 - small, 0, small), bend = title.at(title.x0 * 1.25, -title.h * .9, 2.2);
    await tween(.85, t => { const q = 1 - t; ball.scale.setScalar(mix(big, small, t)); ball.position.set(0, 0, 0).addScaledVector(s, q * q).addScaledVector(bend, 2 * q * t).addScaledVector(start, t * t); }, ease.sine);
    await tween(1.55, t => { title.show(t); ball.position.copy(title.at(mix(title.x0, title.x1, t), Math.sin(t * 25) * title.h * .3 * Math.sin(Math.PI * t) ** .5, small)); }, ease.sine);
    title.show(1);
    const off = ball.position.clone(), rest = title.at(title.x1 + small * 1.7, -title.h / 2 + small, small);
    await tween(.4, t => ball.position.lerpVectors(off, rest, t), ease.out);
    await wait(.75);

    /* 3. the black slowly lifts while the ball drops to the centre spot */
    const e = ball.position.clone(), r1 = small;
    moveRig({ x: 0, y: 0, z: 0, r: tall ? fit(20, 26) : fit(33, 19), p: .42, f: 32 }, 2.6, ease.sine);
    tween(.9, t => title.fade(1 - t), ease.sine); tween(2.5, t => dark(1 - t), ease.sine);
    await tween(2.1, t => { ball.scale.setScalar(mix(r1, .5, t)); const y = mix(e.y, .5, t) + Math.sin(Math.PI * t) * 2.6; ball.position.set(mix(e.x, 0, t), y, mix(e.z, 0, t)); }, ease.sine);
    st.spin = { axis: new THREE.Vector3(0, 1, 0), speed: 13 };
    await wait(.75);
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
      tween(d, t => p.root.position.set(mix(x, p.home.x, t), 0, mix(z, p.home.z, t)), ease.out).then(() => { p.goal.run = 0; p.wantYaw = Math.atan2(-p.home.x, -p.home.z); });
    });
    await wait(1.75); if (me !== run) return;
    setMode('play');
    const sp = st.spin; await tween(.9, t => { sp.speed = 13 * (1 - t); }, ease.out); st.spin = null;
  }

  function tidy() { /* leave nobody half way through a run-on */
    st.spin = null; dark(0); title.fade(0);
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
    draw();
  }

  function draw() {
    camera.layers.set(0); renderer.render(scene, camera);
    if (!veil.visible) return;
    renderer.autoClear = false; renderer.clearDepth(); renderer.shadowMap.autoUpdate = false; camera.layers.set(1);
    renderer.render(scene, camera);
    renderer.autoClear = true; renderer.shadowMap.autoUpdate = true; camera.layers.set(0);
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
    stadium = buildStadium(scene); ball = makeBall(); ball.scale.setScalar(BALL); scene.add(ball); buildTitle();
    ball.layers.enable(1); scene.traverse(o => { if (o.isLight) o.layers.enable(1); });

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
