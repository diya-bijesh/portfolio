/* The game menus inside the details panel: blocks, then four tiles, then one tile opened up. */
const Menu = (() => {
  /* pixel icons, drawn as text: # is filled */
  const ART = {
    doc: '.#######...|.#.....##..|.#.....###.|.#.......#.|.#.####..#.|.#.......#.|.#.#####.#.|.#.......#.|.#.#####.#.|.#.......#.|.#########.',
    gear: '....###....|.#..###..#.|.#########.|..#######..|####...####|###.....###|####...####|..#######..|.#########.|.#..###..#.|....###....',
    data: '..#######..|.#########.|.#########.|..#######..|.#.......#.|.#########.|..#######..|.#.......#.|.#########.|.#########.|..#######..',
    person: '...#####...|..#######..|..#######..|..#######..|...#####...|...........|..#######..|.#########.|###########|###########|###########',
    plug: '..##...##..|..##...##..|..##...##..|.#########.|.#########.|.#########.|..#######..|...#####...|....###....|....###....|....###....',
    find: '..#####....|.##...##...|##.....##..|#.......#..|#.......#..|##.....##..|.##...###..|..#######..|.......###.|........###|.........##',
    chat: '.#########.|###########|##.##.##.##|##.##.##.##|###########|###########|.#########.|..###......|..##.......|..#........|...........',
    chip: '..#..#..#..|..#..#..#..|###########|..#.....#..|..#.###.#..|###.###.###|..#.###.#..|..#.....#..|###########|..#..#..#..|..#..#..#..',
    rank: '....###....|....###....|....###....|....###....|###.###....|###.###....|###.###....|###.###.###|###.###.###|###.###.###|###.###.###',
    case: '...#####...|...#...#...|###########|###########|###########|####...####|.....#.....|####...####|###########|###########|###########',
    date: '..#.....#..|..#.....#..|###########|###########|#.........#|#.##.##.#.#|#.........#|#.##.##.#.#|#.........#|#.........#|###########',
    alert: '.....#.....|....###....|....#.#....|...##.##...|...##.##...|..###.###..|..###.###..|.#########.|.####.####.|###########|...........',
    bulb: '...#####...|..#######..|.#########.|.#########.|.#########.|..#######..|...#####...|...#####...|...........|...#####...|....###....',
    tree: '....###....|....###....|....###....|.....#.....|.#########.|.#...#...#.|.#...#...#.|###.###.###|###.###.###|###.###.###|...........',
    star: '.....#.....|....###....|....###....|###########|.#########.|..#######..|..#######..|.#########.|.####.####.|.##.....##.|...........',
    book: '.....#.....|####.#.####|#...###...#|#.##.#.##.#|#....#....#|#.##.#.##.#|#....#....#|#.##.#.##.#|#....#....#|#######.###|.....#.....',
    link: '.....#####.|....##...##|....#.....#|..###....##|.##.##.###.|##...###...|.###.##.##.|##....###..|#.....#....|##...##....|.#####.....'
  };
  const icon = k => { const r = ART[k].split('|'); let d = ''; r.forEach((l, y) => l.replace(/#+/g, (m, x) => { d += `M${x} ${y}h${m.length}v1h-${m.length}z`; })); return `<svg class="px" viewBox="0 0 11 11" aria-hidden="true" shape-rendering="crispEdges"><path d="${d}"/></svg>`; };
  /* words appear one after another, like a line of dialogue */
  const say = t => `<p class="say">${t.split(' ').map((w, i) => `<span style="--n:${i}">${w}</span>`).join(' ')}</p>`;

  const PARTS = [['problem', 'Problem statement', 'alert', 'problem'], ['solution', 'Solution', 'bulb', 'solution'], ['stack', 'Tech stack', 'tree', 'tech stack'], ['skills', 'Skills learned', 'star', 'skills']];
  const PAGE = {
    problem: p => say(p.text) + `<h3>${p.label}</h3><ul class="loot">${p.list.map(([k, t]) => `<li>${icon(k)}${t}</li>`).join('')}</ul>`,
    solution: p => say(p.text) + `<h3>${p.label}</h3><ol class="moves">${p.steps.map(([k, t, d]) => `<li>${icon(k)}<div><b>${t}</b><span>${d}</span></div></li>`).join('')}</ol>`,
    stack: p => `<p class="key">${p.key.map(k => `<span>${k}</span>`).join('')}</p><div class="board"><i class="token"></i>${p.nodes.map(([k, t], i) => `<button type="button" class="node n${i + 1}" data-i="${i}">${icon(k)}<span>${t}</span></button>`).join('')}</div><p class="info" aria-live="polite"></p>`,
    skills: p => `<div class="bag">${p.list.map(([k, t], i) => `<button type="button" class="node" data-i="${i}">${icon(k)}<span>${t}</span></button>`).join('')}</div><p class="info" aria-live="polite"></p>`
  };

  let ui = null, list = null, at = { job: -1, part: -1 }, home = '';
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

  function show(html, title, sub, from) {
    ui.title.textContent = title; ui.body.innerHTML = (sub ? `<p class="sub">${sub}</p>` : '') + html; ui.scroll.scrollTop = 0;
    ui.panel.classList.toggle('deep', at.job >= 0); ui.panel.classList.toggle('open', at.part >= 0);
    if (from && !calm) { /* the tile you pressed grows into the page */
      const a = from, b = ui.scroll.getBoundingClientRect(), px = v => Math.max(0, v) + 'px';
      ui.scroll.animate([{ clipPath: `inset(${px(a.top - b.top)} ${px(b.right - a.right)} ${px(b.bottom - a.bottom)} ${px(a.left - b.left)})`, background: 'rgb(255 213 28 / .95)' }, { clipPath: 'inset(0)', background: 'rgb(255 213 28 / 0)' }], { duration: 420, easing: 'steps(9)' });
    }
    buttons();
  }
  function buttons() {
    ui.back.textContent = at.part >= 0 ? 'Back to ' + list[at.job].name : at.job >= 0 ? 'Back to ' + home.toLowerCase() : 'Back to the pitch';
    if (at.part >= 0) { const n = (at.part + 1) % PARTS.length; ui.next.textContent = 'Next: ' + PARTS[n][3]; ui.next.onclick = () => part(n, null); ui.next.hidden = false; }
    else if (at.job >= 0) ui.next.hidden = true;
    else { ui.next.hidden = false; ui.reset(); }
  }
  const focus = q => { const b = ui.body.querySelector(q); if (b) b.focus({ preventScroll: true }); };

  function jobs(back) {
    const was = at.job; at = { job: -1, part: -1 };
    show(`<div class="jobs">${list.map((j, i) => `<button type="button" class="job" data-job="${i}">${icon(j.icon)}<span class="who"><b>${j.name}</b><span>${j.role}</span><small>${j.when}</small></span></button>`).join('')}</div>`, home);
    if (back) focus(`[data-job="${was}"]`);
  }
  function job(i, from, back) {
    const was = at.part; at = { job: i, part: -1 }; const j = list[i];
    show(`<div class="tiles">${PARTS.map(([, t, k], n) => `<button type="button" class="tile" data-part="${n}">${icon(k)}<span>${t}</span></button>`).join('')}</div>`, j.name, `${j.role}, ${j.when}`, from);
    focus(`[data-part="${back ? was : 0}"]`);
  }
  function part(n, from) {
    at.part = n; const [key, title] = PARTS[n], data = list[at.job][key];
    show(PAGE[key](data), title, '', from);
    const items = data.nodes || (key === 'skills' && data.list);
    if (items) {
      const info = ui.body.querySelector('.info'), nodes = [...ui.body.querySelectorAll('.node')];
      const pick = i => { nodes.forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-pressed', k === i); }); info.innerHTML = `<b>${items[i][1]}</b> ${items[i][2]}`; };
      nodes.forEach((b, i) => { b.onclick = b.onfocus = b.onpointerenter = () => pick(i); }); pick(0); if (from) nodes[0].focus({ preventScroll: true });
    } else ui.title.focus({ preventScroll: true });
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
      ui = o; addEventListener('keydown', arrows);
      o.body.addEventListener('click', e => { const b = e.target.closest('[data-job],[data-part]'); if (!b) return; const r = b.getBoundingClientRect(); b.dataset.job ? job(+b.dataset.job, r) : part(+b.dataset.part, r); });
    },
    open(title, entries) { home = title; list = entries; at = { job: -1, part: -1 }; jobs(); },
    close() { list = null; at = { job: -1, part: -1 }; ui.panel.classList.remove('deep', 'open'); ui.next.hidden = false; ui.back.textContent = 'Back to the pitch'; },
    /* one step up; false when there is nowhere left to go but the pitch */
    up() { if (!list || at.job < 0) return false; at.part >= 0 ? job(at.job, null, true) : jobs(true); return true; }
  };
})();
