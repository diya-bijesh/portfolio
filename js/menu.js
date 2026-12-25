/* The game menus inside the details panel: company boxes first, then a stack of rows with one open at a time. */
const Menu = (() => {
  /* pixel icons, drawn as text: # is filled */
  const ART = {
    code: '...........|...#...#...|..##...##..|.##..#..##.|##...#...##|#...#.....#|##...#...##|.##..#..##.|..##...##..|...#...#...|...........',
    eye: '...........|...#####...|.##.....##.|##..###..##|#..#####..#|#..#####..#|##..###..##|.##.....##.|...#####...|...........|...........',
    key: '..###......|.#####.....|##...##....|##...##....|.#####.....|..###......|...##......|...####....|...##......|...####....|...##......',
    map: '....###....|...#####...|..##...##..|..##...##..|...#####...|...#####...|....###....|.....#.....|.#...#...#.|#.........#|.#########.',
    mail: '...........|###########|##.......##|#.##...##.#|#...###...#|#....#....#|#.........#|#.........#|###########|...........|...........',
    in: '###########|###########|##.########|###########|##.#.#...##|##.#..##.##|##.#.###.##|##.#.###.##|##.#.###.##|###########|###########',
    git: '.##.....##.|####...####|.##.....##.|.##.....##.|.##....###.|.##...###..|.#######...|.####......|.##........|####.......|.##........',
    doc: '.#######...|.#.....##..|.#.....###.|.#.......#.|.#.####..#.|.#.......#.|.#.#####.#.|.#.......#.|.#.#####.#.|.#.......#.|.#########.',
    gear: '....###....|.#..###..#.|.#########.|..#######..|####...####|###.....###|####...####|..#######..|.#########.|.#..###..#.|....###....',
    data: '..#######..|.#########.|.#########.|..#######..|.#.......#.|.#########.|..#######..|.#.......#.|.#########.|.#########.|..#######..',
    plug: '..##...##..|..##...##..|..##...##..|.#########.|.#########.|.#########.|..#######..|...#####...|....###....|....###....|....###....',
    find: '..#####....|.##...##...|##.....##..|#.......#..|#.......#..|##.....##..|.##...###..|..#######..|.......###.|........###|.........##',
    chip: '..#..#..#..|..#..#..#..|###########|..#.....#..|..#.###.#..|###.###.###|..#.###.#..|..#.....#..|###########|..#..#..#..|..#..#..#..',
    rank: '....###....|....###....|....###....|....###....|###.###....|###.###....|###.###....|###.###.###|###.###.###|###.###.###|###.###.###',
    book: '.....#.....|####.#.####|#...###...#|#.##.#.##.#|#....#....#|#.##.#.##.#|#....#....#|#.##.#.##.#|#....#....#|#######.###|.....#.....',
    link: '.....#####.|....##...##|....#.....#|..###....##|.##.##.###.|##...###...|.###.##.##.|##....###..|#.....#....|##...##....|.#####.....'
  };
  const icon = k => { const r = ART[k].split('|'); let d = ''; r.forEach((l, y) => l.replace(/#+/g, (m, x) => { d += `M${x} ${y}h${m.length}v1h-${m.length}z`; })); return `<svg class="px" viewBox="0 0 11 11" aria-hidden="true" shape-rendering="crispEdges"><path d="${d}"/></svg>`; };

  /* the emblems on the boxes: the same processor each time, with something different running inside it */
  const NET = (() => {
    const L = [[23, [27, 40, 53]], [40, [22, 34, 46, 58]], [57, [33, 47]]]; let wires = '', dots = '', n = 0;
    L.slice(0, 2).forEach(([x, ys], l) => ys.forEach(y => L[l + 1][1].forEach(z => { const d = `M${x} ${y}L${L[l + 1][0]} ${z}`; wires += `<path class="wire" d="${d}"/>`; if (n++ % 3 === 0) wires += `<path class="pulse" style="--d:${(l * .55 + (n % 4) * .3).toFixed(2)}s" pathLength="100" d="${d}"/>`; })));
    L.forEach(([x, ys], l) => ys.forEach((y, k) => { dots += `<circle class="l${l}" cx="${x}" cy="${y}" r="4" style="--d:${(l * .55 + k * .3).toFixed(2)}s"/>`; }));
    return wires + dots;
  })();
  const wave = (y, d) => `<path class="wave" style="--d:${d}s" d="M-2 ${y}${'q6 -6 12 0t12 0'.repeat(4)}"/>`, half = 'M39 23C34 19 27 22 27 28C21 30 20 37 24 41C20 46 23 53 29 54C31 60 37 60 39 56Z', folds = 'M28 30C31 30 33 32 33 35M24 41C28 40 31 42 32 45M30 53C31 50 33 49 36 50';
  const INSIDE = {
    net: NET,
    flood: `<path class="gold" d="M28 43V32L40 21L52 32V43"/><path class="gold" d="M37 43V36H43V43"/>${wave(48, 0)}${wave(57, -.8)}`,
    shield: `<path class="glow" d="M40 19L57 25V39C57 50 50 57 40 62C30 57 23 50 23 39V25Z"/><circle class="dot" cx="40" cy="37" r="4.5"/><path class="gold" d="M40 41V50"/><path class="scan" d="M24 0H56"/>`,
    brain: `<g class="glow"><path d="${half}"/><path d="${folds}"/><g transform="matrix(-1 0 0 1 80 0)"><path d="${half}"/><path d="${folds}"/></g></g><circle class="dot beat" cx="49.500" cy="39" r="4.200"/><path class="scan" d="M18 0H62"/>`,
    ball: `<g class="spin"><circle class="glow" cx="40" cy="40" r="20"/><path class="solid" d="M40 31.500L48.100 37.400L45 46.900H35L31.900 37.400Z"/><path class="glow" d="M40 31.500V20M48.100 37.400L59 33.800M45 46.900L51.800 56.200M35 46.900L28.200 56.200M31.900 37.400L21 33.800"/></g>`
  };
  const pins = [26, 40, 54].map(p => `M${p} 3V11M${p} 69V77M3 ${p}H11M69 ${p}H77`).join(''), CASE = 'M18 11H62L69 18V62L62 69H18L11 62V18Z';
  let made = 0;
  const emblem = k => { const id = 'case' + (++made); return `<svg class="net" viewBox="0 0 80 80" aria-hidden="true"><clipPath id="${id}"><path d="${CASE}"/></clipPath><path class="pins" d="${pins}"/><path class="case" d="${CASE}"/><g clip-path="url(#${id})">${INSIDE[k]}</g></svg>`; };

  /* every skill, and the entries that use it */
  const INFO = {}; for (const g in TECH) for (const [k, name, about] of TECH[g]) INFO[name] = { icon: k, about, used: [] };
  [['work', WORK], ['projects', PROJECTS]].forEach(([id, all]) => all.forEach((e, i) => e.tech.forEach(t => { if (INFO[t]) INFO[t].used.push({ id, i, e }); else console.warn('Not listed in TECH: ' + t); })));

  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const ROWS = [['problem', 'Problem statement'], ['solution', 'Solution'], ['stack', 'Architecture'], ['tech', 'Tech stack used']];
  const told = lanes => lanes.some(l => l.nodes.some(n => n && n.about));
  const BODY = {
    problem: t => `<p>${t}</p>`, solution: t => `<p>${t}</p>`,
    stack: lanes => `${told(lanes) ? '<p class="tip">Pick a box to see what it does.</p>' : ''}<div class="flow"><svg class="wires" aria-hidden="true"><defs>${['blue', 'green'].map(c => `<marker id="tip-${c}" viewBox="0 0 8 8" refX="7.500" refY="4" markerWidth="8" markerHeight="8" orient="auto" markerUnits="userSpaceOnUse"><path class="${c}" d="M0 .5L8 4L0 7.500Z"/></marker>`).join('')}</defs><g></g></svg>${lanes.map(l => `<section class="lane ${l.tone}"><h4>${l.title}</h4><div class="grid">${l.nodes.map(n => !n ? '<i></i>' : `<${n.about ? 'button type="button"' : 'div'} class="unit ${n.shape}" data-id="${n.id}"><b>${n.name}</b><span>${n.note}</span></${n.about ? 'button' : 'div'}>`).join('')}</div></section>`).join('')}</div>${told(lanes) ? '<p class="info part" aria-live="polite"></p>' : ''}`,
    tech: list => `<div class="bag">${list.map(t => `<button type="button" class="node">${icon(INFO[t].icon)}<span>${t}</span></button>`).join('')}</div><p class="info" aria-live="polite"></p>`
  };

  let ui = null, live = false, list = null, job = -1, home = '', origin = null; /* origin: the skill that led here */

  function show(html, title, sub) {
    ui.title.textContent = title; ui.body.innerHTML = (sub ? `<p class="sub">${sub}</p>` : '') + html; ui.scroll.scrollTop = 0; ui.panel.classList.toggle('deep', job >= 0);
    ui.back.textContent = job >= 0 ? 'Back to ' + (origin ? origin.name : home).toLowerCase() : 'Back to the pitch'; ui.next.hidden = job >= 0; if (job < 0) ui.reset();
  }
  function jobs(from) {
    job = -1; origin = null; ui.panel.classList.toggle('tall', list.length > 1); show(`<div class="jobs${list.length > 1 ? ' many' : ''}">${list.map((j, i) => `<button type="button" class="job" data-job="${i}">${emblem(j.art)}<span class="who"><b>${j.name}</b><span>${j.role}</span>${j.when ? `<small>${j.when}</small>` : ''}</span></button>`).join('')}</div>`, home);
    if (from >= 0) ui.body.querySelector(`[data-job="${from}"]`).focus({ preventScroll: true });
  }
  function open(i) {
    job = i; const j = list[i];
    show(`<div class="rows">${ROWS.map(([k, t], n) => `<section class="row"><h3><button type="button" id="row-${k}" aria-controls="body-${k}" data-row="${n}">${t}</button></h3><div class="fold"><div class="inner" id="body-${k}" role="region" aria-labelledby="row-${k}">${BODY[k](j[k])}${ROWS[n + 1] ? `<button type="button" class="on-next" data-row="${n + 1}" data-go="1">Next: ${ROWS[n + 1][1].toLowerCase()}</button>` : ''}</div></div></section>`).join('')}</div>`, j.name, [j.role, j.when].filter(Boolean).join(', '));
    const info = ui.body.querySelector('.info:not(.part)'), nodes = [...ui.body.querySelectorAll('.node')];
    const pick = n => { nodes.forEach((b, k) => { b.classList.toggle('on', k === n); b.setAttribute('aria-pressed', k === n); }); const t = j.tech[n], here = j.where && j.where[t]; info.innerHTML = `<b>${t}</b> ${here ? `<small>${INFO[t].about}</small>${here}` : INFO[t].about}`; };
    nodes.forEach((b, n) => { b.onfocus = b.onpointerenter = () => pick(n); b.onclick = () => { pick(n); info.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' }); }; }); pick(0);
    /* the diagram: pick a box to read what it does */
    const part = ui.body.querySelector('.part'), all = j.stack.flatMap(l => l.nodes).filter(n => n && n.about), units = [...ui.body.querySelectorAll('button.unit')];
    const tell = (n, move) => { units.forEach(u => { const on = u.dataset.id === n.id; u.classList.toggle('on', on); u.setAttribute('aria-pressed', on); }); part.innerHTML = `<b>${n.name}</b> ${n.about}`; if (move) part.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' }); };
    if (part) { units.forEach(u => { const n = all.find(x => x.id === u.dataset.id); u.onclick = () => tell(n, true); u.onfocus = () => tell(n); }); tell(all[0]); }
    unfold(0); ui.body.querySelector('[data-row="0"]').focus({ preventScroll: true });
  }
  /* open one row and close the rest */
  function unfold(n, move) {
    const rows = [...ui.body.querySelectorAll('.row')];
    rows.forEach((r, k) => { const is = k === n; r.classList.toggle('is', is); r.querySelector('h3 button').setAttribute('aria-expanded', is); r.querySelector('.inner').inert = !is; });
    if (move) rows[n].querySelector('h3 button').focus({ preventScroll: true });
    wire(); setTimeout(() => { if (list && rows[n].isConnected) { wire(); const s = ui.scroll.getBoundingClientRect(), r = rows[n].getBoundingClientRect(); if (r.bottom > s.bottom || r.top < s.top) ui.scroll.scrollTo({ top: ui.scroll.scrollTop + r.top - s.top - 8, behavior: 'smooth' }); } }, 340);
  }
  /* draw the connectors between the boxes, wherever the layout has put them */
  function wire() {
    const f = ui.body.querySelector('.flow'); if (!f || !f.offsetWidth) return; const o = f.getBoundingClientRect(), at = {}; let d = '';
    f.querySelectorAll('.unit').forEach(u => { const r = u.getBoundingClientRect(); at[u.dataset.id] = { l: r.left - o.left, r: r.right - o.left, t: r.top - o.top, b: r.bottom - o.top, x: (r.left + r.right) / 2 - o.left, y: (r.top + r.bottom) / 2 - o.top }; });
    for (const lane of list[job].stack) for (const n of lane.nodes.filter(Boolean)) for (const t of n.to) {
      const a = at[n.id], b = at[t], flat = Math.abs(a.y - b.y) < 6;
      d += `<path class="${lane.tone}" marker-end="url(#tip-${lane.tone})" d="${flat ? (a.x < b.x ? `M${a.r} ${a.y}H${b.l - 1}` : `M${a.l} ${a.y}H${b.r + 1}`) : a.y < b.y ? `M${a.x} ${a.b}V${b.t - 1}` : `M${a.x} ${a.t}V${b.b + 1}`}"/>`;
    }
    f.querySelector('.wires g').innerHTML = d;
  }

  /* ---------- pages with no boxes to open ---------- */
  const PAGES = {
    skills() {
      ui.body.innerHTML = `<div class="shelf">${Object.entries(TECH).map(([g, all]) => `<section><h3>${g}</h3><div class="chips">${all.map(t => `<button type="button" class="chip" data-skill="${t[1]}" aria-pressed="false">${t[1]}</button>`).join('')}</div></section>`).join('')}</div><div class="used" aria-live="polite"><p>Pick a skill to see where it was used.</p></div>`;
    },
    education() {
      ui.body.innerHTML = EDUCATION.map(e => `${e.heading ? `<h3 class="head">${e.heading}</h3>` : ''}<div class="study"><div><b>${e.title}</b>${e.lines.map(l => `<span>${l}</span>`).join('')}</div><div class="marks">${(e.scores || [[e.score, e.unit]]).map(([n, of]) => `<p><strong>${n}</strong><span>${of}</span></p>`).join('')}</div></div>`).join('');
    },
    about() {
      ui.body.innerHTML = `<p class="hello">${ABOUT.hello}</p>${ABOUT.paragraphs.length ? ABOUT.paragraphs.map(p => `<p>${p}</p>`).join('') : '<p class="soon">More about me coming soon.</p>'}<h3 class="head">Contact</h3><div class="links">${ABOUT.links.map(l => { const inner = `${icon(l.icon)}<span><b>${l.name}</b><small>${l.url ? l.text : 'Coming soon'}</small></span>`; return l.url ? `<a class="link" href="${l.url}"${l.url.startsWith('mailto:') ? '' : ' target="_blank" rel="noopener"'}>${inner}</a>` : `<div class="link off">${inner}</div>`; }).join('')}</div>`;
    }
  };
  function skill(name) {
    ui.body.querySelectorAll('.chip').forEach(c => { const on = c.dataset.skill === name; c.classList.toggle('on', on); c.setAttribute('aria-pressed', on); });
    const s = INFO[name]; ui.body.querySelector('.chip.on').scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
    ui.body.querySelector('.used').innerHTML = `<p><b>${name}</b> ${s.about}</p>${s.used.length ? `<h4>Used in</h4><div class="where">${s.used.map(u => `<button type="button" data-go-to="${u.id}" data-entry="${u.i}">${emblem(u.e.art)}<span>${u.e.name}</span></button>`).join('')}</div>` : '<p class="soon">Not linked to a project yet.</p>'}`;
  }

  /* arrow keys move between the blocks, as in any game menu */
  function arrows(e) {
    const dir = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[e.key]; if (!dir || !live) return;
    const all = [...ui.panel.querySelectorAll('button,a')].filter(b => b.offsetParent), cur = all.includes(document.activeElement) ? document.activeElement : null;
    if (!cur) { if (all[0]) { all[0].focus(); e.preventDefault(); } return; }
    const c = cur.getBoundingClientRect(), cx = c.left + c.width / 2, cy = c.top + c.height / 2; let best = null, score = 1e9;
    for (const b of all) if (b !== cur) { const r = b.getBoundingClientRect(), dx = r.left + r.width / 2 - cx, dy = r.top + r.height / 2 - cy, along = dx * dir[0] + dy * dir[1], off = Math.abs(dx * dir[1]) + Math.abs(dy * dir[0]); if (along > 8 && along + off * 2.2 < score) { score = along + off * 2.2; best = b; } }
    if (best) { best.focus(); e.preventDefault(); }
  }

  return {
    init(o) {
      ui = o; addEventListener('keydown', arrows); addEventListener('resize', () => list && job >= 0 && wire());
      o.body.addEventListener('click', e => { const b = e.target.closest('[data-job],[data-row],[data-skill],[data-go-to]'); if (!b) return; if (b.dataset.skill) return skill(b.dataset.skill); if (b.dataset.goTo) return ui.go(b.dataset.goTo, +b.dataset.entry, { id: 'skills', name: ui.title.textContent, skill: ui.body.querySelector('.chip.on').dataset.skill }); b.dataset.job ? open(+b.dataset.job) : unfold(+b.dataset.row, b.dataset.go); });
    },
    open(title, entries) { live = true; home = title; list = entries; jobs(); },
    page(kind, title) { live = true; ui.title.textContent = title; ui.panel.classList.add('tall', kind); PAGES[kind](); },
    pick(i, from) {
      if (typeof i === 'string') { skill(i); return ui.body.querySelector('.chip.on').focus({ preventScroll: true }); }
      if (list && list[i]) { origin = from || null; open(i); }
    },
    close() { live = false; list = null; job = -1; origin = null; ui.panel.classList.remove('deep', 'tall', 'skills', 'education', 'about'); ui.next.hidden = false; ui.back.textContent = 'Back to the pitch'; },
    /* one step up (back to the skill, if that is what opened this entry); false when there is nowhere left to go but the pitch */
    up() { if (!list || job < 0) return false; if (origin) { ui.go(origin.id, origin.skill); return true; } jobs(job); return true; }
  };
})();
