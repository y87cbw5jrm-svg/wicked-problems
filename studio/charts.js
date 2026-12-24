// The SVG coordinate systems change on narrower screens. Text stays horizontal
// and quantitative marks are calculated directly from the underlying series.
function drawHistory({ a, c, data, notes, W, slim, state, add, height, describe, grad, part, staticView }) {
  const { measured, blue, coral, mint, grey, text, line, rim, ground } = ink
  const series = c.series,
    first = series[0],
    last = series.at(-1),
    idx = state.year ?? series.length - 1
  const values = series.map((x) => x[1]),
    min = Math.min(...values),
    max = Math.max(...values)
  const raw = (max - min) / 4,
    scale = 10 ** Math.floor(Math.log10(raw))
  const step = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find((n) => n * scale >= raw) * scale
  const low = Math.max(0, Math.floor(min / step) * step),
    high = Math.ceil(max / step) * step
  const n = Math.round((high - low) / step),
    x0 = slim ? 40 : 54,
    x1 = W - (slim ? 14 : 22),
    y0 = slim ? 92 : 71,
    y1 = slim ? 266 : 263
  const pos = series.map(([year, v]) => [
    round(x0 + ((year - first[0]) / (last[0] - first[0])) * (x1 - x0)),
    round(y1 - ((y1 - y0) * (v - low)) / (high - low)),
  ])
  const d = 'M' + pos.join('L'),
    yearValue = series[idx]
  height(slim ? 420 : 404)
  const svgValue = fmt(yearValue[1], c),
    valY = slim ? 60 : 39
  add(ftext(6, 23, c.metric, slim ? 17 : 18, text, 600, 'start', slim ? W - 12 : W - 263))
  add(ftext(6, slim ? 59 : 47, 'World  ·  ' + first[0] + '–' + last[0], slim ? 16 : 15, grey, 500, 'start'))
  add(
    ftext(
      W - 10 - (slim ? 124 : 141),
      valY,
      yearValue[0],
      slim ? 17 : 19,
      grey,
      500,
      'end',
      70,
      'class="scanYear"',
    ),
  )
  add(ftext(W - 8, valY, svgValue, slim ? 22 : 24, text, 600, 'end', slim ? 120 : 134, 'class="scanValue"'))
  for (let i = 0; i <= n; i++) {
    const y = round(y1 - ((y1 - y0) * i) / n)
    add(pathD(`M${x0} ${y}H${x1}`, i ? line : rim))
    add(ftext(x0 - 10, y + 5, numberLabel(low + i * step), slim ? 14 : 15, grey, 500, 'end', x0 - 11))
  }
  const stops = slim ? 3 : 5
  for (let i = 0; i < stops; i++) {
    const j = Math.round(((series.length - 1) * i) / (stops - 1))
    add(
      ftext(
        pos[j][0],
        y1 + 24,
        series[j][0],
        15,
        grey,
        500,
        i === stops - 1 ? 'end' : i === 0 ? 'start' : 'middle',
      ),
    )
  }
  add(`<path d="${d} L${x1} ${y1} H${x0}Z" fill="${grad(measured, measured, true, 0.24, 0)}"/>`)
  add(pathD(d, measured, 3, 1, 'stroke-linejoin="round"'))
  const [xx, yy] = pos[idx]
  add(
    `<g class="scanPin" transform="translate(${xx} 0)">${pathD(`M0 ${y0 - 8}V${y1}`, 'var(--edge)', 1.25)}<g class="scanDot" transform="translate(0 ${yy})">${dot(0, 0, 8, measured, `stroke="${ground}" stroke-width="3"`)}</g></g>`,
  )
  if (!staticView)
    add(
      fRect(
        x0 - 9,
        y0 - 16,
        x1 - x0 + 18,
        y1 - y0 + 36,
        'transparent',
        2,
        `class="histScrub" tabindex="0" role="slider" aria-label="Inspect the world indicator by year" aria-valuenow="${yearValue[0]}" aria-valuetext="${esc(yearValue[0] + ' · ' + svgValue)}" aria-valuemin="${first[0]}" aria-valuemax="${last[0]}"`,
      ),
    )
  const rowY = slim ? 341 : 335
  const colors = [blue, coral, mint]
  add(pathD(`M4 ${rowY - 28}H${W - 4}`, line))
  for (const [j, label] of ['Endured', 'Survived', 'Purpose'].entries()) {
    const x = ((j + 0.5) * W) / 3,
      col = colors[j]
    if (j) add(pathD(`M${round(x - W / 6)} ${rowY - 6}v48`, line))
    add(
      part(
        label + ' · ' + data[j + 1],
        notes[j],
        j,
        col,
        fRect(
          x - W / 6 + 4,
          rowY - 20,
          W / 3 - 8,
          slim ? 92 : 84,
          'transparent',
          12,
          'class="rim"',
        ) +
          tag(x, rowY + 3, label, col) +
          multi(x, rowY + (slim ? 42 : 39), data[j + 1], W / 3 - 16, slim ? 16 : 17, text, 500),
      ),
    )
  }
  describe({
    type: 'history',
    note:
      'World estimates · ' +
      first[0] +
      '–' +
      last[0] +
      ' · ' +
      (a.caseId === 3 ? 'World Bank' : 'Our World in Data'),
    metric: { pos, x0, x1 },
    description:
      c.metric +
      ' moved from ' +
      fmt(first[1], c) +
      ' in ' +
      first[0] +
      ' to ' +
      fmt(last[1], c) +
      ' in ' +
      last[0] +
      '. ' +
      limits[a.caseId],
    readout: `<div class="guideLine">${icon('scan-line')}<span>Inspect a year or select a finding below the chart.</span></div>`,
  })
}
function attachHistory(a, box, model) {
  const c = cases[a.caseId],
    s = c.series,
    bar = $('.histScrub', box),
    svg = $('.lensPlot', box)
  if (!bar) return
  const { pos, x0, x1 } = model.metrics
  const last = s.length - 1
  function move(idx) {
    const j = Math.max(0, Math.min(last, idx))
    lensState.year = j
    const p = pos[j],
      v = fmt(s[j][1], c),
      year = s[j][0]
    $('.scanYear', box).textContent = year
    $('.scanValue', box).textContent = v
    $('.scanPin', box).setAttribute('transform', `translate(${p[0]} 0)`)
    $('.scanDot', box).setAttribute('transform', `translate(0 ${p[1]})`)
    bar.setAttribute('aria-valuenow', year)
    bar.setAttribute('aria-valuetext', year + ' · ' + v)
    $('.plotReading', box).innerHTML =
      `<div class="guideLine">${icon('chart-line')}<span>${year} · <strong>${esc(v)}</strong>${j === 0 ? ' · First observation' : ' · ' + (s[j][1] < s[0][1] ? 'Down ' : 'Up ') + Math.abs((s[j][1] / s[0][1] - 1) * 100).toFixed(1) + '% since ' + s[0][0]}</span></div>`
    lensState.selected = -1
    highlightMark(box)
  }
  bar.onpointermove = bar.onpointerdown = (e) => {
    const b = svg.getBoundingClientRect()
    move(Math.round(((((e.clientX - b.left) / b.width) * model.W - x0) / (x1 - x0)) * last))
  }
  bar.onkeydown = (e) => {
    const options = {
      ArrowRight: 1,
      ArrowUp: 1,
      ArrowLeft: -1,
      ArrowDown: -1,
      PageUp: 5,
      PageDown: -5,
      Home: -last,
      End: last,
    }
    if (!Object.hasOwn(options, e.key)) return
    e.preventDefault()
    move((lensState.year ?? last) + options[e.key])
  }
}
// A ribbon's width in a conceptual diagram separates the paths visually.
// Counted units and measured quantities have their own explicit keys.
function curveRibbon(x1, y1, x2, y2, width, color, opacity = 0.67, endWidth = width, bend = 0.54) {
  const a = round(x1 + (x2 - x1) * bend),
    b = round(x2 - (x2 - x1) * bend),
    u = width / 2,
    v = endWidth / 2
  return `<path d="M${x1} ${y1 - u}C${a} ${y1 - u} ${b} ${y2 - v} ${x2} ${y2 - v}V${y2 + v}C${b} ${y2 + v} ${a} ${y1 + u} ${x1} ${y1 + u}Z" fill="${color}" opacity="${opacity}"/>`
}
function flowArrow(ax, ay, bx, by, bow, color, width = 14, alpha = 0.72, endR = 0, startR = 0) {
  const dx = bx - ax,
    dy = by - ay,
    d = Math.hypot(dx, dy),
    ux = dx / d,
    uy = dy / d
  const rx = ax + startR * ux,
    ry = ay + startR * uy,
    tx = bx - endR * ux,
    ty = by - endR * uy
  const ctrlX = (rx + tx) / 2 - bow * uy,
    ctrlY = (ry + ty) / 2 + bow * ux
  const angle = Math.atan2(ty - ctrlY, tx - ctrlX),
    hx = tx - Math.cos(angle) * width * 1.12,
    hy = ty - Math.sin(angle) * width * 1.12
  const r = width * 0.96
  return `<g opacity="${alpha}">${pathD(`M${rx},${ry} Q${ctrlX},${ctrlY} ${hx},${hy}`, color, width, 1, 'style="stroke-linecap:butt"')}<path transform="translate(${tx} ${ty}) rotate(${(angle * 180) / Math.PI})" d="M1 0L${-width * 1.22} ${-r}V${r}Z" fill="${color}"/></g>`
}
function drawSelection({ data, notes, W, slim, add, height, describe, grad, part, wire, orb }) {
  const { lilac, solid, mint, coral, grey, rim } = ink
  const [, p, s, b, c] = data,
    H = slim ? 484 : 395
  height(H)
  const centers = slim
    ? [
        [91, 88, 65],
        [280, 175, 84],
        [100, 383, 71],
        [319, 383, 71],
      ]
    : [
        [99, 192, 70],
        [332, 192, 99],
        [603, 108, 70],
        [603, 282, 70],
      ]
  const join = (i, j, curve, color) => {
    const [x, y, r] = centers[i],
      [xx, yy, rr] = centers[j]
    return wire([i, j], flowArrow(x, y, xx, yy, curve, color, slim ? 13 : 17, 0.8, rr + 8, r - 12))
  }
  add(
    join(0, 1, slim ? -33 : -27, lilac) +
      join(1, 2, slim ? 15 : -45, mint) +
      join(1, 3, slim ? -12 : 45, coral),
  )
  if (!slim) {
    add(
      pathD('M196 82V285', rim, 1, 1, 'stroke-dasharray="3 7"') +
        pathD('M471 53V314', rim, 1, 1, 'stroke-dasharray="3 7"'),
    )
  }
  const items = [
    [p, 'Pressure', lilac, 'funnel', 1],
    [s, 'Survivor', solid, 'dna', 0],
    [b, 'Benefit', mint, 'shield-check', 2],
    [c, 'Cost', coral, 'scale', 1],
  ]
  for (const [i, [word, desc, col, sym, which]] of items.entries()) {
    const [x, y, r] = centers[i]
    const sub = slim ? y + r + 27 : i === 2 ? y - r - 12 : y + r + 28
    add(
      part(
        desc + ' · ' + word,
        notes[which],
        which,
        col,
        orb(x, y, r, word, col, sym, i === 1 ? (slim ? 19 : 22) : slim ? 15.7 : 16.5) +
          ftext(x, sub, desc, 15.5, grey, 500, 'middle', 2 * r + 14),
      ),
    )
  }
  describe({
    note: 'Possible effects · Bubble size distinguishes roles.',
    description:
      p + ' can favor ' + s.toLowerCase() + '. Compare ' + b.toLowerCase() + ' with ' + c.toLowerCase() + '.',
  })
}

function drawSources({ data, notes, W, slim, add, height, describe, part, wire, orb, grad }) {
  const { coral, solid, turquoise, orange, lilac, mint, text, line, ground } = ink
  // One source repeats itself in one color. Checks that stand on their own each have theirs.
  const own = [turquoise, orange, lilac]
  const [, claim, shared, ...checks] = data
  const h = slim ? 485 : 425,
    center = slim ? 111 : 110,
    cy = slim ? 366 : 328,
    gap = slim ? 64 : 53
  height(h)
  const origin = slim ? 70 : 98,
    mid = slim ? 209 : 369,
    right = slim ? 349 : 614
  const r = slim ? 58 : 70,
    f = slim ? 15.7 : 17
  add(ftext(6, 17, 'One shared source', 15.5, text, 600, 'start', 240))
  add(ftext(6, cy - gap - 45, 'Independent checks', 15.5, text, 600, 'start', 240))
  add(pathD(`M6 ${cy - gap - 76}H${W - 6}`, line))
  for (let i = 0; i < 3; i++) {
    const off = i - 1,
      y = center + gap * 0.9 * off
    const x0 = origin + 24,
      ey = center + off * 22
    add(
      wire(
        [0, 1],
        curveRibbon(x0, ey, mid, y, slim ? 10 : 14, coral, 0.7) +
          curveRibbon(mid, y, right, ey, slim ? 10 : 14, coral, 0.4),
      ),
    )
    add(
      fRect(mid - 11, y - 13, 22, 26, ground, 6, `stroke="${toned(coral, 'l')}" stroke-width="1.3"`) +
        fIcon(mid, y, 'align-left', 16, coral),
    )
    const color = own[i],
      ys = cy + gap * off
    const bx = slim ? 162 : 211
    add(wire([i + 2, 5], curveRibbon(bx, ys, right, cy + off * 19, slim ? 13 : 19, color, 0.71)))
  }
  add(
    part(
      'Shared source · ' + shared,
      notes[1],
      1,
      coral,
      orb(origin, center, r, shared, coral, 'copy', f),
    ),
  )
  add(
    part(
      'Repeated claim · ' + claim,
      notes[0],
      0,
      solid,
      orb(right, center, r, claim, solid, 'users', f),
    ),
  )
  for (let i = 0; i < 3; i++) {
    const y = cy + (i - 1) * gap,
      color = own[i],
      bx = slim ? 162 : 211
    add(
      part(
        checks[i],
        notes[2],
        2,
        color,
        fRect(4, y - gap / 2 + 5, bx - 9, gap - 10, 'transparent', 12, 'class="rim"') +
          multi(bx - 19, y, checks[i], bx - 27, slim ? 16 : 17, text, 500, 'end') +
          dot(bx, y, slim ? 9 : 11, color, `stroke="${ground}" stroke-width="3"`),
      ),
    )
  }
  add(
    part(
      'What to test · ' + checks[3],
      notes[2],
      2,
      mint,
      orb(right, cy, r, checks[3], mint, 'scan-search', f),
    ),
  )
  describe({
    note: 'Illustration · Repeated reports can share one source.',
    description:
      'A single source could explain repeated claims. Triangulate with ' +
      checks.slice(0, 3).join(', ') +
      '.',
  })
}
// One person who refuses is enough to bind a group, so what counts is the chance
// that a group includes at least one. This assumes the few are spread at random.
// Kept together, they only fill groups of their own.
const groupSizes = [1, 4, 16, 64]
const shareStart = 3
const shareFor = (a) => a.share ?? shareStart
const reachOf = (share, size) => 1 - (1 - share / 100) ** size
const reachLabel = (value) => (value > 0.995 ? 'Over 99%' : Math.round(value * 100) + '%')
function drawMinority({ a, c, data, notes, W, slim, alt, add, height, describe, grad, part, wire }) {
  const { orange, blue, mint, text, grey, line, rim, ground } = ink
  const [, few, rest, event, unit, way, whatIf] = data,
    [one, many] = unit.split('~'),
    share = shareFor(a)
  const size = slim ? 16 : 17,
    own = (j, fallback) => (!c && notes[j].trim() ? plain(notes[j], 34) : fallback),
    roles = [
      ['Won’t bend', own(0, few), orange],
      ['Hardly mind', own(1, rest), blue],
      ['Way out', own(2, way), mint],
    ].map((role) => [...role, wrapWords(role[1], W / 3 - 16, size, 500)]),
    longer = Math.max(0, ...roles.map((role) => role[3].length - 2)) * size * 1.24
  const title = slim ? wrapWords(event, W - 14, 17, 600) : [event],
    rowY = (slim ? 357 : 341) + (title.length - 1) * 21,
    H = Math.ceil(rowY + (slim ? 79 : 76) + longer),
    y0 = (slim ? 74 : 72) + (title.length - 1) * 21,
    y1 = y0 + (slim ? 136 : 138),
    x0 = slim ? 44 : 54,
    first = slim ? 78 : 122,
    last = W - (slim ? 54 : 78)
  height(H)
  title.forEach((row, j) => add(ftext(6, 23 + j * 21, row, slim ? 17 : 18, text, 600, 'start', W - 12)))
  const level = (value) => round(y1 - value * (y1 - y0)),
    spot = (step) => round(first + ((last - first) * step) / (groupSizes.length - 1))
  for (const [j, mark] of ['0%', '50%', '100%'].entries()) {
    add(pathD(`M${x0} ${level(j / 2)}H${W - 4}`, j ? line : rim))
    add(ftext(x0 - 9, level(j / 2) + 5, mark, slim ? 13.5 : 14.5, grey, 500, 'end', x0 - 10))
  }
  // Each stop on the axis is four times the last, so the curve is exact between them.
  const curve = Array.from({ length: 37 }, (_, j) => j / 12).map((step) => [
    spot(step),
    level(reachOf(share, 4 ** step)),
  ])
  const spread = 'M' + curve.join('L'),
    together = `M${first} ${level(share / 100)}H${last}`
  add(
    wire(
      [0, 2],
      alt
        ? pathD(spread, orange, 1.6, 0.7, 'stroke-dasharray="3 7"') + pathD(together, orange, 3.4)
        : `<path d="${spread}V${y1}H${first}Z" fill="${grad(orange, orange, true, 0.42, 0.04)}"/>` +
            pathD(spread, orange, 3.4, 1, 'stroke-linejoin="round"'),
    ),
  )
  const pitch = slim ? 7 : 7.4,
    mid = y1 + (slim ? 41 : 43)
  for (const [j, group] of groupSizes.entries()) {
    const x = spot(j),
      value = alt ? share / 100 : reachOf(share, group),
      side = Math.sqrt(group),
      at = Math.floor((side - 1) / 2) * side + Math.floor(side / 2)
    let crowd = '',
      firm = ''
    for (let k = 0; k < group; k++) {
      const px = round(x + ((k % side) - (side - 1) / 2) * pitch),
        py = round(mid + (Math.floor(k / side) - (side - 1) / 2) * pitch)
      if (alt) firm += dot(px, py, 2.8, toned(orange, 'l'))
      else if (k === at) firm += dot(px, py, 7.5, orange, 'opacity=".45"') + dot(px, py, 3.7, toned(orange, 'l'))
      else crowd += dot(px, py, 2.7, blue)
    }
    if (crowd) add(wire([1], crowd))
    add(wire([0], firm))
    const inner = j > 0 && j < groupSizes.length - 1
    add(
      dot(x, level(value), 7, toned(orange, 'l'), `stroke="${ground}" stroke-width="2.5"`) +
        (alt && inner
          ? ''
          : ftext(
              x - (j && !alt ? 5 : 0),
              level(value) - 14,
              reachLabel(value),
              slim ? 17 : 19,
              text,
              600,
              j && !alt ? 'end' : 'middle',
            )) +
        ftext(
          x,
          mid + pitch * 4 + 21,
          group + ' ' + (group === 1 ? one : many),
          slim ? 14 : 15,
          grey,
          500,
          'middle',
          (last - first) / 3 - 6,
        ),
    )
  }
  add(pathD(`M4 ${rowY - 28}H${W - 4}`, line))
  for (const [j, [label, words, shade, rows]] of roles.entries()) {
    const x = ((j + 0.5) * W) / 3
    if (j) add(pathD(`M${round(x - W / 6)} ${rowY - 6}v${round(48 + longer)}`, line))
    add(
      part(
        label + ' · ' + words,
        notes[j],
        j,
        shade,
        fRect(
          x - W / 6 + 4,
          rowY - 20,
          W / 3 - 8,
          H - rowY + 13,
          'transparent',
          12,
          'class="rim"',
        ) +
          tag(x, rowY + 3, label, shade) +
          multi(x, rowY + 33 + ((rows.length - 1) / 2) * size * 1.24, rows, W / 3 - 16, size, text, 500),
      ),
    )
  }
  describe({
    type: 'share',
    readout: alt
      ? `<div class="guideLine">${icon('circle-help')}<span>${esc(whatIf)}</span></div>`
      : `<div class="guideLine">${icon('anchor')}<span><b>One is enough.</b> The rest follow as long as going along costs them little.</span></div>`,
    note: shareNote(a, alt),
    description: shareText(a, alt),
  })
}
const shareNote = (a, together) =>
  `Illustration · ${shareFor(a)} in 100 won’t bend, ${together ? 'living side by side' : 'spread at random'}.`
function shareText(a, together) {
  const share = shareFor(a),
    [, , , event, unit] = cases[a.caseId]?.figures[lensAt.minority] || ownFigures.minority,
    many = unit.split('~')[1]
  return (
    shareNote(a, together) +
    ' ' +
    event +
    '. ' +
    groupSizes
      .slice(1)
      .map((n) => `${reachLabel(together ? share / 100 : reachOf(share, n))} with ${n} ${many}`)
      .join(', ') +
    '.'
  )
}
// The smallest group in which one of the few is more likely present than absent.
function evenChance(a) {
  const [, , , , unit] = cases[a.caseId]?.figures[lensAt.minority] || ownFigures.minority
  const size = Math.ceil(Math.log(0.5) / Math.log(1 - shareFor(a) / 100))
  return `Spread out, the chance of at least one is better than even from ${size} ${unit.split('~')[1]} up.`
}
function shareSlider(a) {
  const share = shareFor(a),
    few = (cases[a.caseId]?.figures[lensAt.minority] || ownFigures.minority)[1]
  return `<div class="costControls shareControls"><div class="row"><strong>Example share</strong><button class="link push" onclick="resetShare()">${icon('rotate-ccw')}Reset</button></div><div class="costInputs"><label class="moneySlide"><span>${esc(few)}<b data-preview="share">${share} in 100</b></span><input type="range" min="1" max="25" step="1" aria-label="Example share · ${esc(few)}, out of 100" value="${share}" style="--p:${round(((share - 1) / 24) * 100)}" oninput="shiftShare(this)"></label></div><p class="sensitivity">${esc(evenChance(a))}</p></div>`
}
function resetShare() {
  delete current.share
  saveWork()
  lensState.selected = -1
  const box = liveFigure()
  drawFigure(box, { prefix: box.id === 'currentFigure' ? 'live' : 'wide' })
}
const fillTrack = (input) =>
  input.style.setProperty('--p', round((100 * (input.value - input.min)) / (input.max - input.min)))
function shiftShare(input) {
  fillTrack(input)
  const box = liveFigure()
  current.share = Number(input.value)
  saveWork()
  $('[data-preview="share"]', box).textContent = input.value + ' in 100'
  $('.sensitivity', box).textContent = evenChance(current)
  redrawPlot(box)
}
function drawDao({ data, notes, W, slim, alt, add, height, describe, grad, part, wire, orb }) {
  const { mint, lilac, solid, text, grey, ground, rim } = ink
  const [, natural, gain, forced, cost, test, whatIf] = data
  const H = slim ? 484 : 355,
    levels = slim ? [84, 240, 394] : [86, 271],
    x1 = slim ? 110 : 166,
    x2 = slim ? 280 : 441,
    x3 = slim ? 207 : 624
  height(H)
  const paths = [
    [natural, gain, 'Organic', mint, 'leaf', 0],
    [forced, cost, 'Sustained by pressure', lilac, 'scale', 1],
  ]
  const yTarget = slim ? 396 : 178,
    r = slim ? 66 : 76
  for (const [j, [start, end, role, c, sym, which]] of paths.entries()) {
    const y = levels[j],
      inactive = j === 1 && alt
    let shape = ''
    for (let p = 0; p < 6; p++) {
      const lift = p - 2.5,
        sep = slim ? 6.6 : 8
      shape += curveRibbon(
        x1,
        y + lift * sep,
        x2,
        y - 36 + lift * sep,
        sep - 1,
        c,
        0.32 + p * 0.09,
        sep - 1,
        0.51,
      )
    }
    const endX = j ? 338 : 396,
      arriveY = yTarget + (j ? -20 : 18),
      tipX = 284
    const final = slim
      ? pathD(
          `M${x2} ${y - 36} Q${endX} ${y - 36} ${endX} ${y + 41} V${arriveY - 60} Q${endX} ${arriveY} ${tipX + 8} ${arriveY}`,
          c,
          11,
          0.74,
        ) + `<path d="M${tipX - 3} ${arriveY}l16 -12v24Z" fill="${c}"/>`
      : curveRibbon(x2, y - 36, x3, yTarget + (j ? 17 : -17), slim ? 24 : 44, c, 0.7, 35)
    add(wire([j, 2], `<g opacity="${inactive ? 0.11 : 1}">${shape}${final}</g>`))
  }
  for (const [j, [start, end, role, c, sym, which]] of paths.entries()) {
    const y = levels[j],
      inactive = alt && j === 1
    const lead = slim ? 3 : 12
    const x0 = slim ? 113 : 156
    const titleY = slim ? y - 48 : y - 53
    const graphic =
      fRect(lead, y - 34, x0 - 4, 69, ground, 14, `stroke="${toned(c, 'l')}" stroke-width="1.5" class="rim"`) +
      tag(lead, titleY, inactive ? 'Pressure removed' : role, c, 14, 'start') +
      multi(lead + x0 / 2 - 2, y, start, x0 - 16, slim ? 15.5 : 17, text, 500) +
      fRect(x2 - 4, y - 64, 9, 56, c, 4) +
      multi(
        slim ? 242 : x2,
        y + 22,
        inactive ? 'Recheck need' : end,
        slim ? 131 : 168,
        slim ? 16 : 17,
        inactive ? grey : text,
        500,
      )
    add(
      part(
        role + ' · ' + start,
        inactive ? whatIf : notes[which],
        which,
        c,
        `<g opacity="${inactive ? 0.65 : 1}">${graphic}</g>`,
      ),
    )
  }
  add(
    part(
      'Trial · ' + test,
      notes[2],
      2,
      solid,
      orb(x3, yTarget, r, test, solid, 'waves', slim ? 16 : 17) +
        (!slim
          ? ftext(x3, yTarget + r + 28, 'Small test', 15.5, grey, 500, 'middle', 145)
          : ftext(9, yTarget + 5, 'Small test', 15.5, grey, 500, 'start', 113)),
    ),
  )
  describe({
    note: 'Counterfactual · Paths show how behavior might change.',
    readout: alt ? `<div class="guideLine">${icon('circle-help')}<span>${esc(whatIf)}</span></div>` : '',
    description: [natural, gain, forced, cost, test].join('. '),
  })
}
function drawPayments({ data, notes, W, slim, add, height, describe, part, wire, orb, grad }) {
  const { blue, solid, mint, lilac, coral, orange, text, line, ground } = ink
  const [, payer, vendor, service, cost, extra, resist] = data,
    H = slim ? 516 : 382
  height(H)
  const x = slim ? 79 : 92,
    y = slim ? 95 : 154,
    x2 = slim ? 308 : 311,
    y2 = slim ? 95 : 154,
    r1 = slim ? 62 : 68,
    r2 = slim ? 76 : 86
  const width = slim ? 13 : 20
  add(wire([0, 1], flowArrow(x, y, x2, y2, -4, blue, width, 0.9, r2 + 9, r1 - 1)))
  const cols = [mint, lilac, coral]
  const names = [service, cost, extra]
  for (let i = 0; i < 3; i++) {
    const color = cols[i],
      dx = slim ? 72 + i * 138 : 538,
      dy = slim ? 315 : 58 + 93 * i
    const path = slim
      ? curveRibbon(y2 + 42, x2 + (i - 1) * 22, dy - 41, dx, 17, color, 0.78, 18)
      : curveRibbon(x2 + 53, y2 + 28 * (i - 1), dx, dy, 20, color, 0.72)
    add(wire([0, 1, 2 + i], slim ? `<g transform="matrix(0 1 1 0 0 0)">${path}</g>` : path))
  }
  const base = H - 62
  add(
    wire(
      [1, 4, 5],
      pathD(
        `M${slim ? 348 : 537} ${slim ? 351 : 253} Q${slim ? 348 : 536} ${base} ${slim ? 260 : 435} ${base} H${x + 45} Q${x} ${base} ${x} ${base - 40} V${y + r1 + 13}`,
        orange,
        2,
        1,
        'stroke-dasharray="6 6"',
      ) + `<path d="M${x} ${y + r1 + 6}l-6 12h12Z" fill="${toned(orange, 'l')}"/>`,
    ),
  )
  add(
    part(
      'Payer · ' + payer,
      notes[0],
      0,
      blue,
      orb(x, y, r1, payer, blue, 'hand-coins', slim ? 15.5 : 16.5),
    ),
  )
  add(
    part(
      'Recipient · ' + vendor,
      notes[0],
      0,
      solid,
      orb(x2, y2, r2, vendor, solid, 'landmark', slim ? 16 : 18),
    ),
  )
  for (let i = 0; i < 3; i++) {
    const color = cols[i],
      dx = slim ? 72 + i * 138 : 538,
      dy = slim ? 315 : 58 + 93 * i
    const role = ['Service', 'Other cost', 'Check for'][i]
    const wrap = slim
      ? fRect(
          dx - 64,
          dy - 33,
          128,
          87,
          ground,
          14,
          `stroke="${line}" class="rim"`,
        ) +
        fRect(dx - 12, dy - 44, 24, 8, color, 3) +
        tag(dx, dy - 9, role, color, 13.5) +
        multi(dx, dy + 24, names[i], 115, 15.7, text, 500)
      : fRect(dx - 4, dy - 28, 8, 56, color, 4) +
        fRect(dx + 6, dy - 40, 174, 80, 'transparent', 12, 'class="rim"') +
        tag(dx + 17, dy - 16, role, color, 13.5, 'start') +
        multi(dx + 19, dy + 17, names[i], 156, 17, text, 500, 'start')
    add(part(role + ' · ' + names[i], notes[i === 2 ? 0 : 1], i === 2 ? 0 : 1, color, wrap))
  }
  const cx = slim ? 210 : 312
  add(
    part(
      'Possible resistance · ' + resist,
      notes[2],
      2,
      orange,
      fRect(cx - 110, base - 33, 220, 69, ground, 14, `stroke="${line}" class="rim"`) +
        tag(cx, base - 8, 'Possible resistance', orange, 13.5) +
        ftext(cx, base + 22, resist, 17, text, 500, 'middle', 205),
    ),
  )
  describe({
    note: 'Each branch names a cost to investigate. No amounts are assumed.',
    description:
      'Review costs and possible excess charges. The dotted path represents a possible response to reform.',
  })
}

function drawLocal({ a, data, notes, W, slim, add, height, describe, part, wire, orb }) {
  const { turquoise, orange, lilac, solid, mint, text, grey, line, rim } = ink
  const [, subject, ...views] = data,
    H = slim ? 501 : 375
  height(H)
  const center = slim ? [W / 2, 243, 75] : [W * 0.5, 185, 86]
  const pts = slim
    ? [
        [82, 75, 63],
        [337, 75, 63],
        [203, 426, 64],
      ]
    : [
        [112, 92, 67],
        [606, 84, 65],
        [564, 294, 66],
      ]
  const cols = [turquoise, orange, lilac]
  const [xx, yy, rr] = center
  const extra = slim ? 104 : 140
  add(
    dot(xx, yy, extra, 'none', `stroke="${rim}" stroke-dasharray="3 7"`) +
      dot(xx, yy, extra + 24, 'none', `stroke="${line}"`),
  )
  for (const [j, [x, y, r]] of pts.entries()) {
    add(
      wire([j, 3], flowArrow(x, y, xx, yy, j === 1 ? -20 : 24, cols[j], slim ? 10 : 15, 0.72, rr + 9, r - 6)),
    )
  }
  for (const [j, [x, y, r]] of pts.entries()) {
    const who = views[2 * j],
      observed = views[2 * j + 1],
      col = cols[j]
    const label = slim
      ? j === 2
        ? multi(349, 426, observed, 111, 16, col, 600)
        : multi(j ? 356 : 65, 181, observed, 108, 16, col, 600)
      : j === 2
        ? multi(400, y + 42, observed, 140, 16.5, col, 600)
        : multi(x, y + r + 29, observed, 198, 16.5, col, 600)
    add(
      part(
        who + ' · ' + observed,
        j === 0 ? notes[0] : notes[1],
        j === 0 ? 0 : 1,
        col,
        orb(x, y, r, who, col, 'users', slim ? 16 : 16.5) + label,
      ),
    )
  }
  add(
    part(
      'Before a change · ' + subject,
      notes[2],
      2,
      solid,
      orb(xx, yy, rr, subject, solid, 'fingerprint', slim ? 17 : 20),
    ),
  )
  if (!slim)
    add(
      ftext(35, 292, 'Local review', 15.5, grey, 500, 'start', 160) +
        fIcon(46, 318, a.verified ? 'circle-check' : 'circle-dashed', 22, a.verified ? mint : grey) +
        ftext(
          65,
          324,
          a.verified ? 'Checked locally' : 'Pending',
          16,
          a.verified ? mint : text,
          500,
          'start',
          165,
        ),
    )
  describe({
    note: 'Interview plan · Each color pairs people with a detail to check.',
    description:
      'Ask local practitioners about ' + subject.toLowerCase() + '. These are prompts for interviews.',
  })
}
function drawConstraint({ data, notes, W, alt, slim, add, height, describe, part, wire, grad }) {
  const { mint, blue, coral, orange, text, line, ground } = ink
  const [, start, first, next, reward, action] = data,
    H = slim ? 405 : 350
  height(H)
  const entries = [start, first, next],
    x0 = slim ? 40 : 48,
    x1 = slim ? 176 : 268,
    x2 = slim ? 335 : 552,
    stop = W - 14
  const tc = alt ? x2 : x1,
    cy = slim ? 173 : 159,
    top = slim ? 90 : 78
  const gate = (x, j) => {
    const open = alt ? j === 1 : j === 2,
      cut = open ? 50 : 14,
      col = open ? mint : coral
    const y = cy + cut
    const diag = fRect(x - 6, cy - 85, 12, 85 - cut, col, 5) + fRect(x - 6, y, 12, 85 - cut, col, 5)
    const txt = alt ? (j === 1 ? 'Eased' : 'Next queue') : j === 1 ? 'Constraint' : 'Downstream'
    return (
      fRect(x - 21, cy - 94, 42, 188, 'transparent', 12, 'class="rim"') +
      diag +
      tag(x, 18, txt, col, slim ? 13.5 : 14) +
      multi(x, slim ? 54 : 49, entries[j], slim ? 135 : 190, slim ? 16 : 17.5, text, 500)
    )
  }
  const narrow = alt ? [42, 9] : [9, 42]
  for (let j = 0; j < 21; j++) {
    const off = j / 10 - 1,
      s = cy + off * 73,
      aa = cy + off * narrow[0],
      bb = cy + off * narrow[1],
      end = cy + off * 57
    const mid = cy + off * 68
    const right = stop - x2,
      dx = round((x2 - x1) / 2)
    const d = `M12 ${s}C${x1 - 65} ${s} ${x1 - 62} ${aa} ${x1} ${aa}S${x1 + dx - 40} ${mid} ${x1 + dx} ${mid} S${x2 - 51} ${bb} ${x2} ${bb} S${stop - right * 0.39} ${end} ${stop} ${end}`
    add(wire([0, 1, 2], pathD(d, blue, slim ? 1.8 : 2.2, 0.4 + (j % 3) * 0.16)))
  }
  for (let j = 0; j < 5; j++) {
    const x = tc - 15 - j * (slim ? 11 : 15)
    for (let p = -j; p <= j; p += 2)
      add(dot(x, cy + p * (slim ? 6 : 8), slim ? 3.8 : 5, orange, `stroke="${ground}" stroke-width="1.2"`))
  }
  add(
    part(
      'Incoming · ' + start,
      notes[0],
      0,
      blue,
      fRect(1, 1, slim ? 101 : 115, 74, 'transparent', 12, 'class="rim"') +
        tag(x0 + 10, 18, 'Incoming', blue, slim ? 13.5 : 14) +
        multi(x0 + 10, slim ? 54 : 49, start, slim ? 100 : 109, slim ? 15 : 16, text, 500),
    ),
  )
  add(part('First constraint · ' + first, notes[0], 0, alt ? mint : coral, gate(x1, 1)))
  add(part('Possible next queue · ' + next, notes[2], 2, alt ? coral : mint, gate(x2, 2)))
  const y = H - (slim ? 104 : 76)
  add(pathD(`M4 ${y - 6}H${W - 4}`, line))
  for (const [j, m] of [reward, action].entries()) {
    const x = W * (0.25 + j * 0.5),
      lbl = j === 0 ? 'Incentive' : 'Change to test',
      co = j ? mint : orange
    add(
      part(
        (j ? 'Change · ' : 'Incentive · ') + m,
        notes[j ? 2 : 1],
        j ? 2 : 1,
        co,
        fRect((W * j) / 2 + 3, y, W / 2 - 6, H - y - 3, 'transparent', 12, 'class="rim"') +
          tag(x, y + 20, lbl, co) +
          multi(x, y + (slim ? 59 : 53), m, W / 2 - 20, slim ? 16 : 17, text, 500),
      ),
    )
  }
  describe({
    guide: alt
      ? 'The queue may move to ' + next.toLowerCase() + '. Test this against actual waits.'
      : 'The narrow gate marks a possible queue. Try easing it.',
    note: 'Illustration · Dots represent waiting work. No volume data.',
    description: 'An upstream constraint can shift to a downstream queue when eased.',
  })
}
function computeScenario(a) {
  const { initial, annual, carry } = scenarioFor(a),
    running = annual + carry,
    difference = 100 - running,
    total = initial + 10 * running,
    net = 1000 - total
  const breakeven = difference > 0 ? initial / difference : initial === 0 && difference === 0 ? 0 : Infinity
  const when =
    initial === 0 && running === 100
      ? 'Costs stay equal'
      : initial === 0 && running < 100
        ? 'Lower cost from the start'
        : !isFinite(breakeven)
          ? 'No break-even'
          : breakeven > 10
            ? 'No break-even in 10 years'
            : 'Break-even in ' + numberLabel(breakeven) + (breakeven === 1 ? ' year' : ' years')
  return { initial, annual, carry, running, difference, total, net, breakeven, when }
}
const continuingCosts = [
  'standby agreements still in force',
  'the staffed appeals and payment desk',
  'reserve food deliveries and storage',
  'emergency water deliveries kept on standby',
  'fire protection and monitoring already funded',
  'customer support and emergency credit',
  'cooling that remains necessary during heat waves',
  'temporary homes and support for returning tenants',
  'transport and on-call coverage still needed at night',
  'emergency collections and standby crews',
]
function sensitivity(a) {
  const { initial, annual } = scenarioFor(a),
    threshold = 100 - annual - initial / 10
  const cost = continuingCosts[a.caseId] || 'existing service commitments'
  return (
    'Include ' +
    cost +
    '. ' +
    (threshold <= 0
      ? 'Even with no continuing costs, the alternative cannot save money in ten years.'
      : 'At ' + numberLabel(threshold) + ' continuing units per year, ten-year savings disappear.')
  )
}
function costText(a) {
  const calc = computeScenario(a)
  const pair = cases[a.caseId]?.figures[lensAt.leverage]
  return (
    (pair ? pair[1] + ' versus ' + pair[2].toLowerCase() + '. ' : '') +
    'Illustration in cost units. Existing service costs 100 per year. Alternative costs ' +
    calc.initial +
    ' upfront plus ' +
    calc.annual +
    ' per year' +
    (calc.carry ? ', plus ' + calc.carry + ' a year in continuing costs' : '') +
    '. ' +
    calc.when +
    '. Ten-year difference of ' +
    Math.abs(calc.net) +
    ' units' +
    (calc.net > 0 ? ' saved.' : calc.net < 0 ? ' extra.' : '.') +
    ' No discounting.'
  )
}
function drawCosts({ a, data, notes, W, slim, add, height, describe, grad, part, wire }) {
  const { blue, mint, coral, orange, text, grey, line, rim, ground } = ink
  const [, old, nw, base, setup, metric, stop] = data
  const { initial, running, total, net, breakeven, when } = computeScenario(a)
  const H = slim ? 340 : 295
  height(H)
  const x0 = slim ? 54 : 67,
    x1 = W - 13,
    y0 = slim ? 111 : 84,
    y1 = H - 41,
    m = Math.ceil(Math.max(1000, total) / 500) * 500
  const x = (year) => x0 + ((x1 - x0) * year) / 10,
    y = (cost) => round(y1 - (cost / m) * (y1 - y0))
  for (const [i, name] of [old, nw].entries()) {
    const shade = i ? mint : blue
    const px = slim ? 8 : 7 + i * 264,
      py = slim ? 18 + i * 33 : 19
    add(
      part(
        (i ? setup : base) + ' · ' + name,
        notes[i ? 1 : 0],
        i ? 1 : 0,
        shade,
        fRect(px - 4, py - 16, slim ? 220 : 254, 32, 'transparent', 10, 'class="rim"') +
          pathD(`M${px} ${py}h21`, shade, 3.8) +
          ftext(px + 32, py + 5, name, slim ? 16 : 17, text, 500, 'start', slim ? 175 : 211),
      ),
    )
  }
  add(ftext(W - 10, slim ? 20 : 23, '10-year gap', 15, grey, 500, 'end', 164))
  add(
    ftext(
      W - 10,
      slim ? 51 : 50,
      net === 0 ? 'Equal costs' : Math.abs(net) + (net > 0 ? ' less' : ' more'),
      22,
      net < 0 ? coral : mint,
      600,
      'end',
      183,
    ),
  )
  add(ftext(5, y0 - 20, 'Total cost units', 15, grey, 500, 'start'))
  for (let i = 0; i <= m; i += m <= 1000 ? 250 : 500) {
    add(pathD(`M${x0} ${y(i)}H${x1}`, i ? line : rim))
    add(ftext(x0 - 10, y(i) + 5, numberLabel(i), 14.5, grey, 500, 'end', x0 - 12))
  }
  for (let j = 0; j <= 10; j += 2)
    add(
      ftext(
        x(j),
        y1 + 25,
        j === 0 ? 'Today' : j === 10 ? 'Year 10' : j,
        14.5,
        grey,
        500,
        !j ? 'start' : j === 10 ? 'end' : 'middle',
      ),
    )
  const p = `M${x0} ${y(0)}L${x1} ${y(1000)}L${x1} ${y(total)}L${x0} ${y(initial)}Z`
  add(`<path d="${p}" fill="${grad(blue, net >= 0 ? mint : coral, false, 0.12, 0.4)}"/>`)
  add(wire([0], pathD(`M${x0} ${y(0)}L${x1} ${y(1000)}`, blue, 3.5) + dot(x1, y(1000), 5, toned(blue, 'l'))))
  add(
    wire(
      [1],
      pathD(
        `M${x0} ${y(initial)}L${x1} ${y(total)}`,
        mint,
        3.5,
        1,
        initial === 0 && running === 100 ? 'stroke-dasharray="8 8"' : '',
      ) + dot(x1, y(total), 5, toned(mint, 'l')),
    ),
  )
  if (breakeven > 0 && breakeven <= 10) {
    const px = x(breakeven),
      py = y(breakeven * 100)
    add(
      pathD(`M${px} ${py}V${y1}`, orange, 1.4, 1, 'stroke-dasharray="4 5"') +
        dot(px, py, 7.5, orange, `stroke="${ground}" stroke-width="2.5"`),
    )
  }
  describe({
    type: 'cost',
    readout: `<div class="guideLine">${icon('scale')}<span><b>${esc(when)}.</b> ${metric ? 'Track ' + esc(metric.toLowerCase()) + '. Stop for ' + esc(stop.toLowerCase()) + '.' : 'Include ongoing staff and maintenance costs in both options.'}</span></div>`,
    note: 'Illustration · Current service costs 100 units a year. No discounting.',
    description: costText(a),
  })
}
function costSliders(a) {
  const calc = scenarioFor(a)
  return `<div class="costControls"><div class="row"><strong>Example costs</strong><button class="link push" onclick="resetCosts()">${icon('rotate-ccw')}Reset</button></div><div class="costInputs">${[
    ['initial', 'Upfront', 500],
    ['annual', 'New annual cost', 175],
    ['carry', 'Old cost retained each year', 100],
  ]
    .map(
      ([key, title, max]) =>
        `<label class="moneySlide"><span>${title}<b data-preview="${key}">${calc[key]}</b></span><input type="range" min="0" max="${max}" step="${key === 'carry' ? 0.5 : 5}" aria-label="Alternative cost · ${title}" value="${calc[key]}" style="--p:${round((100 * calc[key]) / max)}" data-cost="${key}" oninput="shiftCost(this)"></label>`,
    )
    .join('')}</div><p class="sensitivity">${esc(sensitivity(a))}</p></div>`
}
function resetCosts() {
  delete current.scenario
  saveWork()
  lensState.selected = -1
  const box = liveFigure()
  drawFigure(box, { prefix: box.id === 'currentFigure' ? 'live' : 'wide' })
}
function shiftCost(input) {
  fillTrack(input)
  const key = input.dataset.cost
  const box = liveFigure()
  current.scenario = { ...scenarioFor(current), [key]: Number(input.value) }
  saveWork()
  $('[data-preview="' + key + '"]', box).textContent = input.value
  $('.sensitivity', box).textContent = sensitivity(current)
  redrawPlot(box)
}

function drawConclusion({ a, c, W, slim, height, add, describe, part, wire, orb, grad }) {
  const { yellow, text, grey, ground } = ink
  const H = slim ? 495 : 403
  height(H)
  const sum = conclusionFor(a)
  const messages = [
    c && !isChanged(a, lensAt.lindy) ? c.answers[2] : a.answers[2] || sum.reason,
    decisionOption(a)?.observed || c?.comparison || sum.check,
    sum.points.find(([title]) => title.includes('test'))?.[1] || sum.title,
  ]
  const groups = findings.map(([name, hue, keys], j) => ({
    name,
    color: ink[hue],
    lenses: keys.map((key) => lensAt[key]),
    message: messages[j],
  }))
  // Marks are numbered in the order they are drawn: lenses, groups, decision.
  const groupMark = lenses.length,
    decisionMark = groupMark + groups.length
  const width = slim ? 15 : 16,
    Y0 = slim ? 60 : 43,
    rowH = (H - Y0 - 25) / (lenses.length - 1)
  const x0 = slim ? 177 : 231,
    x1 = slim ? 364 : 492,
    x2 = slim ? W - 9 : 635,
    endY = H / 2
  const order = lenses.map((_, j) => j),
    colors = order.map((j) => groups.find((g) => g.lenses.includes(j)).color)
  const mids = [slim ? 87 : 81, slim ? 245 : 203, slim ? 403 : 321]
  const titles = slim
    ? [
        'Lindy Effect',
        'Selection',
        'Crowd wisdom',
        'Minority Rule',
        'Daoist Lens',
        'Extraction',
        'Tacit knowledge',
        'Bottlenecks',
        'Leverage',
      ]
    : lenses.map((t) => t[1])
  add(ftext(4, 17, lensWord[0].toUpperCase() + lensWord.slice(1) + ' lenses', 15.5, grey, 500, 'start', 185))
  add(ftext(x1 + 11, 17, 'Findings', 15.5, grey, 500, 'end', 133))
  for (const j of order) {
    const gi = groups.findIndex((g) => g.lenses.includes(j)),
      grp = groups[gi]
    const cy = Y0 + j * rowH,
      my = mids[gi] + (grp.lenses.indexOf(j) - (grp.lenses.length - 1) / 2) * width
    add(
      wire(
        [j, groupMark + gi, decisionMark],
        curveRibbon(x0, cy, x1, my, width, colors[j], lensComplete(a, j) ? 0.79 : 0.18),
      ),
    )
  }
  for (let gi = 0; gi < 3; gi++) {
    const gr = groups[gi],
      cy = mids[gi]
    if (!slim)
      add(
        wire(
          [groupMark + gi, ...gr.lenses, decisionMark],
          curveRibbon(x1, cy, x2, endY + [-40, 0, 40][gi], width * gr.lenses.length, gr.color, 0.64),
        ),
      )
  }
  for (const i of order) {
    const cy = Y0 + i * rowH,
      col = colors[i],
      done = lensComplete(a, i)
    const left = slim ? 6 : 5
    const detail =
      a.answers
        .slice(i * 3, i * 3 + 3)
        .reverse()
        .find((t) => t.trim()) || 'This lens still has open questions.'
    const draw =
      fRect(0, cy - rowH * 0.47, x0 + 6, rowH * 0.94, 'transparent', 10, 'class="rim"') +
      fIcon(left + 9, cy, done ? lenses[i][0] : 'circle-dashed', slim ? 17 : 19, col) +
      ftext(
        left + (slim ? 24 : 29),
        cy + 5.5,
        titles[i],
        16.5,
        done ? text : grey,
        500,
        'start',
        x0 - left - (slim ? 39 : 45),
      ) +
      fRect(
        x0 - 5,
        cy - width * 0.5 - 4,
        9,
        width + 8,
        done ? col : ground,
        3,
        `stroke="${toned(col, 'l')}" stroke-width="1"`,
      )
    add(part(lenses[i][1], detail, null, col, draw, { lens: i }))
  }
  for (const [j, g] of groups.entries()) {
    const y = mids[j],
      h = width * g.lenses.length
    const xx = slim ? x1 + 47 : x1 + 4
    add(
      part(
        g.name,
        g.message,
        null,
        g.color,
        fRect(x1 - 5, y - h / 2, 10, h, g.color, 4) +
          fRect(xx - 135, y - 18, 135, 36, g.color, 11, 'class="rim"') +
          ftext(xx - 67.5, y + 5.7, g.name, 16.9, onFill(g.color), 600, 'middle', 126),
      ),
    )
  }
  if (!slim)
    add(part('Recommendation', sum.title, null, text, orb(x2, endY, 72, 'Decision', yellow, 'lightbulb', 18)))
  describe({
    type: 'decision',
    kind: 'Synthesis · ' + lensCount(a) + (a.caseId != null ? ' lenses with notes' : ' of ' + lenses.length + ' complete'),
    title: decisionOption(a) ? 'Scenario · ' + decisionOption(a).label : 'How the lenses inform the decision',
    note: 'One ribbon per lens · Faint paths have open questions.',
    description: 'Group the lenses by persistence, evidence and intervention, then review the decision.',
  })
}
// Personal analyses contain open-ended notes. Show verbatim excerpts rather
// than treating a phrase from an answer as observed numeric evidence.
function drawInquiry({ notes, step, W, slim, height, add, describe, part, wire, orb, grad }) {
  const { turquoise, orange, lilac, coral, text, line, rim, ground } = ink
  const words = inquiryLabels[step],
    colors = [turquoise, orange, lilac],
    key = lensKeys[step],
    filled = notes.map((s) => !!s.trim())
  const captions = [
    'What has lasted, and why?',
    'What gives a survivor its advantage?',
    'Can the claim be checked independently?',
    'Who decides for the rest?',
    'Where could less pressure work?',
    'Who captures value, and who might object?',
    'What would change your mind locally?',
    'Where will the queue move?',
    'Can a small trial sustain its costs?',
  ]
  const H = slim ? 462 : 352
  height(H)
  const left = [100, 155, 81],
    middle = [359, 164, 92],
    right = [620, 155, 81]
  let positions = slim
    ? [
        [91, 104, 72],
        [328, 104, 72],
        [210, 357, 78],
      ]
    : [left, middle, right]
  // The sequence, comparison and feedback structures are different for each lens.
  if (!slim && ['selection', 'crowds', 'minority', 'daoist', 'extraction', 'tacit'].includes(key)) {
    positions[0][1] = 109
    positions[2][1] = 109
    positions[1][1] = 220
  }
  if (['selection', 'bottlenecks'].includes(key) && !slim)
    positions = [positions[1], positions[0], positions[2]]
  if (key === 'daoist' && !slim) positions = [positions[0], positions[2], positions[1]]
  const fromFirst = [
    [1, 0],
    [0, 2],
  ]
  const route = {
    selection: fromFirst,
    bottlenecks: fromFirst,
    daoist: [
      [0, 2],
      [1, 2],
    ],
    extraction: [
      [0, 1],
      [1, 2],
      [2, 0],
    ],
  }[key] || [
    [0, 1],
    [1, 2],
  ]
  // A constraint and a few who won't bend are both narrow where the paths meet.
  const narrow = (i) => i === 0 && ['minority', 'bottlenecks'].includes(key),
    thin = ['minority', 'bottlenecks'].includes(key)
  if (key === 'lindy' && !slim) {
    const stops = [107, 356, 611]
    const y = 297
    add(pathD('M46 297H685', rim, 2))
    for (let j = 0; j < 3; j++)
      add(
        dot(stops[j], y, 6, colors[j]) +
          ftext(stops[j], 327, ['Origin', 'Stress test', 'Today'][j], 16, text, 500),
      )
  }
  if (key === 'tacit') {
    const [x, y, r] = positions[1]
    add(
      dot(x, y, r + 20, 'none', `stroke="${rim}" stroke-dasharray="3 6"`) +
        dot(x, y, r + 38, 'none', `stroke="${line}"`),
    )
  }
  for (const [i, j] of route) {
    const [x, y, r] = positions[i],
      [xx, yy, rr] = positions[j]
    let bow = slim && i === 0 && j === 2 ? 49 : -24
    const shade = colors[j],
      alpha = filled[i] && filled[j] ? 0.85 : 0.46
    if (key === 'extraction' && i === 2 && j === 0) bow = slim ? -44 : 140
    if (!slim && key === 'lindy') bow = 0
    if (!slim && ['crowds', 'minority', 'daoist', 'bottlenecks', 'leverage'].includes(key)) {
      const dx = xx - x
      const dir = Math.sign(dx)
      let lines = ''
      for (let n = -3; n <= 3; n++) {
        const py = y + n * (narrow(i) ? 2 : 11),
          ty = yy + n * (narrow(j) ? 2 : 11)
        lines += curveRibbon(
          x + dir * (r - 20),
          py,
          xx - dir * (rr - 20),
          ty,
          thin ? 3 : 6,
          key === 'crowds' && j === 2 ? colors[(n + 3) % 3] : shade,
          alpha,
          thin ? 3 : 7,
          0.5,
        )
      }
      add(wire([i, j], lines))
    } else if (slim && ['crowds', 'minority', 'daoist', 'bottlenecks'].includes(key)) {
      let bands = ''
      for (let n = -2; n <= 2; n++)
        bands += flowArrow(
          x,
          y,
          xx,
          yy,
          bow + n * 14,
          n % 2 === 0 ? shade : colors[i],
          6,
          alpha,
          rr + 8,
          r - 14,
        )
      add(wire([i, j], bands))
    } else
      add(
        wire(
          [i, j],
          flowArrow(x, y, xx, yy, bow, key === 'extraction' && i === 2 ? coral : shade, 14, alpha, rr + 9, r - 6),
        ),
      )
  }
  for (let i = 0; i < 3; i++) {
    const [x, y, r] = positions[i],
      shown = filled[i] ? plain(notes[i], 27) : words[i]
    const draw = filled[i]
      ? orb(x, y, r, shown, colors[i], null, slim ? 15.7 : 17)
      : dot(
          x,
          y,
          r,
          ground,
          `stroke="${toned(colors[i], 'l')}" class="rim" stroke-width="1.8" stroke-dasharray="6 5"`,
        ) +
        fIcon(x, y - r * 0.36, i === 1 ? lenses[step][0] : 'circle-dashed', 24, colors[i]) +
        multi(x, y + r * 0.18, shown, r * 1.65, slim ? 15.7 : 16.5, text, 500)
    add(
      part(
        words[i],
        notes[i] || lenses[step][5 + i][0],
        i,
        colors[i],
        draw +
          ftext(
            x,
            y + r + 25,
            filled[i] ? words[i] : 'Open question',
            15.5,
            colors[i],
            600,
            'middle',
            r * 2 + 10,
          ),
      ),
    )
  }
  describe({
    kind: 'Your inquiry · ' + filled.filter(Boolean).length + ' of 3 answers',
    title: captions[step],
    guide: 'Select a circle to read or edit an answer.',
    note: 'Circles show note excerpts. Dashed outlines mark open questions.',
    description: words.join('. '),
  })
}
