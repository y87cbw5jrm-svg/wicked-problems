let pathEditor = { selected: 0, editing: false }
const pathKey = (text) => text.trim().replace(/\s+/g, ' ').toLowerCase()
const customPaths = (a) => (Array.isArray(a?.paths) ? a.paths : [])
function mergePaths(paths, index = 0) {
  const rings = [new Map(), new Map(), new Map()]
  const links = new Map()
  paths.forEach((path, j) => {
    let to = 'center'
    path.forEach((name, level) => {
      const key = level + '-' + pathKey(name),
        ring = rings[level]
      if (!ring.has(key)) ring.set(key, { name, key, paths: [], level: level + 1, branch: 0 })
      ring.get(key).paths.push(j)
      const edge = JSON.stringify([key, to])
      if (!links.has(edge)) links.set(edge, { from: key, to, paths: [] })
      links.get(edge).paths.push(j)
      to = key
    })
  })
  const nodes = [...rings[0].values()]
  for (let level = 0; level < 3; level++) {
    const ring = [...rings[level].values()]
    const anchor = Math.max(
      0,
      ring.findIndex((n) => n.paths.includes(index)),
    )
    ring.forEach((node, j) => {
      const driver = pathKey(paths[node.paths[0]][0])
      node.branch = nodes.findIndex((n) => pathKey(n.name) === driver)
      node.angle = -90 + (360 * (j - anchor)) / ring.length
      node.pos = at([69, 128, 187][level], node.angle)
    })
  }
  return { rings, links: [...links.values()] }
}
function customGraph(a, paths, index = 0, draft = false, still = false) {
  if (!paths.length) return ''
  const model = mergePaths(paths, index)
  const nodes = new Map([['center', { pos: [0, 0] }]])
  let defs = '',
    iconNodes = '',
    lines = ''
  const dim = index !== -1
  const boxes = [{ x: 0, y: 0, w: 140, h: 44 }]
  const positions = model.rings.flatMap((ring) => [...ring.values()])
  const labelClip = (t, len) =>
    Array.from(t).length > len
      ? Array.from(t)
          .slice(0, len - 1)
          .join('') + '…'
      : t
  model.rings.forEach((ring, k) => {
    const entries = [...ring.values()]
    defs +=
      '<circle r="' +
      [69, 128, 187][k] +
      '" fill="none" stroke="var(--rim)" stroke-width="1" stroke-dasharray="3 5"/>'
    for (const node of entries) {
      const chosen = node.paths.includes(index),
        bright = chosen || !dim
      nodes.set(node.key, node)
      const hue = palette[node.branch % 5]
      const short = labelClip(node.name, k === 0 ? 13 : 15)
      const [x, y] = node.pos
      const w = Math.min(118, widthOf(short, 12.5, 600) + 18),
        h = 26
      const enough = entries.length <= [3, 6, 9][k]
      const tx = k === 2 ? Math.max(-217 + w / 2, Math.min(217 - w / 2, x)) - x : 0
      const overlaps = boxes.some(
        (b) => Math.abs(x + tx - b.x) < (w + b.w) * 0.5 + 3 && Math.abs(y - b.y) < (h + b.h) * 0.5 + 3,
      )
      const obscures = positions.some(
        (n) =>
          n !== node && Math.abs(x + tx - n.pos[0]) < w * 0.5 + 8 && Math.abs(y - n.pos[1]) < h * 0.5 + 8,
      )
      const visible = chosen || (enough && !overlaps && !obscures)
      if (visible) boxes.push({ x: x + tx, y, w, h })
      const squeeze =
        widthOf(short, 12.5, 600) > w - 10
          ? ' textLength="' + (w - 10) + '" lengthAdjust="spacingAndGlyphs"'
          : ''
      const idx = node.paths[(node.paths.indexOf(index) + 1) % node.paths.length]
      const attr =
        still || draft
          ? ''
          : ' tabindex="0" role="button" aria-label="' +
            esc(node.name) +
            ' level ' +
            node.level +
            '" onclick="selectCustom(' +
            idx +
            ')" onkeydown="if([&quot;Enter&quot;,&quot; &quot;].includes(event.key)){event.preventDefault();selectCustom(' +
            idx +
            ')}"'
      iconNodes +=
        '<g transform="translate(' +
        x +
        ' ' +
        y +
        ')" opacity="' +
        (bright ? 1 : 0.76) +
        '"' +
        attr +
        '><title>' +
        esc(node.name) +
        '</title>' +
        '<circle r="' +
        (chosen ? 11 : 9) +
        '" stroke="var(--card)" stroke-width="3" fill="' +
        tone(hue) +
        '"/>' +
        (visible
          ? '<g transform="translate(' +
            tx +
            ' 0)"><rect x="' +
            -w / 2 +
            '" y="-13" width="' +
            w +
            '" height="26" rx="8" fill="' +
            (chosen ? tone(hue) : 'var(--card)') +
            '" stroke="' +
            tone(hue, 'l') +
            '" stroke-width="1.2"/><text y="4.3" font-size="12.5" font-weight="600" text-anchor="middle" fill="' +
            (chosen ? '#0b0b0f' : 'var(--ink)') +
            '"' +
            squeeze +
            '>' +
            esc(short) +
            '</text></g>'
          : '') +
        '</g>'
    }
  })
  for (const edge of model.links) {
    const from = nodes.get(edge.from),
      to = nodes.get(edge.to),
      chosen = edge.paths.includes(index),
      x = from.pos[0],
      y = from.pos[1],
      xx = to.pos[0],
      yy = to.pos[1]
    const control = [(x + xx) * 0.5 + (y - yy) * 0.13, (y + yy) * 0.5 + (xx - x) * 0.13]
    lines +=
      '<path d="M' +
      from.pos +
      'Q' +
      control +
      ' ' +
      to.pos +
      '" fill="none" stroke="' +
      (chosen && dim ? 'var(--wire)' : tone(palette[from.branch % 5], 'l')) +
      '" stroke-width="' +
      (chosen ? 2.8 : 1.75) +
      '" opacity="' +
      (chosen ? 1 : 0.4) +
      '" ' +
      (chosen && !still ? 'class="flowLine" stroke-dasharray="5 4"' : '') +
      '/>'
  }
  const shortTitle = labelClip(a.title, 17)
  const squeezeRoot =
    widthOf(shortTitle, 13, 600) > 119 ? ' textLength="119" lengthAdjust="spacingAndGlyphs"' : ''
  return (
    '<svg viewBox="-224 -220 448 440" class="userGraph" role="group" aria-label="Your dependency map">' +
    defs +
    lines +
    iconNodes +
    '<rect fill="var(--ink)" x="-67" y="-19" width="134" height="38" rx="13" stroke="var(--card)" stroke-width="3"/><text y="4.5" text-anchor="middle" font-weight="600" fill="var(--bg)" font-size="13"' +
    squeezeRoot +
    '>' +
    esc(shortTitle) +
    '</text></svg>'
  )
}
function customMap(select = 0, edit = false) {
  const paths = customPaths(current)
  pathEditor = { selected: select, editing: edit || paths.length === 0 }
  const draft = pathEditor.editing
  const title = select >= paths.length ? 'Add a path' : 'Edit path'
  const route = paths[select] || ['', '', '']
  const chosen = paths[Math.min(select, paths.length - 1)]
  const form =
    '<form id="pathForm"><h3>' +
    title +
    '</h3><p>Work outward from your problem. Reuse a name on the same level to connect two paths.</p>' +
    [
      'What directly drives the problem?',
      'What condition sustains that driver?',
      'What puts pressure on that condition?',
    ]
      .map(
        (ph, j) =>
          '<label class="field">' +
          (j + 1) +
          ' · ' +
          tiers[j + 1] +
          '<input autocomplete="off" name="p' +
          j +
          '" maxlength="55" placeholder="' +
          ph +
          '" value="' +
          esc(route[j]) +
          '" required></label>',
      )
      .join('') +
    '<div class="row">' +
    (paths.length
      ? '<button class="secondary" type="button" onclick="customMap(' +
        Math.min(select, paths.length - 1) +
        ')">Cancel</button>'
      : '') +
    '<button class="primary push">Save path ' +
    icon('check') +
    '</button></div><p id="pathError" role="alert"></p></form>'
  const side = paths.length
    ? '<div class="myPathInfo"><div class="row"><h3>Saved paths</h3><span class="count">' +
      paths.length +
      '</span><button class="link push" onclick="customMap(' +
      paths.length +
      ',true)">' +
      icon('plus') +
      'Add path</button></div>' +
      '<div class="personalPathList">' +
      paths
        .map(
          (path, j) =>
            '<button class="' +
            (select === j ? 'picked' : '') +
            '" onclick="selectCustom(' +
            j +
            ')">' +
            esc([...path].reverse().join(' → ')) +
            '</button>',
        )
        .join('') +
      '</div>' +
      '<div class="row"><button class="link" onclick="customMap(pathEditor.selected,true)">' +
      icon('pencil') +
      'Edit path</button><button class="link remove push" onclick="removePath(pathEditor.selected)">' +
      icon('trash-2') +
      'Remove</button></div>' +
      '<div class="divline"></div><button class="primary stretch" onclick="modal.close()">Done</button></div>'
    : ''
  dialog(
    'Map dependencies',
    '<div class="editMap"><div class="userViz"><div id="userSvg">' +
      (draft ? '' : customGraph(current, paths, select)) +
      '</div><p class="userRoute">' +
      (draft ? 'Live preview' : esc([...chosen].reverse().concat(current.title).join(' → '))) +
      '</p></div>' +
      (draft ? form : side) +
      '</div>',
    true,
  )
  modal.classList.add('pathDialog')
  if (draft) {
    const target = $('#pathForm')
    const values = () => [...target.querySelectorAll('input')].map((e) => e.value.trim())
    const preview = () => {
      const next = [...paths]
      next[select] = values().map((t, j) => t || ['Driver', 'Condition', 'Pressure'][j])
      $('#userSvg').innerHTML = customGraph(current, next, select, true)
    }
    preview()
    target.oninput = preview
    target.onsubmit = (e) => {
      e.preventDefault()
      const path = values()
      if (path.some((t) => !t)) {
        $('#pathError').textContent = 'Enter a factor for each level.'
        return
      }
      if (new Set(path.map(pathKey)).size !== 3) {
        $('#pathError').textContent = 'Use a different factor at each level.'
        return
      }
      if (
        paths.some(
          (existing, j) => j !== select && existing.every((t, k) => pathKey(t) === pathKey(path[k])),
        )
      ) {
        $('#pathError').textContent = 'This path is already saved.'
        return
      }
      const updated = [...paths]
      updated[select] = path
      current.paths = updated
      saveWork()
      renderWork()
      customMap(select)
    }
  }
}
function selectCustom(n) {
  pathEditor.selected = n
  const ps = customPaths(current)
  $$('.personalPathList button').forEach((btn, j) => btn.classList.toggle('picked', j === n))
  $('#userSvg').innerHTML = customGraph(current, ps, n)
  $('.userRoute').textContent = [...ps[n]].reverse().concat(current.title).join(' → ')
}
function removePath(n) {
  const name = [...current.paths[n]].reverse().join(' → ')
  dialog(
    'Remove this path?',
    '<p>' +
      esc(name) +
      '</p><div class="row"><button class="secondary" onclick="customMap(' +
      n +
      ')">Keep it</button><button class="primary push" onclick="deletePath(' +
      n +
      ')">Remove</button></div>',
  )
}
function deletePath(n) {
  current.paths.splice(n, 1)
  saveWork()
  renderWork()
  if (current.paths.length) customMap()
  else modal.close()
}
function pathSynthesis(a) {
  const routes = customPaths(a)
  if (!routes.length) return null
  const { rings } = mergePaths(routes)
  const ranked = [...rings[2].values()].sort((b, c) => c.paths.length - b.paths.length)
  const strongest = ranked[0]
  if (strongest.paths.length > 1) {
    const drivers = [...new Set(strongest.paths.map((j) => routes[j][0]))]
    return [
      'A shared pressure to check',
      '“' +
        strongest.name +
        '” appears on ' +
        strongest.paths.length +
        ' of your ' +
        routes.length +
        ' paths. Check the link to ' +
        drivers.map((t) => '“' + t + '”').join(' and ') +
        ' before relying on it. Repetition in a map alone cannot establish impact.',
    ]
  }
  return [
    'A dependency to check',
    'Follow ' +
      [...routes[0]]
        .reverse()
        .map((t) => '“' + t + '”')
        .join(' → ') +
      '. Look for a case where the pressure changed but the outcome stayed the same. What interrupted the path?',
  ]
}
function routeReview(a) {
  if (!customPaths(a).length) return ''
  return (
    '<details class="notes"><summary>' +
    icon('orbit') +
    'Your dependency map' +
    icon('chevron-down') +
    '</summary><div class="smallPreview">' +
    customGraph(a, a.paths, 0, true, true) +
    '</div><button class="secondary stretch" onclick="customMap()">Explore and edit paths ' +
    icon('arrow-up-right') +
    '</button></details>'
  )
}
