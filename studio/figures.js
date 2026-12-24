// Every diagram is a reading of one case. Quantitative scales are reserved for
// the measured series, explicit route counts, the calculated reach of a few, or
// an editable cost scenario.
// Coral costs something or holds the problem in place, orange is where something gets stuck, blue is what you can
// observe, lilac is pressure, mint is worth keeping or trying and yellow is your decision.
const ink = {
  ground: 'var(--card)',
  solid: 'var(--ink)',
  text: 'var(--ink)',
  grey: 'var(--mut)',
  line: 'var(--line)',
  rim: 'var(--rim)',
  measured: 'var(--data)',
  turquoise: 'var(--turquoise)',
  orange: 'var(--orange)',
  blue: 'var(--blue)',
  coral: 'var(--coral)',
  lilac: 'var(--lilac)',
  mint: 'var(--mint)',
  yellow: 'var(--you)',
}
// A hue is a fill. As a thin line (l) or as text (t) it takes a darker tone, so it reads on white too.
const toned = (color, use) =>
  color.replace(/^var\((--(?:turquoise|orange|blue|coral|lilac|mint))\)$/, `var($1-${use})`)
// What stands on a fill: black on a hue, the color of the page on black.
const onFill = (fill) => (fill === ink.solid ? 'var(--bg)' : '#0b0b0f')
const figureTypes = [
  'Historical record',
  'Selection pressures',
  'Evidence paths',
  'Reach of a few',
  'Organic and forced behavior',
  'Payment flows',
  'Local knowledge',
  'Capacity and queues',
  'Cost comparison',
  'Decision paths',
]
const visualHints = [
  'Move across the timeline to inspect a year.',
  'Select a bubble to see why a practice survives and who bears its costs.',
  'Trace a repeated claim or follow an independent check.',
  'Compare the few spread out with the few kept together.',
  'Select a path to compare what continues with and without pressure.',
  'Follow the payment. Each branch is a cost to investigate.',
  'Select a person to see what they could reveal about this system.',
  'Move the constraint to see where a second queue could form.',
  'Change the assumptions to compare ten years of costs.',
  'Choose a lens to revisit the finding behind the recommendation.',
]
const scenarioStart = { initial: 120, annual: 70, carry: 0 }
// Two figures calculate something from a reader's own numbers, so they also work
// for an analysis without a case behind it.
const ownFigures = {
  minority: [
    'Can a few set the rule for everyone?',
    'The few',
    'Everyone else',
    'Groups with at least one who won’t bend',
    'person~people',
    'Another option',
    'If the few live or work together, everyone else can carry on as before.',
  ],
  leverage: [
    'When would an alternative pay for itself?',
    'Current plan',
    'Alternative',
    'Current resources',
    'Alternative costs',
  ],
}
const isTool = (step) => !!ownFigures[lensKeys[step]]
const comparisons = {
  minority: ['Spread out', 'Kept together'],
  daoist: ['Current system', 'Remove pressure'],
  bottlenecks: ['Current queue', 'Ease constraint'],
}
const inquiryLabels = [
  ['Lasting practice', 'Shocks survived', 'Staying power'],
  ['Survivors', 'Advantage', 'Useful role'],
  ['Common claim', 'Independence', 'Evidence test'],
  ['The few', 'Cost to the rest', 'Way out'],
  ['Organic action', 'Outside pressure', 'Simpler option'],
  ['Who benefits', 'Fair cost', 'Resistance'],
  ['Practitioners', 'Hidden work', 'Open questions'],
  ['Constraint', 'Incentive', 'Next queue'],
  ['Resources', 'Long-term cost', 'Pilot'],
]
let lensState = { selected: -1, alternate: false, year: null, notebook: false, wide: false }
const resetLens = () => {
  lensState = { selected: -1, alternate: false, year: null, notebook: false, wide: false }
}
const scenarioFor = (a) => ({ ...scenarioStart, ...a.scenario })
const plain = (s, cap = 24) => {
  let v = String(s || '')
    .trim()
    .replace(/\s+/g, ' ')
  if ([...v].length <= cap) return v
  const full = [...v].slice(0, cap - 1).join('')
  return (full.includes(' ') ? full.slice(0, full.lastIndexOf(' ')) : full) + '…'
}
function ftext(x, y, s, size = 16, fill = ink.text, weight = 600, anchor = 'middle', max = 1e4, attr = '') {
  const width = widthOf(s, size, weight)
  const fit = width > max ? ` textLength="${max}" lengthAdjust="spacingAndGlyphs"` : ''
  return `<text x="${round(x)}" y="${round(y)}" font-size="${size}" font-weight="${weight}" fill="${toned(fill, 't')}" text-anchor="${anchor}"${fit} ${attr}>${esc(s)}</text>`
}
// A word on its color, like the labels elsewhere in the app. x and y are where plain text would sit.
function tag(x, y, s, fill, size = 14, anchor = 'middle', max = 1e4) {
  const w = round(Math.min(widthOf(s, size, 600) + 16, max)),
    left = round(anchor === 'start' ? x : anchor === 'end' ? x - w : x - w / 2)
  return (
    fRect(left, round(y - size * 0.35 - 12), w, 24, fill, 7) +
    ftext(left + w / 2, y, s, size, onFill(fill), 600, 'middle', w - 14)
  )
}
function wrapWords(s, max, size = 16, weight = 650) {
  const words = String(s).trim().split(/\s+/),
    lines = []
  for (const word of words) {
    if (lines.length && widthOf(lines.at(-1) + ' ' + word, size, weight) <= max)
      lines[lines.length - 1] += ' ' + word
    else lines.push(word)
  }
  return lines
}
function multi(
  x,
  y,
  s,
  max,
  size = 16,
  fill = ink.text,
  weight = 650,
  anchor = 'middle',
  step = size * 1.24,
) {
  const lines = Array.isArray(s) ? s : wrapWords(s, max, size, weight)
  return lines
    .map((t, i) =>
      ftext(x, y + (i - (lines.length - 1) / 2) * step + size * 0.33, t, size, fill, weight, anchor, max),
    )
    .join('')
}
function fIcon(x, y, key, size = 24, color = ink.text) {
  return `<g stroke="${toned(color, 'l')}" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.85" transform="translate(${round(x - size / 2)} ${round(y - size / 2)}) scale(${size / 24})">${shapes[key] || ''}</g>`
}
function pathD(d, c, w = 1, o = 1, extra = '') {
  return `<path d="${d}" fill="none" stroke="${w < 5 ? toned(c, 'l') : c}" stroke-width="${w}" stroke-linecap="round" opacity="${o}" ${extra}/>`
}
function fRect(x, y, w, h, fill, r = 4, attrs = '') {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${attrs}/>`
}
function dot(x, y, r, fill, attrs = '') {
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${attrs}/>`
}
function makeDrawing(a, step, state = {}, slim = false, prefix = 'lens', staticView = false) {
  const c = cases[a.caseId],
    data = c?.figures[step] || ownFigures[lensKeys[step]] || null,
    notes = a.answers.slice(step * 3, step * 3 + 3),
    W = slim ? 420 : 720
  let H = 356,
    body = '',
    defs = '',
    serial = 0
  const marks = [],
    selected = state.selected ?? -1
  const isNotes = step < lensAt.end && ((!c && !isTool(step)) || state.notebook)
  let title = data?.[0] || '',
    readout = '',
    note = '',
    guide = visualHints[step],
    description = '',
    kind = figureTypes[step],
    chartType = 'concept',
    metrics = null
  const alt = !!state.alternate
  const add = (str) => {
    body += str
  }
  const height = (h) => {
    H = h
  }
  const describe = (obj) => {
    if (obj.guide != null) guide = obj.guide
    if (obj.kind) kind = obj.kind
    if (obj.title) title = obj.title
    if (obj.metric) metrics = obj.metric
    if (obj.readout) readout = obj.readout
    if (obj.note) note = obj.note
    if (obj.description) description = obj.description
    if (obj.type) chartType = obj.type
  }
  const grad = (col1, col2, vertical = false, alpha1 = 1, alpha2 = 1) => {
    const id = prefix + 'g' + serial++
    defs += `<linearGradient id="${id}" x1="0" x2="${vertical ? 0 : 1}" y1="0" y2="${vertical ? 1 : 0}"><stop stop-color="${col1}" stop-opacity="${alpha1}"/><stop offset="1" stop-color="${col2}" stop-opacity="${alpha2}"/></linearGradient>`
    return 'url(#' + id + ')'
  }
  const part = (name, detail, index, shade, content, options = {}) => {
    const id = marks.length
    if (!isNotes && step === lensAt.crowds && id >= 2 && id < 5) detail = c.checks[id - 2]
    if (!isNotes && step === lensAt.tacit && id < 3) detail = c.checks[id + 3]
    if (!isNotes && step === lensAt.selection && id === 3) detail = c.checks[6]
    marks.push({ name, detail, index, shade, ...options })
    if (staticView) return content
    content = content.replaceAll('</text>', '</text> ')
    const accessible = Array.from(content.matchAll(/<text[^>]*>(.*?)<\/text>/g), (r) => r[1]).join(' ')
    return `<g class="plotMark" role="button" aria-label="${accessible || esc(name)}" aria-pressed="${selected === id}" tabindex="0" data-mark="${id}" style="--shine:${toned(shade, 'l')}">${content}</g>`
  }
  const wire = (ids, content) =>
    staticView ? content : `<g class="plotWire" data-touch="${ids.join(' ')}">${content}</g>`
  const orb = (x, y, r, s, color, sym = null, size = 17) => {
    const rows = wrapWords(s, r * 1.62, size, 600),
      on = onFill(color)
    const hasIcon = sym && rows.length <= 2 && r >= 47
    return (
      dot(x, y, r + 5, 'none', 'class="rim"') +
      dot(x, y, r, color) +
      (hasIcon ? fIcon(x, y - r * 0.37, sym, Math.min(29, r * 0.43), on) : '') +
      multi(x, y + (hasIcon ? r * 0.21 : 0), rows, 1.67 * r, size, on, 600)
    )
  }
  const args = {
    a,
    step,
    c,
    data,
    notes,
    W,
    slim,
    state,
    alt,
    add,
    height,
    describe,
    grad,
    part,
    wire,
    orb,
    staticView,
    marks,
    prefix,
  }
  if (isNotes) drawInquiry(args)
  else
    [
      drawHistory,
      drawSelection,
      drawSources,
      drawMinority,
      drawDao,
      drawPayments,
      drawLocal,
      drawConstraint,
      drawCosts,
      drawConclusion,
    ][step](args)
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" class="lensPlot plot-${step}" viewBox="0 0 ${W} ${H}" role="${staticView ? 'img' : 'group'}" aria-label="${esc(title)}" font-family="'Instrument Sans', Arial, sans-serif"><title>${esc(title)}</title><desc>${esc(description || note)}</desc><defs>${defs}</defs>${body}</svg>`
  return {
    svg,
    marks,
    W,
    H,
    title,
    kind,
    step,
    isNotes,
    description,
    note,
    readout,
    guide,
    metrics,
    chartType,
  }
}
function numberLabel(value) {
  return (+value.toFixed(2)).toLocaleString('en-US', { maximumFractionDigits: 2 })
}
const isChanged = (a, s) =>
  a.caseId != null &&
  s < lensAt.end &&
  a.answers.slice(s * 3, s * 3 + 3).some((q, j) => q !== cases[a.caseId].answers[s * 3 + j])
function figureFrame(a) {
  const s = a.step,
    editable = isChanged(a, s) || (a.caseId == null && isTool(s))
  return `<figure id="currentFigure" class="lensFigure" aria-label="${esc((lenses[s]?.[1] || 'Conclusion') + ' illustration')}">
   <div class="visualHead row"><span class="visualKind"></span><div class="row plotTools push">
     ${editable ? '<button class="link switchDrawing" onclick="switchDrawing()">My notes</button>' : ''}
     ${iconBtn('download', 'Save visual as SVG', 'saveLens()') + iconBtn('maximize-2', 'Expand visual', 'expandLens()', 'enlargePlot')}
   </div></div><div class="figureBody"></div>
  </figure>`
}
function figureCaption(model, mark) {
  if (mark) {
    const href =
      mark.lens != null
        ? `<button class="link visitLens" onclick="goStep(${mark.lens})">Open lens</button>`
        : model.isNotes || (current?.caseId == null && model.chartType === 'share')
          ? `<button class="link visitLens" onclick="openAnswer(${mark.index})">Edit answer</button>`
          : ''
    return `<div class="pickedPart" style="--tint:${mark.shade}"><b>${esc(mark.name)}</b>${href}${iconBtn('x', 'Clear visual selection', 'selectMark(-1)')}</div><p>${modal.open || model.isNotes ? esc(mark.detail || 'Add a note to answer this question.') : cited(mark.detail || 'Add a note to answer this question.', current?.caseId)}</p>`
  }
  return (
    model.readout ||
    `<div class="guideLine">${icon('mouse-pointer-click')}<span>${esc(model.guide)}</span></div>`
  )
}
let plotted = null
function drawFigure(target = $('#currentFigure'), opts = {}) {
  if (!target || mode !== 'work') return
  const a = current,
    step = a.step,
    slim = target.clientWidth < 510
  const model = makeDrawing(a, step, lensState, slim, opts.prefix || 'live')
  plotted = model
  $('.visualKind', target).textContent = model.kind
  const swap = $('.switchDrawing', target)
  const back = { minority: 'Compare groups', leverage: 'Compare costs' }[lensKeys[step]] || 'Case diagram'
  if (swap) swap.textContent = lensState.notebook ? back : 'My notes'
  const selected = model.marks[lensState.selected]
  const options = comparisons[lensKeys[step]]
  let switcher =
    options && !model.isNotes
      ? `<div class="plotSwitch row" role="group" aria-label="Compare scenarios">${options.map((name, i) => `<button aria-pressed="${lensState.alternate === !!i}" onclick="changeAlternative(${i})">${name}</button>`).join('')}</div>`
      : ''
  const slider = { minority: shareSlider, leverage: costSliders }[lensKeys[step]]
  const source =
    step === lensAt.lindy && !model.isNotes
      ? `<button class="link plotSource" onclick="source(${a.caseId})">${icon('info')}Source</button>`
      : ''
  $('.figureBody', target).innerHTML =
    `<h2 class="visualTitle">${esc(model.title)}</h2>${switcher}<div class="plotPresentation">${model.svg}</div>${slider && !model.isNotes ? slider(a) : ''}<figcaption><div aria-live="polite" class="plotReading">${figureCaption(model, selected)}</div><div class="plotFoot"><span>${esc(model.note)}</span>${source}</div>${factorLinkFor(a)}</figcaption>`
  installFigureInput(target, model)
  highlightMark(target)
}
function liveFigure() {
  return $('.figureDialog[open] .lensFigure') || $('#currentFigure')
}
function highlightMark(box = liveFigure()) {
  if (!box) return
  const picked = lensState.selected,
    part = plotted?.marks[picked]
  for (const m of $$('.plotMark', box)) m.setAttribute('aria-pressed', String(+m.dataset.mark === picked))
  for (const w of $$('.plotWire', box)) {
    const relevant = !!part && w.dataset.touch.split(' ').includes(String(picked))
    w.classList.toggle('subdued', !!part && !relevant)
    w.classList.toggle('emphasize', relevant)
  }
  for (const [j, row] of $$('.answerRow').entries()) row.classList.toggle('inFocus', part?.index === j)
}
function selectMark(index, force = false) {
  const box = liveFigure()
  if (!box || !plotted) return
  lensState.selected = !force && lensState.selected === index ? -1 : index
  const mark = plotted.marks[lensState.selected]
  $('.plotReading', box).innerHTML = figureCaption(plotted, mark)
  highlightMark(box)
}
// Redraw while a slider moves. The slider itself stays in place under the finger.
function redrawPlot(box) {
  lensState.selected = -1
  const model = makeDrawing(
    current,
    current.step,
    lensState,
    box.clientWidth < 510,
    box.id === 'currentFigure' ? 'live' : 'wide',
  )
  plotted = model
  $('.plotPresentation', box).innerHTML = model.svg
  installFigureInput(box, model)
  $('.plotReading', box).innerHTML = figureCaption(model)
  $('.plotFoot span', box).textContent = model.note
  highlightMark(box)
}
function changeAlternative(index) {
  lensState.alternate = !!index
  lensState.selected = -1
  const box = liveFigure()
  drawFigure(box, { prefix: box.id === 'currentFigure' ? 'live' : 'wide' })
  $('.plotSwitch [aria-pressed=true]', box)?.focus({ preventScroll: true })
}
function switchDrawing() {
  lensState.notebook = !lensState.notebook
  lensState.selected = -1
  drawFigure(liveFigure())
}
function expandLens() {
  if (!plotted) return
  dialog(current.title, figureFrame(current).replace('id="currentFigure"', 'id="bigFigure"'))
  modal.className = 'figureDialog'
  $('.enlargePlot', modal).remove()
  drawFigure($('#bigFigure'), { prefix: 'wide' })
}
modal.addEventListener('close', () => {
  if ($('#bigFigure', modal)) {
    modal.innerHTML = ''
    modal.className = ''
    drawFigure()
  }
})
let watchFigure
function mountFigure() {
  watchFigure?.disconnect()
  const box = $('#currentFigure')
  if (!box) return
  drawFigure(box)
  if (!('ResizeObserver' in window)) return
  let prior = box.clientWidth < 510
  watchFigure = new ResizeObserver(() => {
    const next = box.clientWidth < 510
    if (next !== prior && mode === 'work' && !modal.open) {
      prior = next
      drawFigure()
    }
  })
  watchFigure.observe(box)
}
function redrawNotes() {
  if (!current || current.step === lensAt.end) return
  const s = current.step,
    box = $('#currentFigure')
  if (!box) return
  const edited = !!$('.switchDrawing', box)
  if ((isChanged(current, s) || (current.caseId == null && isTool(s))) !== edited) {
    if (!isChanged(current, s)) lensState.notebook = false
    box.outerHTML = figureFrame(current)
    mountFigure()
  } else if (current.caseId == null || lensState.notebook) drawFigure()
}
function saveLens() {
  const item = current,
    s = item.step
  const m = makeDrawing(item, s, lensState, false, 'saved', true)
  const rows = wrapWords(m.title, 694, 23, 600)
  const sub = wrapWords(m.note, 688, 14, 500)
  const picked = plotted?.marks[lensState.selected]
  let extra = picked ? picked.name + ' · ' + picked.detail : ''
  if (m.chartType === 'history') extra = cases[item.caseId].citation + ' · ' + cases[item.caseId].url
  if (m.chartType === 'cost') extra = costText(item)
  if (m.chartType === 'share') extra = m.description
  const notes = extra ? wrapWords(extra, 685, 15, 500) : []
  const top = 81 + rows.length * 26,
    h = top + m.H + 56 + sub.length * 18 + notes.length * 19
  const name = plain(item.title, 65) + '   /   ' + (lenses[s]?.[1] || 'Conclusion')
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1540" height="${h * 2}" viewBox="0 0 770 ${h}" font-family="'Instrument Sans', Arial, sans-serif">${fRect(0, 0, 770, h, ink.ground, 0)}${ftext(26, 35, 'Wicked Problems    /    ' + name, 15, ink.grey, 500, 'start', 715)}${rows.map((r, j) => ftext(26, 75 + 26 * j, r, 23, ink.text, 600, 'start', 715)).join('')}<g transform="translate(25 ${top})">${m.svg.replace('<svg ', '<svg width="720" height="' + m.H + '" ')}</g>${sub.map((r, j) => ftext(26, top + m.H + 25 + j * 18, r, 14, ink.grey, 500, 'start', 704)).join('')}${notes.map((r, j) => ftext(26, top + m.H + 33 + sub.length * 18 + j * 19, r, 15, ink.text, 500, 'start', 705)).join('')}</svg>`
  download(
    item.title + ' - ' + (lenses[s]?.[1] || 'Conclusion') + '.svg',
    fixedColors(svg),
    'image/svg+xml;charset=utf-8',
  )
  if (modal.open && !$('#bigFigure', modal)) modal.close()
}

// Lenses share the same node identifiers used by both dependency views.
let readingBookmark
function figureFactor(a) {
  const c = cases[a.caseId]
  if (!c) return null
  if (a.step === lensAt.end) return decisionOption(a) ? c.system.keys[selectedNumber(a) - 1] : examples[a.caseId][0]
  return c.factorIds[a.step]
}
function factorLinkFor(a) {
  const c = cases[a.caseId],
    key = figureFactor(a)
  if (!key) return ''
  const name = c.network.nodes[key][0]
  return `<button type="button" class="link chartMapLink" onclick="visitFactor()">${icon('orbit')}<span>View ${esc(name)} on map</span></button>`
}
function visitFactor() {
  const id = figureFactor(current)
  if (!id) return
  readingBookmark = { caseId: current.caseId, step: current.step, state: { ...lensState }, id }
  selected = id
  walk = null
  depth = 3
  isolated = current.step === lensAt.end
  listMode = false
  view = { x: 0, y: 0, z: 1 }
  returnToMap()
  if (isMobile())
    $('#inspector')?.scrollIntoView({ block: 'nearest', behavior: reduced() ? 'instant' : 'smooth' })
}
function resumeFigureButton() {
  if (!readingBookmark || readingBookmark.caseId !== active || !caseWork(active)) return ''
  const entry = lenses[readingBookmark.step] || ['lightbulb', 'conclusion']
  return `<button class="secondary stretch toFigure" onclick="backToFigure()">${icon(entry[0])}Return to ${esc(entry[1])}</button>`
}
function backToFigure() {
  const saved = readingBookmark
  if (!saved) return
  openCase(saved.caseId, saved.step)
  lensState = { ...saved.state }
  drawFigure()
  readingBookmark = null
}
function installFigureInput(box, model) {
  const svg = $('.lensPlot', box)
  if (!svg) return
  svg.onclick = (e) => {
    const mark = e.target.closest('[data-mark]'),
      wire = e.target.closest('[data-touch]')
    if (mark) selectMark(+mark.dataset.mark)
    else if (wire) {
      const routes = wire.dataset.touch.split(' ').map(Number)
      const at = routes.indexOf(lensState.selected)
      const next = at < 0 ? routes[0] : routes[(at + 1) % routes.length]
      selectMark(next)
    } else if (model.chartType !== 'history') selectMark(-1)
  }
  svg.onkeydown = (e) => {
    const m = e.target.closest('[data-mark]')
    if (e.key === 'Escape' && lensState.selected !== -1) {
      e.preventDefault()
      selectMark(-1)
      return
    }
    if (!m) return
    const curr = +m.dataset.mark
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault()
      selectMark(curr)
    }
    if (['ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
      e.preventDefault()
      const j =
        (curr + (e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1) + model.marks.length) %
        model.marks.length
      $('.plotMark[data-mark="' + j + '"]', svg)?.focus()
      selectMark(j, true)
    }
  }
  if (model.chartType === 'history') attachHistory(current, box, model)
}

function openAnswer(index) {
  if (modal.open) modal.close()
  if (!writing) {
    writing = true
    renderWork()
  }
  const field = $$('.answerRow textarea')[index]
  if (!field) return
  field.focus({ preventScroll: true })
  field.scrollIntoView({ block: 'center', behavior: reduced() ? 'instant' : 'smooth' })
}
