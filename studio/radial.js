const root = 'root'
const graphIcon = (name, size, y, weight = 2) =>
  '<g fill="none" stroke="#fff" stroke-width="' +
  weight +
  '" stroke-linecap="round" stroke-linejoin="round" transform="translate(' +
  -size / 2 +
  ' ' +
  y +
  ') scale(' +
  size / 24 +
  ')">' +
  shapes[name] +
  '</g>'
const network = () => cases[active].network
const tier = (id) => (id === root ? 0 : id.length)
const label = (id) => (id === root ? cases[active].title : network().nodes[id][0])
const group = (id) => (id === root ? 0 : id.charCodeAt(0) - 65)
const color = (id, ink = false) => (id === root ? '#eafaff' : palette[group(id)][ink ? 1 : 0])
const inputs = (id) => network().links.filter((l) => l[1] === id)
const outputs = (id) => network().links.filter((l) => l[0] === id)
function trace(id) {
  const keys = new Set([id]),
    routes = new Set()
  function walk(key, down) {
    const paths = down ? outputs(key) : inputs(key)
    for (const [a, b] of paths) {
      const k = down ? b : a
      if (!keys.has(k)) {
        keys.add(k)
        walk(k, down)
      }
      routes.add(a + '-' + b)
    }
  }
  walk(id, true)
  walk(id, false)
  return { keys, routes }
}
function pathsToRoot(id) {
  if (id === root) return [[root]]
  return outputs(id).flatMap(([a, b]) => pathsToRoot(b).map((p) => [a, ...p]))
}
const pt = (r, angle) => [r * Math.cos((angle * Math.PI) / 180), r * Math.sin((angle * Math.PI) / 180)]
function angleOf(id) {
  if (id === root) return 0
  let ang = -90 + 72 * group(id)
  if (id.length >= 2) ang += (Number(id[1]) - 2) * 22.5
  if (id.length === 3) ang += id[2] === 'a' ? -5.65 : 5.65
  return ang
}
const round = (v) => Math.round(v * 10) / 10
function at(r, a) {
  return pt(r, a).map(round)
}
const measureCanvas = document.createElement('canvas').getContext('2d')
function widthOf(str, f = 12.5, w = 570) {
  measureCanvas.font = w + ' ' + f + 'px dm-sans, sans-serif'
  return measureCanvas.measureText(str).width
}
function arc(radius, from, to) {
  return 'M' + at(radius, from) + 'A' + radius + ' ' + radius + ' 0 0 1 ' + at(radius, to)
}
function edgePath(l, xy, radius) {
  const [a, b] = l,
    start = xy[a],
    end = xy[b],
    source = angleOf(a),
    dest = angleOf(b)
  const cross = b !== root && a[0] !== b[0]
  if (b === root) return 'M' + start + ' Q' + at(0.61 * radius[1], source + 11) + ' 0 0'
  const r = radius[tier(a)],
    t = radius[tier(b)]
  let p1, p2
  if (cross) {
    const [x1, y1, x2, y2] = curves[a + '-' + b]
    p1 = [round(x1 * r), round(y1 * r)]
    p2 = [round(x2 * r), round(y2 * r)]
  } else {
    p1 = at(r - (r - t) * 0.58, source + 3)
    p2 = at(t + (r - t) * 0.33, dest - 3)
  }
  return 'M' + start + ' C' + p1 + ' ' + p2 + ' ' + end
}
function diagramMarkup(w, h, paper = false) {
  const available = Math.min(w, h)
  const mobile = available < 460
  const textSize = Math.max(mobile ? 9.5 : 11.2, Math.min(14, available * 0.0194))
  const labelSize = Math.max(mobile ? 10.3 : 12.3, Math.min(15, available * 0.021))
  // Reserve exactly the room needed for each outward-facing label.
  let reach = available / 2 - 5
  const ids = Object.keys(network().nodes).filter((id) => id.length <= depth)
  const anchors = ids.filter((id) => id.length === depth)
  for (const id of anchors) {
    const [dx, dy] = pt(1, angleOf(id))
    const dist = Math.min((w / 2 - 10) / Math.abs(dx), (h / 2 - 9) / Math.abs(dy))
    reach = Math.min(reach, dist - (depth === 1 ? 52 : widthOf(label(id), textSize, 630) + 18))
  }
  const compactLabels = mobile && depth === 3
  const outer = Math.max(
    available * (mobile ? 0.308 : 0.302),
    Math.min(available * (depth === 1 ? 0.277 : 0.37), reach),
  )
  const scale = Math.min(1.22, Math.max(0.52, outer / 241))
  const radius = [
    0,
    round(depth === 1 ? outer : depth === 2 ? outer * 0.56 : outer * 0.467),
    round(depth === 2 ? outer : outer * 0.853),
    round(outer),
  ]
  const coreSize = Math.max(25, Math.min(68, outer * 0.232))
  const nodeSize = Math.max(11.25, Math.min(35, scale * 29))
  const xy = { root: [0, 0] }
  const links = network().links.filter(([a]) => tier(a) <= depth)
  let defs = '',
    rings = '',
    lines = '',
    nodes = ''
  const tinyMap = (depth === 3 && outer < 161) || (depth === 2 && outer < 143)
  for (let d = 1; d <= depth; d++) {
    const r = radius[d]
    rings +=
      '<circle r="' +
      r +
      '" fill="none" stroke="' +
      (paper ? '#cdd3e6' : '#315067') +
      '" stroke-width="1" stroke-dasharray="' +
      (d === depth ? '2 4' : '3 5') +
      '"/>'
  }
  const ordered = ['A', 'B', 'C', 'D', 'E']
  for (const id of ordered) {
    const col = color(id),
      ang = angleOf(id)
    defs +=
      '<linearGradient id="tint' +
      id +
      '" x1="0" x2=".6" y1="0" y2="1"><stop stop-color="' +
      col +
      '"/><stop offset="1" stop-color="' +
      color(id, true) +
      '" stop-opacity=".93"/></linearGradient>'
    if (depth > 1) {
      const r = radius[depth],
        wide = depth === 3 ? 32.8 : 29
      rings +=
        '<path d="' +
        arc(r, ang - wide, ang + wide) +
        '" fill="none" stroke="' +
        col +
        '" stroke-width="1.25" opacity=".32"/>'
      rings +=
        '<path d="' +
        arc(r - 8, ang - wide, ang + wide) +
        '" fill="none" stroke="' +
        col +
        '" stroke-width="9" opacity=".065"/>'
      for (let d = 1; d < depth; d++) {
        rings +=
          '<path d="' +
          arc(radius[d], ang - 32.5, ang + 32.5) +
          '" stroke="' +
          col +
          '" stroke-width="1.15" opacity=".44" fill="none"/>'
      }
    }
  }
  for (const id of ids) xy[id] = at(radius[id.length], angleOf(id))
  for (const l of [...links].sort(
    (a, b) =>
      (a[1] === root ? 2 : a[0][0] === a[1][0] ? 1 : 0) - (b[1] === root ? 2 : b[0][0] === b[1][0] ? 1 : 0),
  )) {
    const [a, b] = l,
      k = a + '-' + b,
      cross = b !== root && a[0] !== b[0],
      p = edgePath(l, xy, radius)
    const col = color(a)
    if (cross)
      defs +=
        '<linearGradient id="line' +
        k +
        '" gradientUnits="userSpaceOnUse" x1="' +
        xy[a][0] +
        '" y1="' +
        xy[a][1] +
        '" x2="' +
        xy[b][0] +
        '" y2="' +
        xy[b][1] +
        '"><stop stop-color="' +
        col +
        '"/><stop offset="1" stop-color="' +
        color(b) +
        '"/></linearGradient>'
    const stroke = cross ? 'url(#line' + k + ')' : col
    lines +=
      '<path class="edge ' +
      (cross ? 'cross' : '') +
      '" data-key="' +
      k +
      '" d="' +
      p +
      '" stroke="' +
      stroke +
      '" fill="none" style="--opacity:' +
      (cross ? 0.42 : tier(a) === 1 ? 0.82 : tier(a) === 2 ? 0.68 : 0.65) +
      ';--thickness:' +
      (cross
        ? Math.max(1, 1.3 * scale)
        : tier(a) === 1
          ? Math.max(4, scale * 13)
          : tier(a) === 2
            ? Math.max(2, scale * (2.2 + inputs(a).length))
            : Math.max(1.2, scale * 2.2)) +
      'px"/>'
  }
  function begin(id, pos) {
    return (
      '<g data-node="' +
      id +
      '" class="factor t' +
      tier(id) +
      '" tabindex="0" role="button" aria-label="' +
      esc(label(id)) +
      ', ' +
      tiers[tier(id)].toLowerCase() +
      '" aria-pressed="' +
      (selected === id) +
      '" style="--color:' +
      color(id) +
      ';--ink:' +
      color(id, true) +
      '" transform="translate(' +
      pos.join(' ') +
      ')">'
    )
  }
  for (const id of ids.slice().sort((a, b) => b.length - a.length)) {
    const d = id.length,
      a = angleOf(id),
      pos = xy[id],
      col = color(id),
      name = esc(label(id))
    const left = Math.cos((a * Math.PI) / 180) < -0.01
    const width = widthOf(label(id), textSize, 630)
    nodes += begin(id, pos)
    if (d === 1) {
      const f = labelSize,
        tw = widthOf(label(id), f, 710) + 9
      nodes +=
        '<g class="factorDisc"><circle class="focusRing" r="' +
        (nodeSize + 9) +
        '"/><circle r="' +
        (nodeSize + 6) +
        '" fill="' +
        col +
        '" opacity=".14"/><circle r="' +
        (nodeSize + 1.5) +
        '" stroke="' +
        (paper ? 'white' : '#102636') +
        '" fill="' +
        col +
        '" stroke-width="2.4"/>' +
        graphIcon(network().nodes[id][2], nodeSize * 1.04, -nodeSize * 0.52, 1.84).replace(
          '#fff',
          '#06192b',
        ) +
        '</g>'
      const lower = a === -90 && depth > 1 ? -1 : 1,
        ty = (nodeSize + f * 0.79 + 2.6) * lower
      const xShift = ['B', 'E'].includes(id)
        ? (id === 'B' ? 1 : -1) * Math.max(0, coreSize + tw / 2 + 3 - Math.abs(pos[0]))
        : 0
      const room =
        depth === 1
          ? tw
          : ['B', 'E'].includes(id)
            ? Math.max(36, 2 * (radius[2] * 0.986 - Math.abs(pos[0]) - Math.abs(xShift) - 11))
            : tw
      const wide = Math.min(room, tw)
      const squeeze = wide < tw ? ' textLength="' + (wide - 8) + '" lengthAdjust="spacingAndGlyphs"' : ''
      if (!tinyMap)
        nodes +=
          '<g class="driverLabel" transform="translate(' +
          xShift +
          ' ' +
          ty +
          ')"><rect x="' +
          -wide / 2 +
          '" y="' +
          -0.65 * f +
          '" height="' +
          1.32 * f +
          '" width="' +
          wide +
          '" rx="5" fill="' +
          (paper ? '#fafbfe' : '#081828') +
          '" opacity=".94"/><text font-weight="700" font-size="' +
          f +
          '" fill="' +
          (paper ? '#252641' : '#f2f7ff') +
          '" text-anchor="middle" dy=".36em"' +
          squeeze +
          '>' +
          name +
          '</text></g>'
    } else {
      const k =
        d === 2
          ? Math.max(7.6, scale * (10.4 + Math.min(4, inputs(id).length - 2) * 1.75))
          : Math.max(4.5, scale * (outputs(id).length > 1 ? 7.4 : 5.65))
      const outside = d === depth
      const drawLabel = outside
      nodes +=
        '<circle r="' +
        (mobile ? 11 : 14) +
        '" fill="transparent"/><g class="factorDisc"><circle class="focusRing" r="' +
        (k + 6) +
        '"/><circle r="' +
        (k + 3.1) +
        '" fill="' +
        col +
        '" opacity="' +
        (d === 2 ? 0.16 : 0.13) +
        '"/><circle r="' +
        k +
        '" stroke="' +
        (paper ? 'white' : '#0a1a2a') +
        '" stroke-width="' +
        (d === 2 ? 2 : 1.5) +
        '" fill="' +
        col +
        '"/>' +
        (d === 2 ? '<circle r="' + k * 0.3 + '" fill="#082337" opacity=".88"/>' : '') +
        '</g>'
      if (drawLabel) {
        let degree = left ? a + 180 : a,
          s = left ? -1 : 1
        const base = (k + (mobile ? 3 : 6)) * s
        const renderSize = outside ? textSize : Math.min(11, textSize)
        const space =
          Math.min(
            (w / 2 - 7) / Math.abs(Math.cos((a * Math.PI) / 180)),
            (h / 2 - 7) / Math.abs(Math.sin((a * Math.PI) / 180)),
          ) -
          radius[d] -
          Math.abs(base)
        let short = compactLabels && space < width && space < 50
        const cap =
          space < width && outside
            ? ' textLength="' + Math.max(30, space) + '" lengthAdjust="spacingAndGlyphs"'
            : ''
        if (!short)
          nodes +=
            '<g transform="rotate(' +
            degree +
            ')" class="' +
            (outside ? 'outerText' : 'innerText') +
            '"><text x="' +
            base +
            '" dy=".34em" text-anchor="' +
            (left ? 'end' : 'start') +
            '" font-size="' +
            renderSize +
            '" font-weight="610" fill="' +
            (paper ? paperInks[group(id)] : color(id, true)) +
            '"' +
            cap +
            '>' +
            name +
            '</text></g>'
      }
    }
    if (caseWork(active)?.notes?.[id]) {
      const marker = d === 1 ? nodeSize * 0.78 : d === 2 ? 8 : 6
      nodes +=
        '<g pointer-events="none" transform="translate(' +
        marker +
        ' ' +
        -marker +
        ')"><circle r="6.8" fill="#252341" stroke="white" stroke-width="1.5"/>' +
        graphIcon('bookmark', 8, -4, 2) +
        '</g>'
    }
    nodes += '</g>'
  }
  const fs = Math.min(16, Math.max(9.4, coreSize * 0.3))
  const words = cases[active].title.split(' ')
  const parts = words.length === 1 ? [words[0]] : [words[0], words.slice(1).join(' ')]
  const coreText = parts
    .map((word, j) => {
      const textW = widthOf(word, fs, 720),
        cap = coreSize * 1.75,
        fit = textW > cap ? ' textLength="' + cap + '" lengthAdjust="spacingAndGlyphs"' : ''
      return (
        '<text x="0" text-anchor="middle" font-weight="770" fill="#062436" font-size="' +
        fs +
        '" y="' +
        (coreSize * (parts.length === 1 ? 0.38 : 0.22) + j * fs * 1.08) +
        '"' +
        fit +
        '>' +
        esc(word) +
        '</text> '
      )
    })
    .join('')
  const r = coreSize
  const center =
    begin(root, [0, 0]) +
    '<circle r="' +
    (r + 12) +
    '" fill="#72dfde" opacity=".08"/><circle class="focusRing" r="' +
    (r + 10) +
    '"/><circle r="' +
    (r + 6) +
    '" fill="#547682" opacity=".44"/><circle r="' +
    (r + 1) +
    '" fill="url(#core)" stroke="white" stroke-width="2.5"/>' +
    graphIcon(caseIcons[active], r * 0.49, -r * 0.68, 1.7).replace('#fff', '#0d3d53') +
    coreText +
    '</g>'
  return (
    '<svg class="graph ' +
    (tinyMap ? 'dense' : '') +
    '" role="group" aria-label="' +
    cases[active].title +
    ' dependencies" viewBox="' +
    [-w / 2, -h / 2, w, h].join(' ') +
    '"><defs><linearGradient id="core" x1=".2" y1="0" x2=".85" y2="1"><stop stop-color="#ffffff"/><stop offset="1" stop-color="#daf2ff"/></linearGradient>' +
    defs +
    '</defs><g id="viewport"><g id="rings">' +
    rings +
    '</g><g id="edges">' +
    lines +
    '</g><g id="nodes">' +
    center +
    nodes +
    '</g></g></svg>'
  )
}
function setDiagram() {
  if (mode !== 'map') return
  const field = $('#mapView')
  $$('.levelSwitch button').forEach((btn) =>
    btn.setAttribute('aria-pressed', String(+btn.dataset.depth === depth)),
  )
  if (!listMode) {
    const width = field.clientWidth,
      height = field.clientHeight
    if (width > 0 && height > 0)
      $('#plot').innerHTML = flowMode ? alluvialMarkup(width, height) : diagramMarkup(width, height)
    $('#tip').hidden = true
    transformDiagram()
  } else tableView()
  if ($('.graph.dense') && !listMode) {
    $('#colorKey').innerHTML = ['A', 'B', 'C', 'D', 'E']
      .map(
        (k) =>
          '<button onclick="inspectNode(\'' +
          k +
          '\')" style="--accent:' +
          color(k) +
          '"><span class="pathDot"></span>' +
          esc(label(k)) +
          '</button>',
      )
      .join('')
    $('#colorKey').hidden = false
  } else if ($('#colorKey')) $('#colorKey').hidden = true
  updateStats()
  illuminate(selected)
}
function updateStats() {
  const path = selected && isolated ? trace(selected) : null
  const count = Object.keys(network().nodes).filter(
    (k) => tier(k) <= depth && (!path || path.keys.has(k)),
  ).length
  const edges = network().links.filter(
    ([a, b]) => tier(a) <= depth && (!path || path.routes.has(a + '-' + b)),
  ).length
  $('.statline').innerHTML =
    '<span>' +
    count +
    ' factors</span><i></i><span>' +
    edges +
    ' connections</span>' +
    (path ? '<button class="link" onclick="isolate()">Show all</button>' : '')
  $('.hint').classList.add('tourButton')
  $('.hint').innerHTML =
    walk != null
      ? icon('x') + 'End tour'
      : selected
        ? icon('rotate-ccw') + 'Reset map'
        : icon('route') + 'Trace a path'
}
function illuminate(id, preview = false) {
  if (listMode) return
  if (walk != null && !preview) {
    illuminateWalk()
    return
  }
  const current = id && id !== root ? trace(id) : null
  const restricted = isolated && selected ? trace(selected) : null
  if (!$('#viewport')) return
  labelPath(!preview ? current?.keys : null)
  $$('.factor').forEach((g) => {
    const key = g.dataset.node
    g.classList.toggle('dim', Boolean(current && !current.keys.has(key)))
    g.classList.toggle('off', Boolean(restricted && !restricted.keys.has(key)))
    g.setAttribute('tabindex', restricted && !restricted.keys.has(key) ? '-1' : '0')
    g.classList.toggle('lit', id === key)
    g.setAttribute('aria-pressed', String(key === selected))
  })
  $$('.edge').forEach((edge) => {
    const k = edge.dataset.key
    edge.classList.toggle('dim', Boolean(current && !current.routes.has(k)))
    edge.classList.toggle('off', Boolean(restricted && !restricted.routes.has(k)))
    edge.classList.toggle('lit', Boolean(current && current.routes.has(k)))
  })
}
function previewFactor(el, x, y) {
  if (!el || el.classList.contains('off')) return
  const [id, to] = el.dataset.key?.split('-') || [el.dataset.node]
  const box = $('#mapView').getBoundingClientRect()
  const t = $('#tip')
  const name = label(id) + (to ? ' → ' + label(to) : '')
  const quantity = flowMode ? flowCounts()[id] / (to ? outputs(id).length : 1) : 0
  t.innerHTML =
    '<span class="tipDot" style="background:' +
    color(id) +
    '"></span><strong>' +
    esc(name) +
    '</strong><span class="tipType">' +
    (id === root ? 'Problem overview' : 'L' + tier(id) + ' · ' + tiers[tier(id)]) +
    (flowMode ? ' · ' + quantity + ' ' + (quantity === 1 ? 'route' : 'routes') : '') +
    '</span>'
  t.hidden = false
  t.style.left = Math.max(6, Math.min(box.width - t.offsetWidth - 6, x - box.left - t.offsetWidth / 2)) + 'px'
  const target = y - box.top - 30 - t.offsetHeight
  t.style.top = (target < 4 ? y - box.top + 27 : target) + 'px'
  illuminate(id, true)
  if (to) {
    const highlighted = trace(to)
    const branches = trace(id)
    $$('.edge').forEach((edge) => {
      const related =
        edge === el || (highlighted.routes.has(edge.dataset.key) && branches.routes.has(edge.dataset.key))
      edge.classList.toggle('dim', !related)
      edge.classList.toggle('lit', related)
    })
  }
}
function hidePreview() {
  const tip = $('#tip')
  if (!tip || tip.hidden) return
  tip.hidden = true
  illuminate(selected)
}
function inspectNode(id, { scroll = true } = {}) {
  hidePreview()
  walk = null
  selected = id === root ? null : id
  if (!selected) isolated = false
  if (selected && tier(selected) > depth) {
    depth = tier(selected)
    view = { z: 1, x: 0, y: 0 }
    setDiagram()
  }
  if (listMode) tableView()
  updateStats()
  illuminate(selected)
  inspector()
  if (expanded) setDiagram()
  rememberRoute()
  if (scroll && isMobile() && selected)
    $('#inspector').scrollIntoView({ block: 'nearest', behavior: reduced() ? 'instant' : 'smooth' })
}
function setLevel(d) {
  if (depth === d && walk == null) return
  walk = null
  depth = d
  view = { z: 1, x: 0, y: 0 }
  if (selected && tier(selected) > d) {
    selected = null
    isolated = false
  }
  setDiagram()
  inspector()
  $('#plot').classList.remove('reveal')
  void $('#plot').offsetWidth
  $('#plot').classList.add('reveal')
  rememberRoute()
}
function isolate() {
  isolated = !isolated
  if (!selected) isolated = false
  if (listMode) tableView()
  illuminate(selected)
  inspector()
  updateStats()
  rememberRoute()
}
function detailPanel(id) {
  const d = tier(id),
    caseData = cases[active]
  const [name, info, sym] = network().nodes[id]
  const paths = pathsToRoot(id)
  const upstream = inputs(id)
  const path = paths[0],
    alt = outputs(id).slice(1)
  const crumbs = paths
    .map(
      (route, k) =>
        '<div class="chain">' +
        route
          .map(
            (target, j) =>
              '<button style="--accent:' +
              color(target) +
              '" onclick="inspectNode(\'' +
              target +
              '\')">' +
              (j ? '<span class="trunk"></span>' : '') +
              '<span class="pathDot"></span><span class="pathText">' +
              esc(label(target)) +
              '</span><span class="pathTier">' +
              (tier(target) ? 'L' + tier(target) : 'Core') +
              '</span></button>',
          )
          .join('') +
        (k ? '<p>' + alt[k - 1][2] + '</p>' : '') +
        '</div>',
    )
    .join('')
  return (
    '<section class="inspectorCard details" style="--node:' +
    color(id) +
    ';--ink:' +
    color(id, true) +
    '">' +
    '<div class="row"><button class="link back" onclick="inspectNode(\'root\')">' +
    icon('arrow-left') +
    caseData.title +
    '</button>' +
    iconBtn('x', 'Close details', "inspectNode('root')", 'push') +
    '</div>' +
    '<div class="nodeBadge">' +
    icon(sym || (d === 2 ? 'git-merge' : 'circle-dot')) +
    'Level ' +
    d +
    ' · ' +
    tiers[d] +
    '</div>' +
    '<h2>' +
    esc(name) +
    '</h2><p>' +
    info +
    '</p>' +
    graphNoteButton(id) +
    resumeFigureButton() +
    '<div class="pathArea"><div class="row"><h4>' +
    (paths.length > 1 ? 'Paths to the problem' : 'Path to the problem') +
    '</h4><span class="count push">' +
    paths.length +
    '</span></div>' +
    crumbs +
    '<button class="stretch secondary isolate" onclick="isolate()">' +
    icon(isolated ? 'eye' : 'focus') +
    (isolated ? 'Show full map' : 'Isolate ' + (paths.length === 1 ? 'path' : 'paths')) +
    '</button></div>' +
    (upstream.length
      ? '<div class="moreFactors"><h4>Upstream factors</h4>' +
        upstream
          .map(
            ([a, b, why]) =>
              '<button class="row factorLink" onclick="inspectNode(\'' +
              a +
              '\')" style="--accent:' +
              color(a) +
              '"><span class="pathDot"></span>' +
              esc(label(a)) +
              icon('chevron-right', 'style="margin-left:auto"') +
              '</button>',
          )
          .join('') +
        '</div>'
      : '') +
    '<button class="primary stretch" onclick="openCase(active,lensAt.bottlenecks)">Explore bottlenecks ' +
    icon('arrow-right') +
    '</button><button class="link stretch summaryLink" onclick="openCase(active,lensAt.end)">' +
    icon('lightbulb') +
    'View conclusion</button></section>'
  )
}
function tableView() {
  const filter = isolated && selected ? trace(selected) : null
  const html = [1, 2, 3]
    .slice(0, depth)
    .map((d) => {
      const keys = Object.keys(network().nodes).filter(
        (k) => k.length === d && (!filter || filter.keys.has(k)),
      )
      return (
        '<section class="tableLevel"><div class="row listTitle"><span class="tiny">Level ' +
        d +
        '</span><h3>' +
        tierPlural[d] +
        '</h3><span class="count">' +
        keys.length +
        '</span></div>' +
        keys
          .map(
            (id) =>
              '<button class="tableRow ' +
              (selected === id ? 'marked' : '') +
              '" style="--accent:' +
              color(id) +
              '" onclick="inspectNode(\'' +
              id +
              '\')"><span class="pathDot"></span><b>' +
              esc(label(id)) +
              '</b>' +
              icon('arrow-right') +
              '<span>' +
              outputs(id)
                .map(([, b]) => esc(label(b)))
                .join(' · ') +
              '</span>' +
              icon('chevron-right') +
              '</button>',
          )
          .join('') +
        '</section>'
      )
    })
    .join('')
  const prev = $('#tableView').scrollTop
  $('#tableView').innerHTML = html
  $('#tableView').scrollTop = prev
}
function transformDiagram() {
  const el = $('#viewport')
  if (!el) return
  const { clientWidth: w, clientHeight: h } = $('#mapView')
  const limx = w * (0.28 + Math.max(0, view.z - 1) / 2),
    limy = h * (0.28 + Math.max(0, view.z - 1) / 2)
  view.x = Math.min(limx, Math.max(-limx, view.x))
  view.y = Math.min(limy, Math.max(-limy, view.y))
  $('#mapView').classList.toggle('zoomed', view.z > 1.02)
  el.setAttribute('transform', 'translate(' + round(view.x) + ' ' + round(view.y) + ') scale(' + view.z + ')')
  $('#scaleBtn').textContent = Math.round(100 * view.z) + '%'
  $('.zoom button:first-child').disabled = view.z <= 0.62
  $('.zoom button:last-child').disabled = view.z >= 3.5
}
function zoomBy(factor, x = 0, y = 0) {
  const z = Math.max(0.62, Math.min(3.5, view.z * factor)),
    r = z / view.z
  view = { x: x + (view.x - x) * r, y: y + (view.y - y) * r, z }
  hidePreview()
  transformDiagram()
}
function fit() {
  view = { z: 1, x: 0, y: 0 }
  if (!listMode) {
    hidePreview()
    setDiagram()
  }
}
function bindMap() {
  const field = $('#mapView')
  const activePointers = new Map()
  let dragged = false,
    start = null,
    over = null
  const position = (e) => [e.clientX, e.clientY]
  const span = (points) => Math.hypot(points[0][0] - points[1][0], points[0][1] - points[1][1]) || 1
  const midpoint = (points) => [(points[0][0] + points[1][0]) / 2, (points[0][1] + points[1][1]) / 2]
  function local([x, y]) {
    const r = field.getBoundingClientRect()
    return [x - r.left - r.width / 2, y - r.top - r.height / 2]
  }
  field.addEventListener(
    'wheel',
    (e) => {
      if (e.ctrlKey || !isMobile()) {
        e.preventDefault()
        zoomBy(Math.exp(-Math.max(-180, Math.min(e.deltaY, 180)) * 0.0018), ...local(position(e)))
      }
    },
    { passive: false },
  )
  field.onpointerdown = (e) => {
    if (e.button !== 0) return
    if (!activePointers.size) {
      const id =
        e.target.closest('.factor')?.dataset.node ||
        e.target.closest('.river .edge')?.dataset.key.split('-')[0]
      start = { id, x: e.clientX, y: e.clientY }
      dragged = false
    } else dragged = true
    activePointers.set(e.pointerId, position(e))
    field.setPointerCapture(e.pointerId)
    hidePreview()
  }
  field.onpointermove = (e) => {
    if (!activePointers.has(e.pointerId)) {
      if (e.pointerType !== 'mouse') return
      const factor = e.target.closest('.factor,.river .edge')
      if (factor !== over) {
        over = factor
        if (factor) previewFactor(factor, e.clientX, e.clientY)
        else hidePreview()
      }
      return
    }
    if (!start) return
    const before = [...activePointers.values()]
    const [x, y] = activePointers.get(e.pointerId)
    if (Math.hypot(start.x - e.clientX, start.y - e.clientY) > 5) dragged = true
    if (dragged) {
      field.classList.add('dragging')
      if (activePointers.size === 2) {
        activePointers.set(e.pointerId, position(e))
        const after = [...activePointers.values()],
          mid = midpoint(before),
          next = midpoint(after)
        zoomBy(span(after) / span(before), ...local(mid))
        view.x += next[0] - mid[0]
        view.y += next[1] - mid[1]
      } else {
        view.x += e.clientX - x
        view.y += e.clientY - y
      }
      transformDiagram()
    }
    activePointers.set(e.pointerId, position(e))
  }
  field.onpointerup = (e) => {
    if (!activePointers.delete(e.pointerId)) return
    if (!activePointers.size) {
      field.classList.remove('dragging')
      if (start && !dragged) inspectNode(start.id || root)
      start = null
      over = null
    }
  }
  field.onpointercancel = () => {
    activePointers.clear()
    field.classList.remove('dragging')
    start = null
  }
  field.onpointerleave = () => {
    over = null
    hidePreview()
  }
  field.onfocusin = (e) => {
    const factor = e.target.closest('.factor')
    if (!factor || activePointers.size) return
    const r = factor.getBoundingClientRect()
    previewFactor(factor, r.left + r.width / 2, r.top + r.height / 2)
  }
  field.onfocusout = hidePreview
  field.onkeydown = (e) => {
    const id = e.target.closest('.factor')?.dataset.node
    if (id && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault()
      inspectNode(id)
      return
    }
    if (e.key === '+' || e.key === '=') zoomBy(1.23)
    if (e.key === '-') zoomBy(1 / 1.23)
    if (e.key === '0') fit()
    if (e.key.startsWith('Arrow')) {
      e.preventDefault()
      if (e.key === 'ArrowLeft') view.x += 30
      if (e.key === 'ArrowRight') view.x -= 30
      if (e.key === 'ArrowUp') view.y += 30
      if (e.key === 'ArrowDown') view.y -= 30
      transformDiagram()
    }
  }
}
