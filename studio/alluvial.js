// Conserve one unit of width per complete visible route through the graph.
// A pressure with two outgoing links contributes two routes, not two observed events.
function flowCounts() {
  const count = {}
  for (let d = depth; d >= 0; d--) {
    const ids = d ? Object.keys(network().nodes).filter((id) => id.length === d) : [root]
    for (const id of ids)
      count[id] =
        d === depth
          ? outputs(id).length
          : inputs(id).reduce((s, [from]) => s + count[from] / outputs(from).length, 0)
  }
  return count
}
function alluvialMarkup(w, h) {
  const props = flowCounts(),
    all = props[root],
    centerX = w / 2,
    centerY = h / 2
  const txtSize = Math.min(14, Math.max(11.25, (h - 40) / 40)),
    tight = w < 590
  const headSize = tight ? 11 : 12.5,
    maxH = h - 64,
    margin = 38
  const nodeX =
    depth === 3
      ? tight
        ? [0.927, 0.735, 0.435, 0.085]
        : [0.93, 0.77, 0.514, 0.213]
      : depth === 2
        ? [0.894, 0.601, 0.232]
        : [0.784, 0.335]
  const maxWidth = Math.max(
    ...Object.keys(props)
      .filter((k) => tier(k) === depth)
      .map((k) => widthOf(label(k), txtSize, 550)),
  )
  if (!tight || depth !== 3)
    nodeX[depth] = Math.min(nodeX[depth], Math.max(depth === 3 ? 0.17 : 0.21, (maxWidth + 23) / w))
  const layers = Array.from({ length: depth + 1 }, (_, i) => Object.keys(props).filter((k) => tier(k) === i))
  const step = (maxH - (depth === 3 ? 29 * Math.min(11, maxH / 58) : depth === 2 ? 14 * 10 : 4 * 16)) / all
  const u = Math.max(
    1.7,
    Math.min(
      step,
      Math.max(0.09 * w, 44) / Math.max(...layers[1].map((k) => props[k])),
      ((w * (1 - nodeX[0]) * 1.7) / all) * 1.7,
    ),
  )
  const grid = {}
  for (let d = 0; d <= depth; d++) {
    const rows = layers[d]
    const positions = []
    if (d === 3) {
      // A regular row pitch gives equal access to every label, even where route counts differ.
      const heights = rows.map((k) => Math.max(u * props[k], Math.min(txtSize + 3, maxH / 35)))
      const pad = (maxH - heights.reduce((s, n) => s + n, 0)) / (rows.length - 1)
      let y = margin
      heights.forEach((v) => {
        positions.push(y + v / 2)
        y += v + pad
      })
    } else if (d === 0) positions.push(centerY)
    else {
      const room = maxH * (d === 2 ? 0.97 : depth === 1 ? 0.93 : 1)
      const off = margin + (maxH - room) / 2
      const gap = (room - all * u) / (rows.length - 1)
      let y = off
      for (const id of rows) {
        const height = props[id] * u
        positions.push(y + height / 2)
        y += gap + height
      }
    }
    rows.forEach((id, j) => {
      const x = Math.round(w * nodeX[d] - centerX),
        y = round(positions[j] - centerY),
        height = props[id] * u
      grid[id] = { x, y, height, in: y - height / 2, out: y - height / 2 }
    })
  }
  let defs = '',
    bands = '',
    nodes = '',
    headings = ''
  const links = network()
    .links.filter(([a]) => tier(a) <= depth)
    .sort(([a, b], [c, d]) => grid[a].y - grid[c].y || grid[b].y - grid[d].y)
  for (const [a, b] of links) {
    const from = grid[a],
      to = grid[b],
      k = a + '-' + b,
      dx = to.x - from.x
    const width = (props[a] / outputs(a).length) * u
    const y1 = round(from.out + width / 2),
      y2 = round(to.in + width / 2)
    from.out += width
    to.in += width
    const cross = b !== root && a[0] !== b[0]
    let d = `M${from.x},${y1} C${round(from.x + dx * 0.5)},${y1} ${round(to.x - dx * 0.52)},${y2} ${to.x},${y2}`
    defs += `<linearGradient id="fc${k}" gradientUnits="userSpaceOnUse" x1="${from.x}" x2="${to.x}" y1="0" y2="0"><stop stop-color="${color(a)}" stop-opacity=".85"/><stop offset=".64" stop-color="${color(a)}" stop-opacity=".68"/><stop offset="1" stop-color="${b === root ? color(a) : color(b)}"/></linearGradient>`
    if (b === root) {
      const size = Math.min(w * (1 - nodeX[0]) * 0.79, Math.max(25, to.height * 0.31))
      const q = (1.56 * size) / to.height
      const newY = to.y + (y2 - to.y) * q
      const shape = curveRibbon(from.x, y1, to.x, round(newY), width, 'url(#fc' + k + ')', 1, width * q, 0.52)
      bands += shape.replace(
        '<path ',
        `<path data-key="${k}" class="edge toProblem" style="--opacity:.9;--thickness:0px" `,
      )
      continue
    }
    bands += `<path d="${d}" fill="none" stroke="url(#fc${k})" data-key="${k}" style="--opacity:${cross ? 0.54 : tier(a) === 1 ? 0.94 : 0.8};--thickness:${round(width)}px" class="edge ${cross ? 'cross' : ''}"/>`
  }
  for (const layer of layers.slice().reverse()) {
    for (const id of layer) {
      const d = tier(id),
        { x, y, height } = grid[id],
        tint = color(id),
        name = label(id)
      const f = d === 1 ? txtSize + 1 : txtSize,
        bar = d === 1 ? 10 : 7
      const available = d === depth ? x + centerX - 16 : x - grid[layers[d + 1]?.[0]]?.x - 18
      const hasLabel = d > 0 && !(d === 3 && (tight || h < 475))
      const weight = d === 1 ? 740 : 570
      const needed = widthOf(name, f, weight)
      const squeeze =
        available < needed ? ` textLength="${Math.max(26, available)}" lengthAdjust="spacingAndGlyphs"` : ''
      const isIn = caseWork(active)?.notes?.[id]
      const r = Math.min(w * (1 - nodeX[0]) * 0.79, Math.max(25, height * 0.31))
      nodes += `<g role="button" class="factor t${d}" aria-label="${esc(name)}, ${tiers[d]}, ${props[id]} ${props[id] === 1 ? 'route' : 'routes'}" aria-pressed="${selected === id}" tabindex="0" data-node="${id}" style="--color:${tint}" transform="translate(${x} ${y})">`
      if (d) {
        const half = Math.max(2.5, height / 2)
        nodes += `<g class="factorDisc"><rect x="-10" y="${-Math.max(half, 8)}" width="20" height="${Math.max(half, 8) * 2}" fill="transparent"/><rect class="focusRing" rx="3" x="${-bar / 2 - 3}" y="${-half - 3}" width="${bar + 6}" height="${half * 2 + 6}"/><rect rx="1.5" x="${-bar / 2}" y="${-half}" height="${half * 2}" width="${bar}" fill="${tint}" stroke="#0a2033" stroke-width=".8"/></g>`
        if (hasLabel)
          nodes += `<text x="${-bar / 2 - 7}" y="${round(f * 0.35)}" text-anchor="end" font-size="${f}" font-weight="${weight}" fill="${d === 1 ? '#fff' : d === 2 ? '#e7f2ff' : color(id, true)}" stroke="#071827" stroke-opacity=".92" stroke-linejoin="round" stroke-width="${d === depth ? 1 : 4.7}" paint-order="stroke"${squeeze}>${esc(name)}</text>`
        if (isIn) nodes += '<circle r="4" fill="white" cx="9" stroke="#0a2033"/>'
      } else {
        nodes += `<g class="factorDisc"><circle class="focusRing" r="${r + 6}"/><circle r="${r}" fill="#f3faff" stroke="#c6e8ed" stroke-width="1.4"/>${graphIcon(caseIcons[active], r * 1.08, -r * 0.54, 1.7).replace('#fff', '#0a2033')}</g>`
        if (!tight)
          nodes += `<text y="${r + 24}" text-anchor="middle" fill="#d4e5f2" font-size="13" font-weight="690">${all} routes</text>`
      }
      nodes += '</g>'
    }
  }
  for (let d = depth; d > 0; d--) {
    const x = grid[layers[d][0]].x
    const position = d === depth && !tight ? x + 3 : Math.min(x + 5, centerX - 6)
    headings += `<text x="${position}" y="${-centerY + 17}" text-anchor="${tight && d === 3 ? 'middle' : 'end'}" fill="#9ab6ce" letter-spacing="1" font-size="${headSize}" font-weight="710">L${d}${tight ? '' : ' · ' + ['', 'DRIVERS', 'CONDITIONS', 'PRESSURES'][d]}</text>`
  }
  return `<svg class="graph river" role="group" aria-label="${esc(cases[active].title)} dependency flows. Ribbon width counts paths." viewBox="${[-centerX, -centerY, w, h].join(' ')}"><defs>${defs}</defs><g id="viewport"><g id="edges">${bands}</g><g id="nodes">${nodes}</g>${headings}<text x="0" y="${centerY - 4}" text-anchor="middle" font-size="${headSize}" font-weight="500" fill="#9ab2c6">${all} mapped routes · Width shows route count</text></g></svg>`
}
