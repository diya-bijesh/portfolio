/* The players: anime characters, shaded flat with a hard shadow and an ink line, posed by code.
   The same model is used when they run on, on the pitch and in the close-up. */
const KITS = {
  home: { main: '#ffd51c', trim: '#0a8a3f', ink: '#0a7a38', shorts: '#2450c8', socks: '#ffffff', boots: '#ff5a2a' },
  keeper: { main: '#37bdf0', trim: '#12203c', ink: '#12203c', shorts: '#1c2c50', socks: '#37bdf0', boots: '#ff5a2a', long: true },
  away: { main: '#c8232d', trim: '#f4ece2', ink: '#f4ece2', shorts: '#23242f', socks: '#c8232d', boots: '#ff5a2a' }
};

const Anime = (() => {
  const D = SQUAD_DATA, IDX = {}; D.bones.forEach((b, i) => { IDX[b[0]] = i; });
  const bytes = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u.buffer; };
  const geos = {}, tex = {};
  function geo(k) {
    if (geos[k]) return geos[k];
    const d = D.geo[k], g = geos[k] = new THREE.BufferGeometry(), pos = new Float32Array(new Int16Array(bytes(d.p))).map(v => v / 16000);
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(bytes(d.nr)), 3, true)); g.setAttribute('uv', new THREE.BufferAttribute(new Uint16Array(bytes(d.t)), 2, true));
    g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint8Array(bytes(d.j)), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(new Uint8Array(bytes(d.w)), 4, true)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(bytes(d.i)), 1));
    if (d.m) { g.morphTargetsRelative = true; g.morphAttributes.position = d.m.map(m => new THREE.BufferAttribute(new Float32Array(new Int16Array(bytes(m))).map(v => v / 160000), 3)); d.g.forEach(([s, n], i) => g.addGroup(s, n, i)); }
    return g;
  }
  const load = () => Promise.all(Object.entries(D.tex).map(([k, src]) => new Promise(done => {
    const im = new Image(); im.onload = () => { const t = tex[k] = new THREE.Texture(im); t.flipY = false; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; t.generateMipmaps = true; t.needsUpdate = true; done(); }; im.src = src;
  })));

  const VERT = `
    #include <common>
    #include <morphtarget_pars_vertex>
    #include <skinning_pars_vertex>
    varying vec2 vUv; varying vec3 vRest, vN, vV; uniform float line; uniform vec2 screen;
    void main(){
      vUv=uv; vRest=position;
      #include <beginnormal_vertex>
      #include <skinbase_vertex>
      #include <skinnormal_vertex>
      #include <begin_vertex>
      #include <morphtarget_vertex>
      #include <skinning_vertex>
      vec4 mv=modelViewMatrix*vec4(transformed,1.); vN=normalize(normalMatrix*objectNormal); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv;
      if(line>0.){ vec2 n=normalize(vN.xy+1e-5); gl_Position.xy+=n*line*gl_Position.w*2./screen; }
    }`;
  const FRAG = `
    varying vec2 vUv; varying vec3 vRest, vN, vV; uniform sampler2D map, num; uniform vec3 a, b, c, ink; uniform float line, opacity, night;
    void main(){
      if(line>0.){ gl_FragColor=vec4(ink,1.); return; }
      vec4 t=texture2D(map,vUv); vec3 k=t.rgb, N=normalize(vN); float alpha=1.;
      float lit=dot(N,normalize(vec3(.42,.55,.72))), cel=smoothstep(.12,.2,lit), rim=smoothstep(.62,.72,1.-dot(N,vV))*smoothstep(-.1,.5,dot(N,vec3(-.7,.45,-.1)));
      vec3 shade=vec3(.74,.66,.84);
      #if KIND==0 /* skin: socks and gloves are painted on by height and reach */
        k*=a;
        float sock=1.-smoothstep(.452,.455,vRest.y);
        if(sock>.0){ vec3 s=b; if(vRest.y>.405&&vRest.y<.44) s=c; k=mix(k,s,sock); }
        if(GLOVES==1&&abs(vRest.x)>.6) k=vec3(.97,.98,.95);
      #elif KIND==1 /* shirt */
        float f=mix(.72,1.,smoothstep(.15,.85,t.r)); k=a;
        float reach=abs(vRest.x), end=GLOVES==1?.583:.313;
        if(reach>end||vRest.y<.932||(vUv.x>.34&&vUv.x<.66&&vUv.y>.31&&vUv.y<.415)) k=b;
        if(reach<.15){ bool front=vRest.z>0.; vec2 q=front?vec2(vRest.x/.17+.5,(vRest.y-1.135)/.17+.5):vec2(-vRest.x/.25+.5,(vRest.y-1.16)/.25+.5);
          if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.) k=mix(k,c,texture2D(num,q).a); }
        k*=mix(vec3(.80,.72,.80),vec3(1.),f*1.3-.3);
      #elif KIND==2 /* shorts, boots */
        k=mix(a*vec3(.55,.5,.7),a,smoothstep(.1,.75,t.r)); 
        if(STRIPE==1){ if(vRest.y<.69) k=b; } else if(vRest.y<.026) k=vec3(.97); else if(vRest.y>.03&&vRest.y<.075&&fract((vRest.z*1.2+vRest.y*.5)*22.)<.42&&vRest.z>-.02&&vRest.z<.09) k=vec3(1.);
      #elif KIND==3 /* hair */
        float s=smoothstep(.25,.95,t.r); k=mix(a*vec3(.52,.46,.62),a,s); 
        float h=dot(normalize(N+vec3(0.,.12,0.)),normalize(vV+vec3(.15,.75,.35))); k=mix(k,b,smoothstep(.93,.97,h+(t.r-.6)*.1)*.42);
      #elif KIND==4 /* face */
        k*=a; cel=1.; k=mix(k,k*vec3(.86,.72,.74),smoothstep(.02,-.14,vRest.y-1.555)*.55); shade=vec3(1.);
      #else /* eyes, brows, lashes, mouth */
        alpha=t.a*opacity; cel=1.; rim=0.;
        #if KIND==6
          float m=max(t.r,max(t.g,t.b)); k=mix(a*.16,mix(a,vec3(1.),smoothstep(.75,1.,m)*.35),smoothstep(.1,.8,m)); k=mix(k,a*1.25+.08,smoothstep(.55,.3,1.-m));
        #elif KIND==7
          k=a;
        #endif
      #endif
      k=mix(k*shade,k,cel)+vec3(.45,.6,.9)*rim*.35;
      gl_FragColor=vec4(k,alpha);
    }`;
  const col = c => { const v = parseInt(c.slice(1), 16); return new THREE.Vector3((v >> 16) / 255, (v >> 8 & 255) / 255, (v & 255) / 255); };
  const screen = { value: new THREE.Vector2(1, 1) }, width = { value: 2 };
  function mat(kind, map, a = '#ffffff', b = '#ffffff', c = '#ffffff', o = {}) {
    return new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, defines: { KIND: kind, GLOVES: o.gloves ? 1 : 0, STRIPE: o.stripe ? 1 : 0 }, side: o.double ? THREE.DoubleSide : THREE.FrontSide,
      transparent: kind >= 5, depthWrite: kind < 5, uniforms: { map: { value: tex[map] }, num: { value: o.num || null }, a: { value: col(a) }, b: { value: col(b) }, c: { value: col(c) }, ink: { value: col('#24141c') }, line: { value: 0 }, opacity: { value: 1 }, night: { value: 0 }, screen } });
  }
  const inkMat = () => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, defines: { KIND: 2, GLOVES: 0, STRIPE: 0 }, side: THREE.BackSide, uniforms: { map: { value: null }, num: { value: null }, a: { value: col('#000000') }, b: { value: col('#000000') }, c: { value: col('#000000') }, ink: { value: col('#24141c') }, line: width, opacity: { value: 1 }, night: { value: 0 }, screen } });
  const ghost = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }); /* casts the shadow, is never seen */
  function numberTexture(n) {
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.font = '800 250px Saira, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; const m = g.measureText(n), s = Math.min(1, 236 / m.width);
    g.translate(128, 128 + m.actualBoundingBoxAscent / 2); g.scale(s, 1); g.fillText(n, 0, 0); const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t;
  }
  return { D, IDX, geo, load, mat, inkMat, ghost, numberTexture, screen, width };
})();

const SIZE = 1.65; /* model metres to pitch units */

class Player {
  constructor(o) {
    this.o = o; const kit = this.kit = KITS[o.kit], l = o.look, A = Anime;
    const root = this.root = new THREE.Group(), body = this.body = new THREE.Group(); root.add(body);
    const B = this.B = {}, list = A.D.bones.map(([n]) => { const b = new THREE.Bone(); b.name = n; B[n] = b; return b; });
    this.rest = {}; A.D.bones.forEach(([n, p, x, y, z], i) => { const q = p < 0 ? [0, 0, 0] : A.D.bones[p].slice(2); list[i].position.set(x - q[0], y - q[1], z - q[2]); this.rest[n] = new THREE.Vector3(x, y, z); (p < 0 ? body : list[p]).add(list[i]); });
    B.head.scale.setScalar(1.13); this.hipY = B.hips.position.y;
    body.updateMatrixWorld(true); const skel = new THREE.Skeleton(list);
    const ink = A.inkMat(), id = new THREE.Matrix4();
    const add = (g, m, order = 0, line = true, shadow = true) => {
      const mk = (mt, layer, ord) => { const k = new THREE.SkinnedMesh(A.geo(g), mt); k.bind(skel, id); k.frustumCulled = false; k.layers.set(layer); k.renderOrder = ord; body.add(k); return k; };
      const main = mk(m, 2, order); if (line) mk(ink, 2, order); if (shadow) mk(A.ghost, 0, 0).castShadow = true; return main;
    };
    const num = A.numberTexture(o.number);
    add('skin', A.mat(0, 'skin', l.skin, kit.socks, kit.trim, { gloves: kit.long }));
    add(kit.long ? 'shirtLong' : 'shirt', A.mat(1, 'shirt', kit.main, kit.trim, kit.ink, { num, gloves: kit.long, double: true }));
    add('shorts', A.mat(2, 'shorts', kit.shorts, kit.trim === '#0a8a3f' ? '#ffffff' : kit.trim, '#ffffff', { stripe: true, double: true }));
    add('shoes', A.mat(2, 'shoes', kit.boots));
    const hair = add('hair_' + l.hair, A.mat(3, 'hair', l.hairColor, l.shine || '#ffffff', '#ffffff', { double: true }));
    if (l.mirror) { hair.parent.children.filter(k => k.geometry === hair.geometry).forEach(k => { k.geometry = Player.flipped(hair.geometry); }); }
    const faceMats = [A.mat(4, 'face', l.skin), A.mat(5, 'white'), A.mat(5, 'mouth'), A.mat(7, 'line', '#2b1a22'), A.mat(6, 'iris', l.eyes), A.mat(5, 'light'), A.mat(7, 'lash', '#2b1a22'), A.mat(7, 'brow', l.brow || l.hairColor)];
    this.face = add('face', faceMats, 1, false, false); faceMats[0].transparent = false; this.face.morphTargetInfluences = [0, 0, 0, 0];
    const fi = new THREE.SkinnedMesh(this.face.geometry, [ink]); /* ink only round the head itself, not each eyelash */
    fi.bind(skel, id); fi.frustumCulled = false; fi.layers.set(2); fi.morphTargetInfluences = this.face.morphTargetInfluences; body.add(fi);

    this.pose = { hold: 0, arms: 0, run: 0, close: 0 }; this.goal = { hold: 0, arms: 0, run: 0, close: 0 };
    this.phase = (o.number || 3) * 1.7; this.yaw = this.wantYaw = 0; this.blink = 1 + Math.random() * 3; root.scale.setScalar(SIZE);
  }
  static flipped(g) { /* the same haircut combed the other way */
    if (g.userData.flip) return g.userData.flip;
    const f = g.userData.flip = g.clone(), p = f.attributes.position, n = f.attributes.normal, i = f.index; for (let k = 0; k < p.count; k++) { p.setX(k, -p.getX(k)); n.setX(k, -n.getX(k)); }
    for (let k = 0; k < i.count; k += 3) { const a = i.getX(k); i.setX(k, i.getX(k + 1)); i.setX(k + 1, a); } return f;
  }
  /* point a two-bone limb at a target given in the player's own space */
  reach(up, low, end, tx, ty, tz, px, py, pz, w) {
    const { B } = this, T = Player.T; if (w < .01) return;
    this.body.updateMatrixWorld(true); const inv = T.m.copy(this.body.matrixWorld).invert();
    const s = T.a.setFromMatrixPosition(B[up].matrixWorld).applyMatrix4(inv), l1 = B[low].position.length(), l2 = B[end].position.length();
    const t = T.b.set(tx, ty, tz).sub(s), d = Math.min(t.length(), (l1 + l2) * .999); t.normalize();
    const pole = T.c.set(px, py, pz); pole.addScaledVector(t, -pole.dot(t)).normalize();
    const ca = THREE.MathUtils.clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1), e = T.d.copy(t).multiplyScalar(ca * l1).addScaledVector(pole, Math.sqrt(1 - ca * ca) * l1), f = T.e.copy(t).multiplyScalar(d).sub(e).normalize(); e.normalize();
    const aim = (bone, kid, dir) => { bone.updateWorldMatrix(true, false); const pq = T.q.setFromRotationMatrix(T.n.extractRotation(T.o.multiplyMatrices(inv, bone.parent.matrixWorld))).invert(); T.r.setFromUnitVectors(T.f.copy(kid.position).normalize(), T.g.copy(dir).applyQuaternion(pq)); bone.quaternion.slerp(T.r, w); };
    aim(B[up], B[low], e); aim(B[low], B[end], f);
  }
  /* turn a hand so the fingers point one way and the palm faces another, in the player's own space */
  hand(side, fingers, palm, w) {
    const { B } = this, T = Player.T, s = side === 'left' ? 1 : -1, b = B[side + 'Hand']; if (w < .01) return;
    const x = T.a.set(...fingers).normalize().multiplyScalar(s), y = T.b.set(...palm).multiplyScalar(-1); y.addScaledVector(x, -y.dot(x)).normalize(); const z = T.c.crossVectors(x, y); T.m.makeBasis(x, y, z); T.r.setFromRotationMatrix(T.m);
    b.parent.updateWorldMatrix(true, false); T.n.copy(this.body.matrixWorld).invert().multiply(b.parent.matrixWorld); T.q.setFromRotationMatrix(T.o.extractRotation(T.n)).invert(); b.quaternion.slerp(T.q.multiply(T.r), w);
  }
  curl(side, amounts) { /* thumb, index, middle, ring, little: 0 straight, 1 fist */
    const s = side === 'left' ? -1 : 1, B = this.B;
    ['Thumb', 'Index', 'Middle', 'Ring', 'Little'].forEach((f, i) => ['Proximal', 'Intermediate', 'Distal'].forEach((j, n) => { const b = B[side + f + j], a = amounts[i]; if (i) b.rotation.set(0, 0, s * a * [1.35, 1.6, 1.1][n]); else b.rotation.set(0, s * -a * [.35, .5, .8][n], s * a * [.3, .2, .1][n]); }));
  }
  holdPoint(out) { return out.set(-.262, 1.0 + this.breath * .004, .075).applyMatrix4(this.body.matrixWorld); }
  update(dt, t) {
    const p = this.pose, g = this.goal, B = this.B, k = 1 - Math.exp(-dt * 7), mix = (a, b, w) => a + (b - a) * w;
    for (const n in g) p[n] += (g[n] - p[n]) * k;
    let d = this.wantYaw - this.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); this.yaw += d * (1 - Math.exp(-dt * 6));
    this.phase += dt * (2 + 10 * p.run); const st = Math.sin(this.phase), run = p.run, idle = 1 - run, br = this.breath = Math.sin(t * 1.9 + (this.o.number || 0)), sway = Math.sin(t * .8 + (this.o.number || 0) * 2) * idle;
    this.body.position.set(0, Math.abs(Math.cos(this.phase)) * .05 * run, 0);
    B.hips.position.y = this.hipY - .012 * idle - .03 * run; B.hips.position.x = .018 * idle * mix(sway, 1, p.close); B.hips.rotation.set(.16 * run, st * .18 * run, .03 * idle * mix(sway, 1, p.close));
    B.spine.rotation.set(.05 * run, 0, -.03 * idle * mix(sway, 1, p.close)); B.chest.rotation.set(.02 + br * .01, -st * .3 * run, -.02 * p.close); B.upperChest.rotation.set(br * .008 - .03 * p.close, 0, 0);
    B.neck.rotation.set(-.1 * run, st * .06 * run, .02 * p.close); B.head.rotation.set(-.06 * run + br * .012 + .03 * p.close, Math.sin(t * .5 + this.phase * 0) * .08 * idle, .07 * p.close * (this.o.look.lean || 1));
    for (const [side, s] of [['left', 1], ['right', -1]]) {
      const sw = st * s * run; /* arms swing against the legs */
      B[side + 'Shoulder'].rotation.set(0, 0, -s * .06); B[side + 'UpperArm'].rotation.set(0, 0, 0); B[side + 'UpperArm'].rotation.order = 'XZY'; B[side + 'UpperArm'].rotation.set(sw * 1.0 + .06 * idle, 0, -s * (1.22 + br * .012 - .1 * run)); B[side + 'LowerArm'].rotation.set(0, -s * mix(.22, 1.55, run), 0); B[side + 'Hand'].rotation.set(0, 0, 0);
      const c = mix(.22, .75, run); this.curl(side, [c * .6, c * .8, c, c, c]);
      const lg = -st * s * run; B[side + 'UpperLeg'].rotation.set(lg * .95 - .12 * run, 0, s * mix(.045, 0, run)); B[side + 'LowerLeg'].rotation.set(Math.max(.02, .55 - lg * 1.15) * run + .02, 0, 0); B[side + 'Foot'].rotation.set(-lg * .25 * run, s * .16 * idle, -s * .045 * idle);
    }
    if (p.hold > .01) { this.reach('rightUpperArm', 'rightLowerArm', 'rightHand', -.385, .985, .175, -1, .0, -.6, p.hold); this.hand('right', [.93, -.3, .2], [.1, .1, -1], p.hold); if (p.hold > .5) this.curl('right', [.0, .16, .2, .24, .28]); }
    if (p.arms > .01) this.gesture(this.o.look.pose, p.arms, t);
    /* face */
    this.blink -= dt; if (this.blink < -.16) this.blink = 1.6 + Math.random() * 3.4; const shut = this.blink < 0 ? Math.sin(-this.blink / .16 * Math.PI) : 0, m = this.face.morphTargetInfluences;
    m[1] = mix(.5, this.o.look.smile ?? .9, p.close); m[2] = (this.o.look.grin || 0) * p.close; m[0] = shut; m[3] = (this.o.look.wide ?? .75) * (1 - shut);
  }
  gesture(kind, w, t) {
    const L = 'left', arm = (x, y, z, px = 1, py = -.6, pz = -.5) => this.reach('leftUpperArm', 'leftLowerArm', 'leftHand', x, y, z, px, py, pz, w), up = Math.sin(t * 2.2) * .008;
    if (kind === 'hip') { arm(.2, 1.03, .03, 1, .1, -.45); this.hand(L, [-.75, -.35, .5], [-.5, .1, -.9], w); if (w > .5) this.curl(L, [.2, .35, .4, .45, .5]); }
    if (kind === 'peace') { arm(.27, 1.47 + up, .2); this.hand(L, [-.12, 1, .06], [0, 0, 1], w); if (w > .5) this.curl(L, [1, 0, 0, 1, 1]); }
    if (kind === 'point') { arm(.34, 1.6 + up, .14, 1, -.4, -.2); this.hand(L, [-.05, 1, 0], [-.2, 0, 1], w); if (w > .5) this.curl(L, [1, 0, 1, 1, 1]); }
    if (kind === 'thumb') { arm(.24, 1.27 + up, .3); this.hand(L, [-.75, .1, .65], [-.55, -.1, -.8], w); if (w > .5) this.curl(L, [0, 1, 1, 1, 1]); }
    if (kind === 'wave') { arm(.36 + Math.sin(t * 6) * .025, 1.52, .16, 1, -.5, -.2); this.hand(L, [Math.sin(t * 6) * .3, 1, 0], [0, 0, 1], w); if (w > .5) this.curl(L, [.05, .04, 0, .04, .1]); }
    if (kind === 'fist') { arm(.27, 1.38 + up, .24); this.hand(L, [-.2, 1, .1], [-.9, 0, -.25], w); if (w > .5) this.curl(L, [1, 1, 1, 1, 1]); }
  }
}
{ const v = () => new THREE.Vector3(), m = () => new THREE.Matrix4(), q = () => new THREE.Quaternion(); Player.T = { a: v(), b: v(), c: v(), d: v(), e: v(), f: v(), g: v(), m: m(), n: m(), o: m(), q: q(), r: q() }; }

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
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), new THREE.MeshStandardMaterial({ map, bumpMap: bm, bumpScale: 1.5, roughness: .38, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0 }));
  m.castShadow = true; return m;
}
