/* The close-up players: ink-and-flat-colour drawings, written as SVG so they stay sharp at any size.
   Each one is put together from a face, a hairstyle, a pose and a kit. All of them are invented people. */
const Portraits = (() => {
  const INK = '#17110f';
  const n = v => +v.toFixed(1);
  const mixHex = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
  const darker = (c, t = .34) => mixHex(c, '#1a0d1c', t);
  let uid = 0;

  /* a limb: a smooth outline round [x, y, radius] points */
  function tube(pts) {
    const P = [], at = i => pts[Math.max(0, Math.min(pts.length - 1, i))];
    const cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3);
    for (let i = 0; i < pts.length - 1; i++) for (let s = 0; s < 8; s++) P.push([0, 1, 2].map(k => cr(at(i - 1)[k], at(i)[k], at(i + 1)[k], at(i + 2)[k], s / 8)));
    P.push(pts[pts.length - 1]);
    const L = [], R = [];
    P.forEach((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; L.push([p[0] + nx * p[2], p[1] + ny * p[2]]); R.unshift([p[0] - nx * p[2], p[1] - ny * p[2]]); });
    const e = P[P.length - 1][2], s = P[0][2], j = a => a.map(p => n(p[0]) + ' ' + n(p[1])).join('L');
    return `M${j(L)}A${n(e)} ${n(e)} 0 0 0 ${n(R[0][0])} ${n(R[0][1])}L${j(R)}A${n(s)} ${n(s)} 0 0 0 ${n(L[0][0])} ${n(L[0][1])}Z`;
  }
  /* flat colour, one hard-edged shadow on the side away from the light, ink line on top */
  function cel(d, base, o = {}) {
    const id = 'c' + (++uid), { dx = 16, dy = -8, w = 7, dark = darker(base), inside = '' } = o;
    return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})"><path d="${d}" fill="${dark}"/><path d="${d}" fill="${base}" transform="translate(${dx} ${dy})"/>${inside}</g><path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`;
  }
  /* several shapes that read as one: the ink goes round the outside only */
  const joined = (ds, base, o = {}) => ds.map(d => `<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="11" stroke-linejoin="round"/>`).join('') + ds.map(d => cel(d, base, { ...o, w: 0 })).join('');
  const line = (d, w = 4, c = INK) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const fill = (d, c = INK, more = '') => `<path d="${d}" fill="${c}" ${more}/>`;
  /* alternating valley and tip points, joined with slightly curved strokes like locks of hair */
  function locks(p, bend = .13) {
    let d = `M${p[0]}`;
    for (let i = 1; i < p.length; i++) { const [a, b] = p[i - 1], [x, y] = p[i], s = i % 2 ? bend : -bend * .6; d += `Q${n((a + x) / 2 + (y - b) * s)} ${n((b + y) / 2 - (x - a) * s)} ${x} ${y}`; }
    return d + 'Z';
  }

  function ball(x, y, r) {
    const pt = (a, d) => [x + Math.cos(a) * r * d, y + Math.sin(a) * r * d], poly = p => 'M' + p.map(q => q.map(n).join(' ')).join('L') + 'Z';
    const t0 = -1.25, dark = [], seams = []; const mid = [0, 1, 2, 3, 4].map(i => pt(t0 + i * 1.2566, .34)); dark.push(poly(mid));
    for (let i = 0; i < 5; i++) {
      const a = t0 + i * 1.2566; seams.push(`M${pt(a, .34).map(n)}L${pt(a, .68).map(n)}`);
      dark.push(poly([pt(a, .68), pt(a + .33, .8), pt(a + .27, 1.05), pt(a - .27, 1.05), pt(a - .33, .8)]));
      seams.push(`M${pt(a + .33, .8).map(n)}L${pt(a + .6283, .74).map(n)}L${pt(a + 1.2566 - .33, .8).map(n)}M${pt(a + .6283, .74).map(n)}L${pt(a + .6283, 1).map(n)}`);
    }
    return cel(`M${n(x - r)} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`, '#fbfaf6', { dx: r * .16, dy: -r * .14, dark: '#aeb2c4', inside: dark.map(d => fill(d, '#1f1a1c')).join('') + line(seams.join(''), 5) + line(`M${pt(-2.5, .55).map(n)}A${n(r * .55)} ${n(r * .55)} 0 0 1 ${pt(-1.95, .6).map(n)}`, 7, '#4a4346') });
  }

  /* ---------- head, turned a little to the right ---------- */
  const HEAD = 'M398 200C388 120 430 72 506 72C572 72 610 112 604 172L606 204C602 222 603 236 599 250C594 284 580 318 556 342C544 353 516 355 500 347C468 332 436 308 420 284C408 262 404 240 402 226Z';
  const EAR = 'M408 206C390 186 368 194 370 222C372 250 386 274 404 274C414 274 418 262 416 250Z';

  function eye(x, y, sx, f) {
    const id = 'e' + (++uid), white = 'M-32 5C-19 -10 12 -14 32 -5C28 11 9 18 -10 16C-22 14 -29 10 -32 5Z', open = f.open || 1;
    return `<g transform="translate(${x} ${y}) rotate(${(f.tilt || 0) * Math.sign(sx)}) scale(${sx} ${open})"><g class="blink">
      <clipPath id="${id}"><path d="${white}"/></clipPath>${fill(white, '#fdfaf4')}
      <g clip-path="url(#${id})"><circle cx="${5 * Math.sign(sx) + 2}" cy="0" r="14.5" fill="${f.iris}"/><circle cx="${5 * Math.sign(sx) + 2}" cy="0" r="7.5" fill="${INK}"/><path d="M-34 -16H34V-3C10 -9 -14 -7 -34 6Z" fill="#2a1712" opacity=".38"/></g>
      <circle cx="${5 * Math.sign(sx) + 2 + 5 * Math.sign(sx)}" cy="-4.500" r="3.4" fill="#fff"/>
      ${fill('M-39 9C-26 -14 8 -23 37 -9L33 -2C10 -11 -16 -7 -30 8Z')}${line('M-13 19C2 22 18 17 27 8', 2.6)}</g>
      ${line('M-27 -17C-9 -28 15 -29 33 -19', 2.6)}</g>`;
  }

  const MOUTH = {
    smirk: () => line('M497 305C520 315 550 311 577 297', 5) + line('M574 290C580 294 582 299 581 304', 3.5) + line('M521 326C533 330 544 329 552 324', 3.5),
    calm: () => line('M500 307C522 309 548 308 570 303', 5) + line('M497 304C499 307 501 309 503 310', 3.5) + line('M521 325C533 328 544 327 551 323', 3.5),
    grin: () => fill('M492 297C520 304 554 301 581 287C578 314 556 331 532 330C510 329 497 316 492 297Z', '#fdfaf4', `stroke="${INK}" stroke-width="5" stroke-linejoin="round"`) + line('M503 313C526 320 554 316 573 306', 2.5) + line('M583 281C589 285 590 291 588 296', 3.5)
  };

  const HAIR = {
    /* long on top, swept back to the nape */
    swept: c => ({
      back: cel('M420 150C360 130 340 200 362 250C366 282 356 312 340 334C376 336 412 318 424 280Z', c, { dx: 14 }),
      front: cel('M609 176C612 138 598 112 568 102C566 58 512 26 462 38C398 34 350 78 356 142C352 172 360 200 384 226L402 224C404 204 410 190 420 180C446 172 462 150 474 128C484 142 520 134 548 134C578 136 598 152 609 176Z', c) +
        line('M566 104C536 86 492 84 458 104C430 120 408 146 398 182', 4) + line('M534 66C494 56 440 66 408 104C392 124 382 150 380 178', 4) + line('M474 128C486 112 512 106 536 110', 4) + line('M420 60C396 76 378 100 372 130', 3.5)
    }),
    /* messy spikes, shaved sides */
    spiky: c => ({
      back: '', fade: true,
      front: cel(locks([[408, 158], [352, 150], [392, 122], [338, 96], [396, 88], [360, 40], [424, 58], [418, 4], [466, 40], [492, -18], [518, 32], [568, -8], [572, 44], [626, 24], [612, 76], [660, 84], [622, 118], [642, 152], [608, 160], [600, 192], [582, 158], [562, 196], [546, 156], [520, 194], [506, 154], [476, 192], [468, 152], [434, 184], [430, 150]]), c, { dx: 12, dy: -10 }) +
        line('M424 58C430 82 442 100 456 112M466 40C472 66 484 88 498 102M518 32C522 60 532 84 546 98M572 44C572 70 580 92 592 108M396 88C410 104 424 114 438 120', 4)
    }),
    /* tight curls on top, shaved sides */
    curls: c => {
      const pts = [[418, 142, 30], [404, 104, 32], [424, 66, 34], [464, 42, 35], [508, 32, 36], [552, 42, 34], [588, 70, 32], [606, 108, 28], [598, 142, 23], [566, 136, 26], [530, 132, 27], [494, 134, 27], [456, 142, 27], [452, 96, 36], [500, 84, 40], [550, 92, 36]];
      return { back: '', fade: true, front: pts.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="${p[2] + 6}" fill="${INK}"/>`).join('') + pts.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="${p[2]}" fill="${darker(c, .3)}"/>`).join('') + pts.map(p => `<circle cx="${p[0] + 6}" cy="${p[1] - 5}" r="${p[2] - 7}" fill="${c}"/>`).join('') +
        pts.map(([x, y, r], i) => line(`M${x - r * .5} ${y + r * .25}A${n(r * .55)} ${n(r * .55)} 0 1 ${i % 2} ${n(x + r * .35)} ${n(y + r * .35)}`, 3.6, INK)).join('') };
    },
    /* tied up, with a band */
    bun: (c, k) => ({
      back: cel('M352 84C334 44 366 8 406 18C444 28 450 74 424 98C400 118 364 112 352 84Z', c, { dx: 10 }) + line('M368 84C366 58 384 40 410 42M388 98C384 78 396 62 418 62', 3.6),
      front: cel('M608 176C606 104 560 62 494 64C424 64 384 110 392 196L398 226L414 222C416 190 428 160 452 146C500 130 570 136 608 176Z', c) +
        line('M452 146C446 116 430 96 408 90M492 136C488 108 466 84 434 76M536 136C530 108 508 84 474 70M576 148C566 116 544 92 514 76', 3.6) +
        cel('M394 172C440 146 540 134 609 158L611 182C544 160 448 170 396 200Z', k.trim, { w: 5.5, dx: 10 }) + line('M586 160C604 186 612 210 606 236M578 158C590 184 594 200 588 216', 4)
    }),
    /* clipped short with a sharp hairline */
    buzz: c => ({
      back: '', fade: true,
      front: cel('M397 178C384 104 436 62 508 64C572 66 612 104 607 166L596 170C594 154 588 146 580 142C548 134 484 134 446 142C438 158 434 172 432 186Z', c, { dx: 12 }) + line('M456 118l8 -8M486 108l8 -8M518 104l8 -8M550 110l7 -7M430 138l7 -8M474 92l7 -7M506 86l7 -7M538 88l7 -7M572 124l6 -7', 3, mixHex(c, '#ffffff', .2))
    }),
    /* centre parting, falling to the cheekbones */
    curtain: c => ({
      back: cel('M400 130C352 140 350 220 360 262C364 290 356 306 348 318C384 316 414 296 418 262Z', c, { dx: 12 }),
      front: cel('M534 92C584 102 602 146 612 212C630 176 634 120 604 82C574 44 526 40 498 52C426 44 372 88 370 158C368 204 378 236 394 262C404 246 412 232 416 212C466 196 512 152 534 92Z', c) +
        line('M534 92C520 76 500 70 478 74M516 110C494 146 456 174 414 188M494 100C464 134 430 152 394 158M556 84C586 100 604 130 612 166M452 62C420 74 398 98 390 130', 3.8)
    })
  };
  const BEARD = c => fill('M404 236C410 250 416 262 424 270C446 286 470 290 486 286C512 278 560 276 580 280C590 270 596 258 600 244C598 288 582 322 558 344C544 355 516 357 499 349C466 334 434 310 418 284C408 264 404 250 404 236Z', c) + fill('M496 304C520 296 552 294 574 298C566 318 550 326 532 326C514 326 502 318 496 304Z', mixHex(c, '#b56a4c', .75));

  function head(l, k) {
    const h = HAIR[l.hair](l.hairColor, k), sk = l.skin, sh = darker(sk, .3), id = 'h' + (++uid);
    return `<g transform="translate(505 372) scale(1.17) translate(-510 -350)"><g class="head">${h.back}` + cel(EAR, sk, { dx: 8, dy: 0 }) + line('M402 216C390 206 380 214 382 230C390 230 396 238 392 250', 3.4) +
      `<clipPath id="${id}"><path d="${HEAD}"/></clipPath>${fill(HEAD, sk)}<g clip-path="url(#${id})">
        ${fill('M380 100L432 196L426 262L472 322L520 360L380 330Z', sh)}
        ${fill('M392 130C450 120 560 112 612 150L610 190C590 168 566 164 548 172C520 160 476 164 440 190L420 226L394 224Z', sh)}
        ${h.fade ? `<linearGradient id="${id}g" x1="0" y1="140" x2="0" y2="236" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${l.hairColor}"/><stop offset="1" stop-color="${l.hairColor}" stop-opacity="0"/></linearGradient>` + fill('M384 110H470L438 166L434 200L424 240H384Z', `url(#${id}g)`) : ''}
        ${fill('M546 268C554 274 562 270 566 264C566 280 552 284 538 280Z', sh)}${fill('M516 334C530 338 546 336 556 330L550 342H520Z', sh)}
        ${l.beard ? BEARD(mixHex(l.hairColor, sk, .12)) : ''}${l.stubble ? fill('M414 262C440 296 480 300 494 288C520 280 560 280 586 278L560 350H480L414 300Z', l.hairColor, 'opacity=".2"') : ''}
      </g>` + line(HEAD, 7) +
      eye(470, 222, 1, l) + eye(570, 220, -.76, l) +
      fill('M426 192C446 172 480 172 516 194L511 210C482 194 452 190 426 192Z', INK, `transform="rotate(${l.brow || 0} 470 194)"`) + fill('M548 208L549 193C566 176 586 168 604 178C588 183 568 190 548 208Z', INK, `transform="rotate(${-(l.brow || 0)} 576 190)"`) +
      (l.scar ? line('M452 168L462 198', 6, sk) : '') +
      line('M546 218C550 236 559 252 565 263C566 274 552 278 541 274', 4.5) + line('M527 273C530 266 537 266 540 272', 4) + MOUTH[l.mouth]() +
      line('M440 262L452 272M434 272L444 280', 2.6, sh) + (l.stud ? `<circle cx="384" cy="270" r="8" fill="#f3f6ff" stroke="${INK}" stroke-width="4"/>` : '') + h.front + '</g></g>';
  }

  /* ---------- body ---------- */
  const TORSO = 'M392 424C360 444 322 452 280 474C262 520 278 600 294 660C310 740 318 830 304 944C420 970 594 970 712 942C698 830 706 740 720 660C736 600 750 520 734 470C692 450 650 440 616 422C580 500 430 500 392 424Z';
  function torso(k, num) {
    const f = darker(k.main, .3);
    return cel('M306 916L710 914C726 1010 748 1110 760 1216C690 1236 610 1236 548 1222L512 1070L470 1224C400 1238 320 1236 246 1214C262 1110 288 1010 306 916Z', k.shorts, { dx: 20, inside: fill('M512 1070C500 1020 470 990 430 976C470 976 506 996 520 1030Z', darker(k.shorts)) + fill('M640 960C672 1040 690 1130 694 1240L724 1240C716 1130 690 1030 660 950Z', darker(k.shorts, .25)) + line('M288 1100C274 1140 266 1180 262 1230', 9, k.trim === '#0a8a3f' ? '#fbfaf2' : k.main) }) +
      cel(TORSO, k.main, { dx: 26, dy: -10, inside:
        fill('M300 520C350 560 372 600 380 660C356 610 330 580 296 566Z', f) + fill('M722 540C672 572 652 604 642 660C668 622 694 602 726 594Z', f) +
        fill('M330 940C380 880 440 850 470 846C424 876 392 906 380 960Z', f) + fill('M700 860C660 870 610 894 588 930C626 908 666 900 704 902Z', f) + fill('M470 500C462 530 450 556 430 578C444 552 450 528 452 500Z', f) + fill('M700 700C660 720 624 752 604 792C640 764 676 746 708 738Z', f) + fill('M316 690C346 712 372 744 384 776C356 752 332 738 312 730Z', f) + fill('M556 494C570 526 590 546 612 560C586 552 564 530 546 498Z', f) +
        `<path d="M306 936C420 962 590 962 706 934V990H300Z" fill="${k.trim}"/>` + line('M308 934C420 960 590 960 704 932', 4) }) +
      `<text x="507" y="${num.y}" text-anchor="middle" font-family="Saira,sans-serif" font-weight="800" font-size="${num.size}" fill="${k.ink}" stroke="${INK}" stroke-width="7" paint-order="stroke" stroke-linejoin="round" style="font-stretch:88%">${num.n}</text>`;
  }
  function neck(l, k) {
    const back = fill('M412 410C440 380 570 380 594 408L566 470H440Z', darker(k.trim, .5));
    const sk = l.skin, sh = darker(sk, .3);
    return back + cel('M436 300L432 408C440 484 556 484 566 402L556 330Z', sk, { w: 6, inside: fill('M420 290L500 360L580 350L568 398C530 412 480 408 452 462L420 440Z', sh) + fill('M430 318C460 356 494 382 530 388C548 386 560 380 572 368V330H430Z', INK, 'opacity=".82"') + line('M544 408C538 428 526 446 512 458', 4, sh) }) + line('M474 462C484 456 496 458 502 464M516 464C524 458 534 456 542 459', 3.4) +
      cel('M414 404C430 500 572 502 592 402L618 418C592 528 414 528 390 422Z', k.trim, { w: 6, dx: 10 });
  }
  const flip = g => `<g transform="translate(1014 0) scale(-1 1)">${g}</g>`;
  function cloth(k, shape, edge, cuff, seam, dx, plain) {
    const id = 's' + (++uid);
    return `<clipPath id="${id}"><path d="${shape}"/></clipPath><g clip-path="url(#${id})">${fill(shape, darker(k.main, .3))}<path d="${shape}" fill="${k.main}" transform="translate(${dx} -8)"/>${plain ? '' : fill(cuff, k.trim)}</g>${plain ? '' : line(cuff, 4)}${line(edge, 7)}${line(seam, 3.5, darker(k.main, .55))}`;
  }
  const SL = 'M322 458C264 470 222 506 198 562C182 602 170 640 162 676C200 706 246 714 288 700C290 664 300 628 312 588';
  const sleeveL = (k, plain) => cloth(k, SL + 'Z', plain ? SL.split('C182')[0] : SL, 'M162 676C200 706 246 714 288 700L291 676C250 690 206 682 169 652Z', 'M318 462C332 500 330 548 312 588M214 590C236 584 256 588 270 600M296 560C280 548 266 544 250 546', 26, plain);
  const sleeveR = (k, plain) => flip(cloth(k, SL + 'Z', plain ? SL.split('C182')[0] : SL, 'M162 676C200 706 246 714 288 700L291 676C250 690 206 682 169 652Z', 'M318 462C332 500 330 548 312 588M214 590C236 584 256 588 270 600M296 560C280 548 266 544 250 546', -16, plain));
  const UP = 'M362 442C318 426 272 412 228 396C200 428 190 480 200 526C240 546 280 580 306 626';
  const sleeveUp = k => cloth(k, UP + 'Z', UP, 'M228 396C200 428 190 480 200 526L224 540C214 492 222 446 252 404Z', 'M362 442C346 500 330 566 306 626M262 470C284 480 300 498 308 520', 14);
  const fingers = (list, c, w = 5) => list.map(p => cel(tube(p), c, { w, dx: 4, dy: -4 })).join('');
  /* a wristband: half-width a across the arm, turned to follow it */
  const wrist = (x, y, a, turn, c) => `<g transform="translate(${x} ${y}) rotate(${turn})">${cel(`M${-a} -17C${-a / 2} -10 ${a / 2} -10 ${a} -17V17C${a / 2} 25 ${-a / 2} 25 ${-a} 17Z`, c, { w: 6, dx: 9, dy: 0 })}</g>`;
  const muscle = (d, c) => line(d, 4, darker(c, .5));

  const POSE = {
    crossed(l, k) {
      const s = l.skin;
      return { num: { y: 634, size: 128 }, over:
        joined([tube([[790, 660, 50], [804, 720, 48], [794, 774, 45]]), tube([[794, 774, 45], [720, 798, 46], [600, 802, 42], [470, 792, 34]])], s) + sleeveR(k) +
        joined([tube([[228, 660, 50], [214, 716, 49], [222, 768, 46]]), tube([[222, 768, 46], [300, 774, 48], [420, 756, 46], [560, 724, 37], [694, 690, 30], [730, 678, 40], [752, 674, 38]])], s, { dy: -10 }) + sleeveL(k) + muscle('M250 742C262 756 282 762 304 760M560 716C590 708 620 700 648 690', s) +
        (l.band ? wrist(664, 698, 35, 73, k.trim) : '') +
        fingers([[[748, 706, 14], [792, 712, 14], [822, 706, 12]], [[752, 688, 15], [800, 690, 15], [834, 682, 13]], [[752, 666, 15], [800, 664, 15], [834, 658, 13]], [[744, 646, 14], [788, 640, 14], [818, 636, 12]]], s) + cel(tube([[716, 662, 17], [736, 634, 15], [756, 616, 12]]), s, { w: 5 }) };
    },
    tuck(l, k) {
      const s = l.skin;
      return { num: { y: 722, size: 216 }, over:
        joined([tube([[796, 660, 50], [842, 744, 46], [838, 800, 45], [776, 872, 36], [722, 910, 29], [698, 926, 34], [676, 946, 28]])], s) + sleeveR(k) + muscle('M822 760C826 784 816 806 800 822', s) +
        fingers([[[690, 906, 14], [656, 908, 14], [630, 920, 12]], [[690, 930, 14], [656, 934, 14], [632, 946, 12]], [[692, 954, 13], [664, 962, 13], [644, 974, 11]]], s) +
        ball(270, 850, 122) + joined([tube([[222, 660, 50], [160, 738, 47], [134, 800, 46], [142, 890, 40], [192, 950, 31], [234, 968, 36], [258, 970, 32]])], s) + sleeveL(k) + muscle('M164 790C160 830 170 866 186 890', s) +
        (l.band ? wrist(163, 918, 40, -42, k.trim) : '') +
        fingers([[[250, 990, 14], [300, 992, 14], [336, 976, 12]], [[254, 972, 15], [310, 966, 15], [348, 944, 13]], [[250, 952, 15], [304, 940, 15], [340, 914, 13]], [[236, 938, 14], [282, 918, 14], [312, 892, 12]]], s) };
    },
    one(l, k) { /* one finger to the sky, ball under the other arm */
      const s = l.skin;
      return { num: { y: 722, size: 216 }, over:
        ball(752, 850, 122) + joined([tube([[796, 660, 50], [862, 738, 47], [888, 800, 46], [880, 890, 40], [830, 950, 31], [788, 968, 36], [764, 970, 32]])], s) + sleeveR(k) + muscle('M846 790C852 830 842 866 828 890', s) +
        fingers([[[772, 990, 14], [722, 992, 14], [686, 976, 12]], [[768, 972, 15], [712, 966, 15], [674, 944, 13]], [[772, 952, 15], [718, 940, 15], [682, 914, 13]], [[786, 938, 14], [740, 918, 14], [710, 892, 12]]], s) +
        joined([tube([[236, 466, 50], [170, 446, 50], [130, 404, 46]]), tube([[130, 404, 47], [124, 320, 43], [152, 226, 30], [174, 164, 42], [178, 140, 38]])], s, { dx: 14 }) + sleeveUp(k) + muscle('M142 400C134 370 140 336 150 310', s) +
        fingers([[[152, 150, 16], [152, 88, 15], [157, 34, 12]]], s, 6) + (l.band ? wrist(145, 244, 36, 17, k.trim) : '') +
        fingers([[[172, 116, 16], [180, 142, 16], [176, 164, 13]], [[198, 120, 16], [206, 146, 16], [200, 168, 13]], [[218, 134, 14], [224, 156, 14], [218, 174, 12]]], s) + cel(tube([[140, 188, 15], [160, 184, 15], [192, 184, 13]]), s, { w: 5 }) };
    },
    gloves(l, k) { /* goalkeeper with the ball safe in both hands */
      const g = '#f4f5ee', arm = p => cel(tube(p), k.main, { dx: 14 });
      const glove = m => `<g ${m ? 'transform="translate(1016 0) scale(-1 1)"' : ''}>` + cel(tube([[340, 872, 40], [364, 860, 41]]), k.trim, { w: 6 }) + cel(tube([[372, 856, 44], [406, 838, 54], [424, 826, 50]]), g) + fingers([[[416, 872, 21], [462, 884, 21], [496, 882, 18]], [[424, 842, 22], [474, 848, 22], [506, 844, 19]], [[422, 808, 22], [470, 806, 22], [500, 802, 19]], [[406, 780, 21], [446, 766, 21], [474, 760, 17]]], g, 6) + cel(tube([[394, 800, 20], [396, 758, 20], [410, 728, 17]]), g, { w: 6 }) + line('M396 846l22 -8M398 826l20 -8', 6, k.main) + '</g>';
      return { num: { y: 646, size: 140 }, over:
        arm([[796, 640, 58], [842, 742, 51], [826, 812, 50], [748, 858, 43], [672, 868, 35]]) + sleeveR(k, 1) + arm([[222, 640, 58], [174, 742, 51], [190, 812, 50], [268, 858, 43], [344, 868, 35]]) + sleeveL(k, 1) +
        line('M196 770C214 790 238 800 262 804M820 770C802 790 778 800 754 804', 4) + ball(508, 838, 124) + glove(false) + glove(true) };
    }
  };

  return {
    draw(o) {
      const l = o.look, k = o.kit, p = POSE[l.pose](l, k), thigh = x => cel(tube([[x, 1190, 84], [x + (x < 500 ? -8 : 8), 1300, 78], [x, 1420, 66]]), l.skin, { dx: 24 });
      return `<svg viewBox="0 -96 1000 1376" role="img" aria-label="Player number ${o.number}, ${o.title}">${thigh(362)}${thigh(648)}<g class="breathe">${torso(k, { ...p.num, n: o.number })}${neck(l, k)}${head(l, k)}${p.over}</g></svg>`;
    }
  };
})();
