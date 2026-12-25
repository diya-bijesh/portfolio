/* The game menus inside the details panel: company boxes first, then a stack of rows with one open at a time. */
const Menu = (() => {
  /* pixel icons for the skills, drawn as text: # is filled */
  const ART = {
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

  /* the emblem on a company box: a processor with a neural network firing inside it */
  const NET = (() => {
    const L = [[23, [27, 40, 53]], [40, [22, 34, 46, 58]], [57, [33, 47]]]; let wires = '', dots = '', pins = '', n = 0;
    L.slice(0, 2).forEach(([x, ys], l) => ys.forEach(y => L[l + 1][1].forEach(z => { const d = `M${x} ${y}L${L[l + 1][0]} ${z}`; wires += `<path class="wire" d="${d}"/>`; if (n++ % 3 === 0) wires += `<path class="pulse" style="--d:${(l * .55 + (n % 4) * .3).toFixed(2)}s" pathLength="100" d="${d}"/>`; })));
    L.forEach(([x, ys], l) => ys.forEach((y, k) => { dots += `<circle class="l${l}" cx="${x}" cy="${y}" r="4" style="--d:${(l * .55 + k * .3).toFixed(2)}s"/>`; }));
    for (const p of [26, 40, 54]) pins += `M${p} 3V11M${p} 69V77M3 ${p}H11M69 ${p}H77`;
    return `<svg class="net" viewBox="0 0 80 80" aria-hidden="true"><path class="pins" d="${pins}"/><path class="case" d="M18 11H62L69 18V62L62 69H18L11 62V18Z"/>${wires}${dots}</svg>`;
  })();

  const ROWS = [['problem', 'Problem statement'], ['solution', 'Solution'], ['stack', 'Tech stack'], ['skills', 'Skills learned']];
  const BODY = {
    problem: t => `<p>${t}</p>`, solution: t => `<p>${t}</p>`,
    stack: lanes => `<div class="flow"><svg class="wires" aria-hidden="true"><defs>${['blue', 'green'].map(c => `<marker id="tip-${c}" viewBox="0 0 8 8" refX="7.500" refY="4" markerWidth="8" markerHeight="8" orient="auto" markerUnits="userSpaceOnUse"><path class="${c}" d="M0 .5L8 4L0 7.500Z"/></marker>`).join('')}</defs><g></g></svg>${lanes.map(l => `<section class="lane ${l.tone}"><h4>${l.title}</h4><div class="grid">${l.nodes.map(n => `<div class="unit ${n.shape}" data-id="${n.id}"><b>${n.name}</b><span>${n.note}</span></div>`).join('')}</div></section>`).join('')}</div>`,
    skills: list => `<div class="bag">${list.map(([k, t]) => `<button type="button" class="node">${icon(k)}<span>${t}</span></button>`).join('')}</div><p class="info" aria-live="polite"></p>`
  };

  let ui = null, list = null, job = -1, home = '';

  function show(html, title, sub) {
    ui.title.textContent = title; ui.body.innerHTML = (sub ? `<p class="sub">${sub}</p>` : '') + html; ui.scroll.scrollTop = 0; ui.panel.classList.toggle('deep', job >= 0);
    ui.back.textContent = job >= 0 ? 'Back to ' + home.toLowerCase() : 'Back to the pitch'; ui.next.hidden = job >= 0; if (job < 0) ui.reset();
  }
  function jobs(from) {
    job = -1; show(`<div class="jobs">${list.map((j, i) => `<button type="button" class="job" data-job="${i}">${NET}<span class="who"><b>${j.name}</b><span>${j.role}</span><small>${j.when}</small></span></button>`).join('')}</div>`, home);
    if (from >= 0) ui.body.querySelector(`[data-job="${from}"]`).focus({ preventScroll: true });
  }
  function open(i) {
    job = i; const j = list[i];
    show(`<div class="rows">${ROWS.map(([k, t], n) => `<section class="row"><h3><button type="button" id="row-${k}" aria-controls="body-${k}" data-row="${n}">${t}</button></h3><div class="fold"><div class="inner" id="body-${k}" role="region" aria-labelledby="row-${k}">${BODY[k](j[k])}${ROWS[n + 1] ? `<button type="button" class="on-next" data-row="${n + 1}" data-go="1">Next: ${ROWS[n + 1][1].toLowerCase()}</button>` : ''}</div></div></section>`).join('')}</div>`, j.name, `${j.role}, ${j.when}`);
    const info = ui.body.querySelector('.info'), nodes = [...ui.body.querySelectorAll('.node')];
    const pick = n => { nodes.forEach((b, k) => { b.classList.toggle('on', k === n); b.setAttribute('aria-pressed', k === n); }); info.innerHTML = `<b>${j.skills[n][1]}</b> ${j.skills[n][2]}`; };
    nodes.forEach((b, n) => { b.onclick = b.onfocus = b.onpointerenter = () => pick(n); }); pick(0);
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
    for (const lane of list[job].stack) for (const n of lane.nodes) for (const t of n.to) {
      const a = at[n.id], b = at[t], flat = Math.abs(a.y - b.y) < 6;
      d += `<path class="${lane.tone}" marker-end="url(#tip-${lane.tone})" d="${flat ? (a.x < b.x ? `M${a.r} ${a.y}H${b.l - 1}` : `M${a.l} ${a.y}H${b.r + 1}`) : `M${a.x} ${a.b}V${b.t - 1}`}"/>`;
    }
    f.querySelector('.wires g').innerHTML = d;
  }

  /* arrow keys move between the blocks, as in any game menu */
  function arrows(e) {
    const dir = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[e.key]; if (!dir || !list) return;
    const all = [...ui.panel.querySelectorAll('button')].filter(b => b.offsetParent), cur = all.includes(document.activeElement) ? document.activeElement : null;
    if (!cur) { if (all[0]) { all[0].focus(); e.preventDefault(); } return; }
    const c = cur.getBoundingClientRect(), cx = c.left + c.width / 2, cy = c.top + c.height / 2; let best = null, score = 1e9;
    for (const b of all) if (b !== cur) { const r = b.getBoundingClientRect(), dx = r.left + r.width / 2 - cx, dy = r.top + r.height / 2 - cy, along = dx * dir[0] + dy * dir[1], off = Math.abs(dx * dir[1]) + Math.abs(dy * dir[0]); if (along > 8 && along + off * 2.2 < score) { score = along + off * 2.2; best = b; } }
    if (best) { best.focus(); e.preventDefault(); }
  }

  return {
    init(o) {
      ui = o; addEventListener('keydown', arrows); addEventListener('resize', () => list && job >= 0 && wire());
      o.body.addEventListener('click', e => { const b = e.target.closest('[data-job],[data-row]'); if (!b) return; b.dataset.job ? open(+b.dataset.job) : unfold(+b.dataset.row, b.dataset.go); });
    },
    open(title, entries) { home = title; list = entries; jobs(); },
    close() { list = null; job = -1; ui.panel.classList.remove('deep'); ui.next.hidden = false; ui.back.textContent = 'Back to the pitch'; },
    /* one step up; false when there is nowhere left to go but the pitch */
    up() { if (!list || job < 0) return false; jobs(job); return true; }
  };
})();
