const $ = (selector, parent = document) => parent.querySelector(selector)
const $$ = (selector, parent = document) => Array.from(parent.querySelectorAll(selector))
const esc = (value) =>
  String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
const icon = (name, attr = '') =>
  '<svg class="ic" aria-hidden="true" viewBox="0 0 24 24" ' + attr + '>' + shapes[name] + '</svg>'
const iconBtn = (name, label, fn, classes = '') =>
  '<button aria-label="' +
  label +
  '" title="' +
  label +
  '" class="icon ' +
  classes +
  '" onclick="' +
  fn +
  '">' +
  icon(name) +
  '</button>'
// The branch picture of a factor: a tile in the color of its branch.
const tile = (sym, tone, attr = '') =>
  `<span class="tile" ${tone ? `style="--tone:${tone}"` : ''} ${attr}>${icon(sym)}</span>`
// A drawing that leaves the page can't read the page's colors, so it takes the light ones along.
function fixedColors(markup) {
  const page = document.documentElement,
    was = page.dataset.theme,
    found = {}
  page.dataset.theme = 'light'
  const styles = getComputedStyle(page)
  const result = markup.replace(
    /var\((--[\w-]+)\)/g,
    (_, name) => (found[name] ??= styles.getPropertyValue(name).trim()),
  )
  if (was) page.dataset.theme = was
  else delete page.dataset.theme
  return result
}
const modal = $('#dialog')
const el = (tag, html, cn) => '<' + tag + ' class="' + cn + '">' + html + '</' + tag + '>'
const caseIcons = [
  'earth',
  'hand-coins',
  'wheat',
  'droplets',
  'trees',
  'zap',
  'wind',
  'house',
  'heart-pulse',
  'shower-head',
]
// Five branches, five hues. In this order, neighbors on the ring stay apart for color-blind readers too.
const palette = ['turquoise', 'orange', 'blue', 'coral', 'lilac']
const tiers = ['Focal problem', 'Direct driver', 'Underlying condition', 'Upstream pressure']
const tierPlural = ['Problem', 'Direct drivers', 'Underlying conditions', 'Upstream pressures']
const tierHelp = [
  'Select a factor to inspect how it connects to the central problem.',
  'The first ring shows five ways the problem can arise.',
  'The next ring adds conditions that shape the direct drivers.',
  'The outer ring adds pressures that can affect more than one branch.',
]
const overviewText = cases.map((c) => c.context)
let noticeTimer
function toast(message) {
  $('#notice').textContent = message
  $('#notice').classList.add('show')
  clearTimeout(noticeTimer)
  noticeTimer = setTimeout(() => $('#notice').classList.remove('show'), 2900)
}
function dialog(title, content, wide = false) {
  modal.className = wide ? 'wide' : ''
  modal.innerHTML =
    '<div class="dhead row"><h2 id="modalTitle">' +
    esc(title) +
    '</h2>' +
    iconBtn('x', 'Close', 'modal.close()', 'push') +
    '</div><div class="dbody">' +
    content +
    '</div>'
  modal.setAttribute('aria-labelledby', 'modalTitle')
  if (!modal.open) modal.showModal()
  modal.scrollTop = 0
}
function download(name, content, type = 'text/plain;charset=utf-8') {
  const url = URL.createObjectURL(new Blob([content], { type }))
  const a = document.createElement('a')
  a.href = url
  a.download = name.replace(/[\\/:*?"<>|]/g, '-')
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 4000)
}
let active = 0,
  mode = 'map',
  depth = 3,
  selected = null,
  isolated = false,
  listMode = false,
  flowMode = false,
  expanded = false,
  railClosed = false
let view = { z: 1, x: 0, y: 0 }
const isMobile = () => window.matchMedia('(max-width:760px)').matches
const compact = () => window.matchMedia('(max-width:1090px)').matches
function header() {
  $('#header').innerHTML =
    '<button class="brand" onclick="atlas(active)" aria-label="Wicked Problems home">' +
    emblem() +
    'Wicked Problems</button>' +
    '<nav aria-label="Main"><button class="' +
    (mode === 'map' ? 'current' : '') +
    '" onclick="atlas(active)">' +
    icon('orbit') +
    'Problem atlas</button><button class="' +
    (mode === 'work' ? 'current' : '') +
    '" onclick="library()">' +
    icon('folder-open') +
    'My analyses</button></nav>' +
    '<div class="row right push">' +
    (mode === 'work' ? '<span class="saveState row"></span>' : '') +
    iconBtn('circle-help', 'How it works', 'about()', 'help') +
    '<button class="secondary export" aria-label="Export" onclick="exportMenu()">' +
    icon('download') +
    '<span>Export</span></button><button class="primary new" aria-label="New analysis" onclick="editWork()">' +
    icon('plus') +
    '<span>New<span> analysis</span></span></button>' +
    iconBtn('menu', 'Navigation', 'mobileNav()', 'mobile-only') +
    '</div>'
}
function about() {
  dialog(
    'How to read the atlas',
    '<p>Each map focuses on one global problem. Follow a branch from the outside toward the center to explore a possible cause.</p>' +
      [1, 2, 3]
        .map(
          (d) =>
            '<div class="levelKey"><b>' +
            d +
            '</b><div><h4>' +
            tierPlural[d] +
            '</h4><p>' +
            tierHelp[d] +
            '</p></div></div>',
        )
        .join('') +
      '<div class="divline"></div><h3>Orbit and flow</h3><p>Color groups factors by branch. On the orbit map, size indicates level and connectivity. In Flow view, each ribbon follows paths from left to right. Width counts complete routes from the visible outer level to the central problem. A pressure can feed multiple routes. Neither size nor width measures severity.</p><p>Select a node to see its paths or record a local observation. Choose Trace a path for a guided example. Use the level controls to reveal another ring, or switch to List to read every label. Drag the canvas to pan and use the zoom buttons, wheel or pinch to explore.</p>' +
      '<button class="primary stretch" onclick="method()">Sources &amp; method ' +
      icon('arrow-right') +
      '</button>',
  )
}
function method() {
  dialog(
    'Sources & method',
    '<p>These ten cases were selected for their scale, persistence and connections with other systems. Their order does not imply a ranking.</p><h3>What is measured</h3><p>Each atlas timeline plots one world indicator from the earliest year shown through 2024. The poverty series stops in 2023 to exclude later projections. The percentage change is relative to the first value. Each chart has its own vertical scale. Hover or tap the line to inspect a year.</p>' +
      '<h3>Case evidence</h3><p>Each case follows one decision within a larger problem. Open Studies for the setting, design, finding and limit of each source. Numbers in brackets refer to that case’s study list. The charts in these lists use published results. The selected studies illustrate a focused comparison. A systematic review would require a wider search.</p><h3>What would change the decision?</h3><p>On the conclusion page, switch between the three hypothetical findings. Each gives a different action, a test and a reason to stop. The starting view assumes the cause is unresolved. Your choice is saved in this browser. Check the evidence locally before acting. Your own writing is kept separately from these authored comparisons.</p><h3>Reading the lens graphics</h3><p>The history chart uses the series linked below. The diagrams trace possible mechanisms in each case. The minority rule figure calculates the chance that a group includes at least one person who won’t bend, spread at random at a share you choose. The cost comparison uses editable example values. The conclusion groups the ' +
      lensWord +
      ' lenses by the decisions they inform.</p><h3>What is interpreted</h3><p>The maps, feedback loops and ' +
      lensWord +
      ' lenses present hypotheses about mechanisms. A line indicates a possible influence. Its width cannot tell us the size of an effect. Local decisions need independent evidence and input from affected people.</p>' +
      cases
        .map(
          (c, n) =>
            '<button class="navrow" onclick="source(' +
            n +
            ')">' +
            caseBadge(n) +
            c.title +
            icon('chevron-right', 'style="margin-left:auto"') +
            '</button>',
        )
        .join(''),
  )
}
function caseBadge(n) {
  return '<span class="tile caseBadge">' + icon(caseIcons[n]) + '</span>'
}
function mobileNav() {
  dialog(
    'Wicked Problems',
    '<button class="navrow" onclick="atlas(active)">' +
      icon('orbit') +
      'Problem atlas</button><button class="navrow" onclick="library()">' +
      icon('folder-open') +
      'My analyses</button><button class="navrow" onclick="about()">' +
      icon('circle-help') +
      'How it works</button><button class="navrow" onclick="method()">' +
      icon('book-open') +
      'Sources &amp; method</button>',
  )
}
const fmt = (v, c, unit = true) =>
  Number(v.toFixed(2)).toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 2 }) +
  (unit ? (c.unit === '%' ? '' : ' ') + c.unit : '')
function source(n = active) {
  const c = cases[n],
    s = c.series
  dialog(
    c.title + ' data',
    '<h3>' +
      c.metric +
      '</h3><p>World estimates, ' +
      s[0][0] +
      '–' +
      s.at(-1)[0] +
      '. ' +
      limits[n] +
      '</p><p>' +
      c.citation +
      '</p><div class="row"><a class="button secondary" href="' +
      c.url +
      '" target="_blank" rel="noopener">View source ' +
      icon('external-link') +
      '</a><button class="link push" onclick="dataCSV(' +
      n +
      ')">' +
      icon('download') +
      'Get CSV</button></div><div class="divline"></div><details><summary>Annual values' +
      icon('chevron-down') +
      '</summary><table><thead><tr><th>Year</th><th>Global value</th></tr></thead><tbody>' +
      s
        .slice()
        .reverse()
        .map(([yr, v]) => '<tr><td>' + yr + '</td><td>' + fmt(v, c) + '</td></tr>')
        .join('') +
      '</tbody></table></details><div class="caseLinks">' +
      studyButton(n) +
      '<button class="link" onclick="method()">Sources &amp; method ' +
      icon('arrow-right') +
      '</button></div>',
  )
}
function dataCSV(n) {
  const c = cases[n]
  download(
    c.title + ' - indicator.csv',
    'Year,"' +
      c.metric +
      ' (' +
      c.unit +
      ')",Source\n' +
      c.series.map((row) => row[0] + ',' + row[1] + ',' + c.url).join('\n'),
    'text/csv;charset=utf-8',
  )
}
function caseList() {
  return (
    '<div class="caseList">' +
    cases
      .map(
        (c, n) =>
          '<button class="caseChoice ' +
          (n === active ? 'chosen' : '') +
          '" data-index="' +
          n +
          '" aria-pressed="' +
          (n === active) +
          '" onclick="pickProblem(' +
          n +
          ')">' +
          caseBadge(n) +
          '<span>' +
          c.title +
          '</span></button>',
      )
      .join('') +
    '<p class="emptySearch small" hidden>No matching problems</p></div>'
  )
}
function problemSearch() {
  return (
    '<label class="find">' +
    icon('search') +
    '<input autocomplete="off" type="search" aria-label="Search problems" placeholder="Search problems" oninput="filterCases(this)" onkeydown="caseSearchKey(event)"><kbd>/</kbd></label>'
  )
}
function filterCases(inp) {
  const scope = inp.parentElement.nextElementSibling
  let num = 0
  $$('.caseChoice', scope).forEach((btn) => {
    const c = cases[+btn.dataset.index]
    btn.hidden = !(c.title + ' ' + c.metric).toLowerCase().includes(inp.value.trim().toLowerCase())
    if (!btn.hidden) num++
  })
  $('.emptySearch', scope).hidden = num > 0
}
function caseSearchKey(ev) {
  const el = ev.currentTarget
  if (ev.key === 'Enter' || ev.key === 'ArrowDown') {
    const first = $('.caseChoice:not([hidden])', el.parentElement.nextElementSibling)
    if (first) {
      if (ev.key === 'Enter') first.click()
      else first.focus()
    }
  } else if (ev.key === 'Escape') {
    el.value = ''
    filterCases(el)
    el.blur()
  }
}
function chooseDialog() {
  dialog('Global challenges', problemSearch() + caseList())
  if (!isMobile()) $('.find input', modal).focus()
}
function sidebar() {
  return (
    '<aside class="rail"><div class="row railHeading"><h3>Global challenges</h3><span class="count">10</span></div>' +
    problemSearch() +
    caseList() +
    '<div class="railEnd"><button onclick="method()">' +
    icon('book-open') +
    'Sources &amp; method</button><button onclick="toggleRail()">' +
    icon('panel-left') +
    'Collapse sidebar</button></div></aside>'
  )
}
const switcherLabel = () =>
  caseBadge(active) + '<span>' + cases[active].title + '</span>' + icon('chevron-down')
function mapLayout() {
  return (
    '<div class="atlas ' +
    (railClosed ? 'closed ' : '') +
    (expanded ? 'expanded ' : '') +
    (listMode ? 'showlist' : flowMode ? 'flowmap' : '') +
    '">' +
    sidebar() +
    '<section class="canvasArea"><div class="mapTop row"><button class="secondary switcher" onclick="chooseDialog()">' +
    switcherLabel() +
    '</button>' +
    '<div class="mapTitle">' +
    iconBtn('panel-left', 'Show sidebar', 'toggleRail()', 'reopen secondary') +
    '<div><div class="row"><h1>Dependency map</h1>' +
    iconBtn('info', 'How to read the map', 'about()', 'mapInfo') +
    '</div><p class="statline"></p></div></div>' +
    '<div class="row tools push"><div class="toolset levelSwitch" role="group" aria-label="Levels"><span>Levels</span>' +
    [1, 2, 3]
      .map(
        (d) =>
          '<button aria-label="Show ' +
          d +
          ' ' +
          (d === 1 ? 'level' : 'levels') +
          '" data-depth="' +
          d +
          '" title="' +
          tierPlural[d] +
          '" onclick="setLevel(' +
          d +
          ')">' +
          d +
          '</button>',
      )
      .join('') +
    '</div>' +
    '<div class="toolset viewTabs" role="group" aria-label="Map style">' +
    ['Orbit', 'Flow', 'List']
      .map((name, i) => {
        const on = (listMode ? 2 : flowMode ? 1 : 0) === i
        return `<button class="viewOption ${i === (listMode ? (flowMode ? 1 : 0) : 2) ? 'swapView' : ''}" aria-label="${name} view" title="${name} view" aria-pressed="${on}" onclick="setViewOption(${i})">${i === 1 ? flowGlyph() : icon(i === 0 ? 'orbit' : 'list')}<span>${name}</span></button>`
      })
      .join('') +
    '</div>' +
    iconBtn(
      expanded ? 'minimize-2' : 'maximize-2',
      expanded ? 'Exit expanded view' : 'Expand map',
      'expandMap()',
      'secondary fullMap',
    ) +
    '</div></div>' +
    '<div id="mapView" aria-label="Interactive dependency map" tabindex="0"><div id="plot"></div><div id="tip" role="tooltip" hidden></div></div><div id="tableView"></div>' +
    '<div class="mapFoot"><div id="colorKey" hidden></div><div class="floating"><div class="zoom">' +
    iconBtn('minus', 'Zoom out', 'zoomBy(1/1.23)') +
    '<button id="scaleBtn" title="Reset zoom and center" onclick="fit()">100%</button>' +
    iconBtn('plus', 'Zoom in', 'zoomBy(1.23)') +
    '</div>' +
    iconBtn('scan', 'Fit to view', 'fit()', 'fit') +
    '<button class="secondary hint" onclick="if(walk!=null)endWalk();else if(selected)inspectNode(&quot;root&quot;);else beginWalk()">' +
    icon('route') +
    'Trace a path</button>' +
    '<button class="primary mobileAnalysis" onclick="openCase(active,0)">' +
    icon('layers') +
    'Analysis</button>' +
    '</div></div></section>' +
    '<aside id="inspector" aria-label="Problem details"></aside></div>'
  )
}
function atlas(n = active) {
  readingBookmark = null
  modal.close()
  mode = 'map'
  walk = null
  active = n
  depth = 3
  selected = null
  isolated = false
  listMode = false
  expanded = false
  view = { z: 1, x: 0, y: 0 }
  header()
  renderMap()
  rememberRoute()
}
function renderMap() {
  $('#workspace').innerHTML = mapLayout()
  document.title = cases[active].title + ' · Wicked Problems'
  setDiagram()
  bindMap()
  inspector()
  if (expanded && (selected || walk != null)) setDiagram()
  window.scrollTo(0, 0)
}
function pickProblem(n) {
  readingBookmark = null
  if (mode !== 'map') {
    atlas(n)
    return
  }
  modal.close()
  active = n
  walk = null
  selected = null
  isolated = false
  view = { z: 1, x: 0, y: 0 }
  document.title = cases[active].title + ' · Wicked Problems'
  $('.rail .caseList').outerHTML = caseList()
  $('.rail input').value = ''
  $('.switcher').innerHTML = switcherLabel()
  setDiagram()
  inspector()
  rememberRoute()
  if (compact()) window.scrollTo(0, 0)
}
function toggleRail() {
  railClosed = !railClosed
  $('.atlas').classList.toggle('closed', railClosed)
  fit()
}
function flowGlyph() {
  return '<svg class="ic" aria-hidden="true" viewBox="0 0 24 24"><path d="M2 4H5C11 4 11 11 18 11H22M2 12H5C11 12 11 19 18 19H22M2 20H5C11 20 11 4 18 4H22" stroke-width="2.6"/></svg>'
}
function setViewOption(i) {
  if (i === (listMode ? 2 : flowMode ? 1 : 0)) return
  listMode = i === 2
  if (!listMode) flowMode = i === 1
  walk = null
  view = { x: 0, y: 0, z: 1 }
  renderMap()
  rememberRoute()
}
function toggleList() {
  walk = null
  setViewOption(listMode ? (flowMode ? 1 : 0) : 2)
}
function expandMap() {
  expanded = !expanded
  view = { z: 1, x: 0, y: 0 }
  renderMap()
}
function chart(c) {
  let s = c.series,
    vs = s.map((x) => x[1]),
    hi = Math.max(...vs),
    lo = Math.min(...vs)
  const span = hi - lo,
    w = 310,
    h = 87
  const p = s.map(([t, v], j) => [(j * w) / (s.length - 1), h - 9 - ((v - lo) / (span || 1)) * (h - 17)])
  const d = 'M' + p.map((a) => a.map((v) => +v.toFixed(2)).join(',')).join(' L')
  const s0 = s[0],
    last = s.at(-1),
    delta = (last[1] / s0[1] - 1) * 100
  return (
    '<div class="trend"><div class="row measure">' +
    c.metric +
    iconBtn('info', 'Indicator and source', 'source()', 'sourceBtn') +
    '</div>' +
    '<div class="row val"><b>' +
    fmt(last[1], c, false) +
    (c.unit === '%' ? '%' : '<span> ' + c.unit + '</span>') +
    '</b><span class="delta ' +
    (delta > 0 === [3, 4, 5, 9].includes(active) ? 'negative' : '') +
    '">' +
    icon(delta < 0 ? 'arrow-down-right' : 'arrow-up-right') +
    Math.abs(delta).toFixed(1) +
    '%</span><span class="since">since ' +
    s0[0] +
    '</span></div>' +
    '<div class="chart" role="slider" aria-label="Explore ' +
    c.metric +
    ' by year" aria-valuemin="' +
    s0[0] +
    '" aria-valuemax="' +
    last[0] +
    '" aria-valuenow="' +
    last[0] +
    '" aria-valuetext="' +
    last[0] +
    ' · ' +
    fmt(last[1], c) +
    '" tabindex="0">' +
    '<svg viewBox="0 0 310 87" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="area" x1="0" x2="0" y1="0" y2="1"><stop stop-color="var(--data)" stop-opacity=".24"/><stop offset="1" stop-color="var(--data)" stop-opacity="0"/></linearGradient></defs>' +
    [10, 42, 76]
      .map((k) => '<path d="M0 ' + k + 'H310" fill="none" stroke="var(--line)"/>')
      .join('') +
    '<path d="' +
    d +
    'L310 87H0Z" fill="url(#area)"/><path d="' +
    d +
    '" fill="none" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" stroke="var(--data)" vector-effect="non-scaling-stroke"/><path id="crosshair" stroke="var(--edge)" vector-effect="non-scaling-stroke"/></svg>' +
    '<span id="chartPoint" style="left:100%;top:' +
    (p.at(-1)[1] / h) * 100 +
    '%"></span><span id="chartTip" hidden></span></div>' +
    '<div class="row years"><span>' +
    s0[0] +
    '</span><span>' +
    s[Math.floor(s.length / 2)][0] +
    '</span><span>' +
    last[0] +
    '</span></div></div>'
  )
}
function chartControl() {
  const box = $('.chart')
  if (!box) return
  const c = cases[active],
    s = c.series,
    vs = s.map((x) => x[1]),
    hi = Math.max(...vs),
    lo = Math.min(...vs),
    last = s.length - 1
  let j = last
  function move(k, show = true) {
    j = Math.min(last, Math.max(0, k))
    const x = j / last,
      y = (78 - ((s[j][1] - lo) / (hi - lo || 1)) * 70) / 87
    const text = s[j][0] + ' · ' + fmt(s[j][1], c)
    $('#chartPoint').style.cssText = 'left:' + 100 * x + '%;top:' + 100 * y + '%'
    $('#chartTip').hidden = !show
    $('#chartTip').textContent = text
    $('#chartTip').style.left = 'clamp(0px,' + 100 * x + '% - 60px, 100% - 135px)'
    $('#chartTip').style.top = 'calc(' + y * 100 + '% - 36px)'
    $('#crosshair').setAttribute('d', show ? 'M' + 310 * x + ' 0V87' : '')
    box.setAttribute('aria-valuenow', s[j][0])
    box.setAttribute('aria-valuetext', text)
  }
  box.onpointerdown = box.onpointermove = (e) =>
    move(Math.round(((e.clientX - box.getBoundingClientRect().left) / box.clientWidth) * last))
  box.onpointerleave = box.onblur = () => move(last, false)
  box.onkeydown = (e) => {
    if (['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) {
      e.preventDefault()
      move(e.key === 'Home' ? 0 : e.key === 'End' ? last : j + (e.key === 'ArrowLeft' ? -1 : 1))
    }
  }
}
function inspector() {
  const c = cases[active],
    panel = $('#inspector')
  panel.classList.toggle('inspecting', !!selected || walk != null)
  if (walk != null) {
    panel.innerHTML = walkPanel()
    showWalkStep(walk)
    return
  }
  if (selected) {
    panel.innerHTML = detailPanel(selected)
  } else {
    panel.innerHTML =
      '<section class="inspectorCard overview">' +
      landscape(active) +
      '<div class="overviewContent"><div class="drivers" role="group" aria-label="Direct drivers">' +
      Object.entries(network().nodes)
        .filter(([id]) => tier(id) === 1)
        .map(
          ([id, [name, , sym]]) =>
            `<button class="tile" style="--tone:${color(id)}" aria-label="${esc(name)}" title="${esc(name)}" onclick="inspectNode('${id}')">${icon(sym)}</button>`,
        )
        .join('') +
      '</div><h2>' +
      c.title +
      '</h2><p class="description">' +
      overviewText[active] +
      '</p>' +
      chart(c) +
      '<div class="caseActions">' +
      resumeFigureButton() +
      '<button class="primary stretch" onclick="openCase(active,0)">Explore analysis' +
      icon('arrow-right') +
      '</button>' +
      '<div class="caseLinks">' +
      studyButton(active) +
      '<button class="link summaryLink" onclick="openCase(active,lensAt.end)">' +
      icon('lightbulb') +
      'View conclusion</button></div></div></div></section>'
    chartControl()
  }
  panel.scrollTop = 0
}
function connections(n = active) {
  const related = edges.filter(([j, k]) => j === n || k === n)
  dialog(
    'Related problems',
    '<p>These are possible connections to ' +
      cases[n].title.toLowerCase() +
      '. Open a related problem to explore its own dependencies.</p>' +
      related
        .map(([j, k, info]) => {
          const idx = j === n ? k : j
          return (
            '<button class="navrow" onclick="atlas(' +
            idx +
            ')">' +
            caseBadge(idx) +
            cases[idx].title +
            icon('arrow-up-right') +
            '</button><p>' +
            info +
            '</p>'
          )
        })
        .join(''),
  )
}
