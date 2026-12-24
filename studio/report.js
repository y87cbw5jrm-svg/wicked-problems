const blank = (title, context = '') => ({
  title,
  context,
  step: 0,
  answers: Array(3 * lenses.length).fill(''),
  verified: false,
})
const newCase = (n) => ({
  ...blank(cases[n].title, cases[n].context),
  caseId: n,
  edition: caseRevision,
  answers: [...cases[n].answers],
})
let store = { items: [], index: 0 }
try {
  const saved = JSON.parse(localStorage.getItem('parallax1'))
  if (saved && Array.isArray(saved.items)) {
    saved.items.forEach((item) => mergeEdition(addMinorityNotes(item)))
    store = saved
  }
} catch {}
let current = store.items[store.index] || null,
  writing = false,
  volatile = false
const lensComplete = (a, n) => a.answers.slice(n * 3, n * 3 + 3).every((t) => t.trim())
const lensCount = (a) => lenses.filter((l, n) => lensComplete(a, n)).length
function saveWork() {
  try {
    localStorage.setItem('parallax1', JSON.stringify(store))
    volatile = false
  } catch {
    volatile = true
  }
  const signal = $('.saveState')
  if (signal) signal.innerHTML = volatile ? 'Export to save' : icon('check') + 'Saved locally'
}
function library() {
  dialog(
    'My analyses',
    '<p>Work saved in this browser. You can return to any lens or read the conclusion.</p>' +
      (store.items.length
        ? store.items
            .map(
              (a, j) =>
                '<div class="row bookRow"><button class="navrow flex" onclick="resume(' +
                j +
                ')">' +
                (a.caseId != null ? caseBadge(a.caseId) : tile('file-text', 'var(--you)')) +
                '<span>' +
                esc(a.title) +
                '<small>' +
                lensCount(a) +
                ' of ' +
                lenses.length +
                ' lenses · ' +
                (lenses[a.step]?.[1] || 'Conclusion') +
                '</small></span></button>' +
                iconBtn('pencil', 'Edit title and context', 'editWork(' + j + ')') +
                iconBtn('trash-2', 'Remove from this browser', 'removeWork(' + j + ')') +
                '</div>',
            )
            .join('')
        : '<p class="noWork">Open a case from the atlas or create your own to get started.</p>') +
      '<div class="divline"></div><button class="navrow" onclick="sampleWork()">' +
      icon('book-open') +
      'Worked example · Housing approvals</button><button class="primary stretch" onclick="editWork()">' +
      icon('plus') +
      'New analysis</button>',
  )
}
function removeWork(j) {
  dialog(
    'Remove this analysis?',
    '<p>This removes <b>' +
      esc(store.items[j].title) +
      '</b> and your edits from this browser. The original atlas case will still be available.</p><div class="row"><button class="secondary" onclick="library()">Keep it</button><button class="primary push" onclick="confirmRemove(' +
      j +
      ')">Remove</button></div>',
  )
}
function confirmRemove(j) {
  const wasCurrent = store.items[j] === current
  store.items.splice(j, 1)
  store.index = Math.max(0, store.items.indexOf(current))
  if (wasCurrent) {
    current = null
    if (mode === 'work') atlas(active)
  }
  saveWork()
  if (mode === 'map') {
    setDiagram()
    inspector()
  }
  library()
}
function sampleWork() {
  let idx = store.items.findIndex((i) => i.example)
  if (idx === -1) {
    const row = {
      ...blank('Housing approvals · Example', 'An illustrative case with fictional observations and costs.'),
      answers: lenses.flatMap((l) => l.slice(5).map((q) => q[2])),
      example: true,
    }
    idx = store.items.push(row) - 1
  }
  resume(idx)
}
function editWork(idx = -1) {
  const item = store.items[idx] || blank('')
  dialog(
    idx === -1 ? 'New analysis' : 'Edit problem',
    '<form id="problemForm"><label class="field">Problem title<input name="problem" required maxlength="110" autocomplete="off" placeholder="What are you investigating?" value="' +
      esc(item.title) +
      '"></label><label class="field">Context <span>(optional)</span><textarea name="context" rows="4" placeholder="Who is affected? What makes this difficult?">' +
      esc(item.context) +
      '</textarea></label><p class="small">' +
      (item.caseId != null
        ? 'The original atlas map and case conclusion stay connected to this analysis.'
        : `The ${lensWord} lenses guide your inquiry. Your answers will form the basis of the closing assessment.`) +
      '</p><button class="primary stretch">' +
      (idx === -1 ? 'Start analysis' : 'Save changes') +
      icon('arrow-right') +
      '</button></form>',
  )
  const field = $('#problemForm input')
  field.focus()
  $('#problemForm').onsubmit = (e) => {
    e.preventDefault()
    if (!field.value.trim()) {
      field.value = ''
      field.reportValidity()
      return
    }
    const changed = item.context !== $('#problemForm textarea').value.trim()
    item.title = field.value.trim()
    item.context = $('#problemForm textarea').value.trim()
    if (changed) item.verified = false
    if (idx === -1) idx = store.items.push(item) - 1
    resume(idx)
  }
}
function openCase(n, step, hypothesis) {
  let j = store.items.findIndex((item) => item.caseId === n)
  if (j === -1) j = store.items.push(newCase(n)) - 1
  if (step !== undefined) store.items[j].step = step
  if ([0, 1, 2, 3].includes(hypothesis)) store.items[j].hypothesis = hypothesis
  if (selected && n === active) store.items[j].traced = selected
  resume(j)
}
function resume(j) {
  if (!store.items[j]) {
    atlas()
    return
  }
  readingBookmark = null
  current = store.items[j]
  store.index = j
  if (current.caseId != null && current.caseId !== active) {
    active = current.caseId
    selected = null
    isolated = false
    listMode = false
    depth = 3
    view = { z: 1, x: 0, y: 0 }
  }
  modal.close()
  mode = 'work'
  expanded = false
  header()
  goStep(current.step)
}
function returnToMap() {
  mode = 'map'
  modal.close()
  header()
  renderMap()
  rememberRoute()
}
function goStep(step) {
  if (!current) return
  current.step = Math.max(0, Math.min(lensAt.end, Number(step) || 0))
  resetLens()
  writing = current.step < lensAt.end && !lensComplete(current, current.step)
  renderWork()
  saveWork()
  rememberRoute()
  window.scrollTo(0, 0)
}
// Ten steps as stations on the red line: the lenses, each in the color of the finding it feeds, and your decision.
const stepHue = (j) =>
  j === lensAt.end ? 'var(--you)' : `var(--${findings.find(([, , keys]) => keys.includes(lensKeys[j]))[1]})`
const stationWire = (j, later) =>
  `<svg class="wire ${later ? 'later' : ''}" viewBox="0 0 18 24" aria-hidden="true"><path d="${j % 2 ? 'M0 0h2a7 7 0 0 1 7 7v10a7 7 0 0 0 7 7h2' : 'M0 24h2a7 7 0 0 0 7-7V7a7 7 0 0 1 7-7h2'}"/><circle cx="0" cy="${j % 2 ? 0 : 24}" r="3.5"/><circle cx="18" cy="${j % 2 ? 24 : 0}" r="3.5"/></svg>`
function stations(item, strip = false) {
  const own = item.caseId == null
  return [...lenses, ['lightbulb', 'Conclusion']]
    .map(([sym, name], j) => {
      const open = j < lensAt.end && !lensComplete(item, j),
        done = own && j < lensAt.end && !open
      return `<button class="lensItem ${j === item.step ? 'here' : ''} ${open ? 'open' : ''}" ${j === item.step ? 'aria-current="step"' : ''} onclick="goStep(${j})">${strip && j ? stationWire(j, j > item.step) : ''}<span class="tile" style="--tone:${stepHue(j)}">${icon(sym)}${done ? '<span class="tick">' + icon('check') + '</span>' : ''}</span><span class="stepName">${name}</span>${own && j < lensAt.end ? '<span class="stepState">' + (done ? 'Answered' : 'Open') + '</span>' : ''}</button>`
    })
    .join('')
}
function stepChooser() {
  dialog('Analysis lenses', '<div class="stepList">' + stations(current) + '</div>')
}
// Where you are, in the bar that stays in view.
function stepPlace(item) {
  const n = item.step,
    done = lensCount(item) + ' of ' + lenses.length + ' answered'
  return (
    '<b>' +
    (n === lensAt.end ? 'Conclusion' : lenses[n][1]) +
    '</b><span>' +
    (item.caseId == null ? done : n === lensAt.end ? 'Your decision' : 'Lens ' + (n + 1) + ' of ' + lenses.length) +
    '</span>'
  )
}
function renderWork() {
  const item = current,
    n = item.step,
    c = cases[item.caseId],
    before = $('.lensList')?.scrollLeft
  document.title = (n === lensAt.end ? 'Conclusion' : lenses[n][1]) + ' · ' + item.title + ' · Wicked Problems'
  $('#workspace').innerHTML =
    '<div class="reportPage"><div class="row mobileStep"><button class="link" onclick="returnToMap()">' +
    icon('arrow-left') +
    'Atlas</button><button class="secondary push" onclick="stepChooser()">All steps' +
    icon('chevron-down') +
    '</button></div>' +
    '<div class="row caseBar"><button class="link toAtlas" onclick="returnToMap()">' +
    icon('arrow-left') +
    'Atlas</button><button class="workName" title="Edit title and context" onclick="editWork(store.index)">' +
    (c ? caseBadge(item.caseId) : tile('file-text', 'var(--you)')) +
    '<span>' +
    esc(item.title) +
    '</span>' +
    icon('pencil') +
    '</button><div class="row caseTools push">' +
    (c
      ? studyButton(item.caseId) +
        '<button class="link" onclick="source(' +
        item.caseId +
        ')">' +
        icon('chart-line') +
        'Indicator</button><button class="link" onclick="connections(' +
        item.caseId +
        ')">' +
        icon('network') +
        '<span class="longer">Related problems</span><span class="shorter">Related</span></button>'
      : '<button class="link" onclick="customMap()">' +
        icon('orbit') +
        'Map dependencies</button><button class="link" onclick="editWork(store.index)">' +
        icon('pencil') +
        'Context</button>') +
    '</div></div><nav class="reportRail" aria-label="Analysis lenses"><div class="lensList">' +
    stations(item, true) +
    '</div></nav><section class="pageBody">' +
    '<div id="decisionAnnounce" class="srOnly" role="status" aria-live="polite"></div>' +
    (n === lensAt.end ? summaryView(item) : questionView(item)) +
    '<div class="reportFoot floating">' +
    (n
      ? '<button class="secondary" onclick="goStep(' +
        (n - 1) +
        ')">' +
        icon('chevron-left') +
        'Back</button>'
      : '<button class="secondary" onclick="returnToMap()">' + icon('arrow-left') + 'Atlas</button>') +
    '<div class="stepPlace">' +
    stepPlace(item) +
    '</div>' +
    (n === lensAt.end
      ? '<button class="primary" onclick="exportMenu()">' + icon('download') + '<span class="longer">Export analysis</span><span class="shorter">Export</span></button>'
      : '<button class="primary advance" onclick="goStep(' +
        (n + 1) +
        ')">' +
        (n + 1 === lensAt.end
          ? '<span class="longer">View conclusion</span><span class="shorter">Conclusion</span>'
          : 'Next lens') +
        icon('chevron-right') +
        '</button>') +
    '</div></section></div>'
  if (modal.open) modal.close()
  centerStation(before)
  mountFigure()
}
// On a narrow screen the line runs on past the edge. Bring the station you are at to the middle.
function centerStation(from) {
  const list = $('.lensList'),
    here = $('.here', list)
  if (from) list.scrollLeft = from
  list.scrollTo({
    left: here.offsetLeft - (list.clientWidth - here.offsetWidth) / 2,
    behavior: from == null || reduced() ? 'instant' : 'smooth',
  })
}
function lensInfo() {
  const l = lenses[current.step]
  const c = cases[current.caseId]
  if (c) {
    const next = current.step + 1,
      key = figureFactor(current)
    const link = key
      ? '<button class="link" onclick="modal.close();visitFactor()">' +
        icon('orbit') +
        'Examine ' +
        esc(c.network.nodes[key][0]) +
        ' on the map ' +
        icon('arrow-up-right') +
        '</button>'
      : ''
    dialog(
      l[2],
      '<p>' +
        esc(l[4]) +
        '</p><h3>' +
        esc(c.question) +
        '</h3><p>' +
        esc(c.headings[current.step]) +
        '</p>' +
        '<h3>What to check in this case</h3><p>' +
        esc(c.comparison) +
        '</p>' +
        link +
        '<div class="divline"></div><h3>' +
        (next === lensAt.end ? 'The final decision' : 'Next · ' + esc(lenses[next][1])) +
        '</h3><p>' +
        esc(next === lensAt.end ? c.issue : c.headings[next]) +
        '</p>' +
        '<div class="row">' +
        studyButton(current.caseId) +
        '<button class="primary push" onclick="goStep(' +
        next +
        ')">' +
        (next === lensAt.end ? 'View conclusion' : 'Next lens') +
        icon('chevron-right') +
        '</button></div>',
    )
    return
  }
  dialog(
    l[2],
    '<p>' +
      l[4] +
      '</p><h3>Example · Housing approvals</h3><p>' +
      l[5][2] +
      '</p><h3>' +
      esc(current.title) +
      '</h3><p>' +
      esc(current.context || 'Use this question to examine your own case.') +
      '</p>',
  )
}
function feedback(n) {
  const row = cycles[n]
  return (
    '<details class="feedback notes"><summary>' +
    icon('git-merge') +
    'Possible feedback loop' +
    icon('chevron-down') +
    '</summary><div class="flow">' +
    row
      .slice(0, 4)
      .map((s, k) => '<span>' + s + '</span>' + (k < 3 ? icon('arrow-right') : icon('rotate-ccw')))
      .join('') +
    '</div><p>' +
    row[4] +
    '</p><h4>What could challenge this explanation?</h4><p>' +
    row[5] +
    '</p></details>'
  )
}
function questionView(item) {
  const k = item.step,
    l = lenses[k],
    c = cases[item.caseId]
  return (
    '<article class="stepCard"><div class="reportHero"><span class="tile" style="--tone:' +
    stepHue(k) +
    '">' +
    icon(l[0]) +
    '</span><div class="row"><span class="kicker">Lens ' +
    (k + 1) +
    ' of ' +
    lenses.length +
    '</span><button class="link push" onclick="lensInfo()">' +
    icon('book-open') +
    'Lens guide</button></div><div class="heroHeading"><h1>' +
    l[2] +
    '</h1><p>' +
    (c ? esc(c.headings[k]) : l[3]) +
    '</p></div></div>' +
    (!c && k === 0 && item.context ? '<p class="contextLine">' + esc(item.context) + '</p>' : '') +
    '<div class="lensPair" data-stage="' +
    k +
    '">' +
    figureFrame(item) +
    '<section class="answers"><div class="row"><h3>' +
    (c ? 'Case analysis' : 'Guided inquiry') +
    '</h3>' +
    (c
      ? isChanged(item, k)
        ? '<span class="hypothesis yours">Edited by you</span>'
        : '<span class="hypothesis">Case notes</span>'
      : '') +
    '<button class="link push" onclick="toggleWriting()">' +
    icon(writing ? 'check' : 'pencil') +
    (writing ? 'Done' : 'Edit notes') +
    '</button></div>' +
    l
      .slice(5)
      .map(([q, hint], j) => {
        const idx = 3 * k + j,
          ans = item.answers[idx]
        if (c) q = c.prompts[idx]
        return (
          '<div class="answerRow ' +
          (isYours(item, idx) ? 'yours' : '') +
          '"><span class="number">' +
          (j + 1) +
          '</span><div><h4>' +
          q +
          '</h4>' +
          (writing
            ? '<textarea rows="' +
              (c ? 5 : 2) +
              '" aria-label="' +
              esc(q) +
              '" placeholder="' +
              esc(hint) +
              '" oninput="writeAnswer(' +
              idx +
              ',this.value)">' +
              esc(ans) +
              '</textarea>'
            : ans.trim()
              ? '<p class="readable">' +
                (c && ans === c.answers[idx] ? cited(ans, item.caseId) : esc(ans)) +
                '</p>'
              : '<button class="link" onclick="toggleWriting()">' + icon('plus') + 'Add an answer</button>') +
          '</div></div>'
        )
      })
      .join('') +
    (k === lensAt.tacit
      ? '<label class="confirmCheck"><input type="checkbox" id="confirmLocal" ' +
        (item.verified ? 'checked' : '') +
        ' onchange="current.verified=this.checked;saveWork();drawFigure()"><span>I’ve checked the local details with affected people and resolved the critical gaps for a small test.</span></label>'
      : '') +
    '</section></div></article>' +
    (k === lensAt.minority ? sharePanel() : '') +
    additionalCaseMaterial(item) +
    (c && k === lensAt.lindy ? feedback(item.caseId) : '') +
    ([lensAt.tacit, lensAt.bottlenecks].includes(k) ? noteCards(item) : '') +
    (c && [lensAt.bottlenecks, lensAt.leverage].includes(k) ? mapPrompt(item) : '')
  )
}
// Your own words, as opposed to the notes that came with the case.
const isYours = (item, j) => !!item.answers[j].trim() && item.answers[j] !== cases[item.caseId]?.answers[j]
function mapPrompt(item) {
  const labels =
    item.traced && cases[item.caseId].network.nodes[item.traced] ? pathsToRoot(item.traced)[0].map(label) : []
  return (
    '<button class="mapPrompt" onclick="returnToMap()">' +
    icon('orbit') +
    '<span>' +
    (labels.length ? labels.map(esc).join(' → ') : 'Check assumptions on the dependency map') +
    '</span>' +
    icon('arrow-up-right') +
    '</button>'
  )
}
function writeAnswer(j, value) {
  current.answers[j] = value
  if (Math.floor(j / 3) === lensAt.tacit) {
    current.verified = false
    if ($('#confirmLocal')) $('#confirmLocal').checked = false
  }
  saveWork()
  const list = $('.lensList'),
    left = list.scrollLeft
  list.innerHTML = stations(current, true)
  list.scrollLeft = left
  $('.stepPlace').innerHTML = stepPlace(current)
  $$('.answerRow')[j % 3].classList.toggle('yours', isYours(current, j))
  redrawNotes()
}
function toggleWriting() {
  writing = !writing
  renderWork()
  if (writing) $('.answerRow textarea').focus()
}
const synthesisPairs = [
  ['Why might the pattern persist?', ['lindy', 2], ['selection', 1]],
  ['Do most people want this, or do a few insist on it?', ['crowds', 0], ['minority', 0]],
  ['Does independent evidence support the need for pressure?', ['crowds', 2], ['daoist', 1]],
  ['Could removing a cost also remove a useful service?', ['extraction', 0], ['selection', 2]],
  ['How might resistance shift the bottleneck?', ['extraction', 2], ['bottlenecks', 0]],
  ['Can the alternative sustain its costs?', ['bottlenecks', 1], ['leverage', 1]],
  ['Does the proposed test respect local knowledge?', ['tacit', 2], ['leverage', 2]],
].map(([question, first, second]) => [question, answerAt(...first), answerAt(...second)])
function compareNotes(a) {
  const rows = synthesisPairs.filter(([, x, y]) => a.answers[x].trim() || a.answers[y].trim())
  if (!rows.length) return ''
  return (
    '<details class="notes"><summary>' +
    icon('layers') +
    'Compare findings across lenses' +
    icon('chevron-down') +
    '</summary>' +
    rows
      .map(
        ([q, x, y]) =>
          '<h4>' +
          q +
          '</h4><div class="pairs">' +
          [x, y]
            .map((idx) => {
              const n = Math.floor(idx / 3)
              return (
                '<div><button class="link" onclick="goStep(' +
                n +
                ')">' +
                lenses[n][1] +
                icon('arrow-up-right') +
                '</button><p>' +
                cited(a.answers[idx] || lenses[n][5 + (idx % 3)][0], a.caseId) +
                '</p></div>'
              )
            })
            .join('') +
          '</div>',
      )
      .join('') +
    '</details>'
  )
}
function localStatus(item) {
  const noteCheck = noteReview(item)
  if (noteCheck) return noteCheck
  const missing = lenses.filter((l, j) => !lensComplete(item, j)).map((l) => l[1])
  if (!item.verified || !lensComplete(item, lensAt.tacit)) {
    return (
      (item.caseId != null && item.answers[answerAt('tacit', 2)].trim()
        ? item.answers[answerAt('tacit', 2)].trim()
        : 'Verify the local details with people who do the work and those affected before intervening.') +
      (missing.length ? ' Open lenses include ' + missing.join(', ') + '.' : '')
    )
  }
  if (missing.length)
    return 'Open questions remain in ' + missing.join(', ') + '. Address these before committing resources.'
  return 'You marked the local review complete. Keep the trial reversible and agree on a stop condition with the people affected.'
}
function conclusionFor(item) {
  const c = cases[item.caseId]
  const t = (i) => item.answers[i].trim(),
    note = (key, j) => t(answerAt(key, j))
  const byUser = item.conclusion && item.conclusion !== c?.lead ? item.conclusion.trim() : ''
  const updated = c && item.answers.some((answer, i) => answer !== c.answers[i])
  let title,
    reason,
    points = []
  if (c) {
    const [main, why, preserve, few, change] = c.summary
    const option = decisionOption(item)
    title = option?.title || main
    reason = option?.why || why
    if (updated) {
      points.push([
        'What changed in your assessment',
        item.answers
          .map((_, i) => i)
          .filter((i) => t(i) && t(i) !== c.answers[i])
          .map(t)
          .join(' ') ||
          'You revised the case notes. Check which assumptions behind the original conclusion still hold.',
      ])
    }
    points.push(['What to preserve', preserve])
    points.push(['Where a few could decide', few])
    points.push([
      'First reversible test',
      option?.test || note('leverage', 2) || 'Choose a test with an explicit stop condition before proceeding.',
    ])
    points.push(['What would change the recommendation', option?.reverse || change])
  } else if (item.example) {
    title = 'Preserve the drainage check and test ways to reduce rework.'
    reason =
      'Permit delays raise costs, yet the hearing process can reveal risks missing from digital maps. A faster decision is worthwhile only if it preserves that local knowledge.'
    points = [
      ['What to verify', note('tacit', 2)],
      ['Where a few could decide', note('minority', 2)],
      ['What to measure', note('leverage', 1)],
      ['First reversible test', note('leverage', 2)],
    ]
  } else {
    const count = lensCount(item),
      localReady = item.verified && lensComplete(item, lensAt.tacit)
    title =
      !count && !item.answers.some((ans) => ans.trim())
        ? 'Start with evidence of what has lasted.'
        : !localReady
          ? 'Check the local risks before making a change.'
          : !note('bottlenecks', 0)
            ? 'Identify the constraint before choosing a remedy.'
            : !note('leverage', 2)
              ? 'Define a reversible test before committing resources.'
              : count < lenses.length
                ? 'Resolve the remaining questions before testing.'
                : 'Start with one reversible test at the constraint.'
    reason = !localReady
      ? 'A change could remove useful work that is easy to overlook. Confirm the local exceptions and hidden costs first.'
      : count < lenses.length
        ? 'Use the answers below to identify which assumptions still need checking.'
        : 'Compare the proposed trial with the current approach using the same time horizon and costs. Preserve a working fallback until the result is clear.'
    const parts = [
      ['What keeps the pattern in place', ['lindy', 2], ['selection', 1]],
      ['What to preserve', ['selection', 2], ['daoist', 0]],
      ['Where a few could decide', ['minority', 0], ['minority', 2]],
      ['Evidence to check', ['crowds', 2], ['tacit', 2]],
      ['Resistance and incentives', ['extraction', 2], ['bottlenecks', 1]],
      ['Where to focus', ['bottlenecks', 0], ['daoist', 2]],
      ['Long-term cost and capacity', ['leverage', 0], ['leverage', 1]],
      ['First reversible test', ['leverage', 2]],
    ]
    for (const [name, ...from] of parts) {
      const answer = from
        .map(([key, j]) => note(key, j))
        .filter(Boolean)
        .join(' ')
      if (answer) points.push([name, answer])
    }
    if (!points.length && item.answers.some((ans) => ans.trim()))
      points.push(['What you have established', item.answers.filter((ans) => ans.trim()).join(' ')])
  }
  const shared = pathSynthesis(item)
  if (shared) points.unshift(shared)
  if (item.scenario) {
    const outcome = computeScenario(item)
    const caution =
      outcome.net > 0
        ? 'Check service quality and who bears the upfront cost before relying on those savings.'
        : 'Check which benefits could justify the cost. The model covers spending alone.'
    points.push(['Your cost scenario', costText(item) + ' ' + sensitivity(item) + ' ' + caution])
  }
  return { title, reason, points: points.filter(([, t]) => t), updated, byUser, check: localStatus(item) }
}
// What each finding is about: worth keeping or trying, what a few hold in place, what you added, what to look at.
const pointLook = (title) =>
  title.includes('preserve')
    ? ['shield-check', 'mint']
    : title.includes('test')
      ? ['target', 'mint']
      : title.includes('few')
        ? ['anchor', 'coral']
        : title.startsWith('Your')
          ? ['scale', 'you']
          : title.startsWith('What changed')
            ? ['pencil', 'you']
            : ['compass', 'blue']
function summaryView(item) {
  const info = conclusionFor(item),
    n = item.caseId,
    c = cases[n],
    o = decisionOption(item)
  return (
    '<article class="stepCard">' +
    (c ? optionBar(item) : '') +
    '<div class="reportHero endHero"><span class="tile" style="--tone:' +
    stepHue(lensAt.end) +
    '">' +
    icon('lightbulb') +
    '</span><div class="row verdictHead"><span class="kicker">' +
    (o ? 'Conditional conclusion' : 'Conclusion') +
    '</span>' +
    (c
      ? '<button class="link reviewState push" onclick="goStep(' +
        lensAt.tacit +
        ')">' +
        icon('fingerprint') +
        (noteReview(item)
          ? 'Local evidence unresolved'
          : !item.verified || !lensComplete(item, lensAt.tacit)
            ? 'Local review pending'
            : 'Local review marked complete') +
        '</button>'
      : '') +
    '</div><div class="heroHeading"><h1>' +
    esc(info.title) +
    '</h1><p class="verdict">' +
    cited(info.reason, n) +
    '</p></div></div>' +
    (noteReview(item)
      ? '<div class="noteSignal">' + icon('circle-help') + esc(noteReview(item)) + '</div>'
      : '') +
    '<div class="lensPair conclusionPair" data-stage="' +
    lensAt.end +
    '">' +
    figureFrame(item) +
    '<section class="decision">' +
    info.points
      .map(
        ([title, text]) =>
          '<div class="point">' +
          tile(pointLook(title)[0], 'var(--' + pointLook(title)[1] + ')') +
          '<div><h3>' +
          esc(title) +
          '</h3><p class="readable">' +
          cited(text, n) +
          '</p></div></div>',
      )
      .join('') +
    '<button class="verifyNote" onclick="goStep(' +
    lensAt.tacit +
    ')">' +
    icon('fingerprint') +
    '<span><b>Local knowledge check</b>' +
    esc(noteReview(item) ? 'Review the observations and assumptions before trying a change.' : info.check) +
    '</span>' +
    icon('chevron-right') +
    '</button></section></div></article>' +
    additionalCaseMaterial(item) +
    (n != null
      ? '<button class="mapPrompt" onclick="beginWalk(' +
        n +
        ')">' +
        icon('route') +
        '<span>' +
        walkNames(n).map(esc).join(' → ') +
        '</span>' +
        icon('arrow-up-right') +
        '</button>'
      : '') +
    routeReview(item) +
    noteCards(item) +
    compareNotes(item) +
    (n != null ? feedback(n) : '') +
    '<section class="notes personal">' +
    tile('pencil', 'var(--you)') +
    '<label><h3>Your final judgment</h3><p>' +
    (n != null
      ? 'The case and the selected scenario inform the recommendation. Record where your local evidence leads you to a different decision.'
      : 'Add your decision and the evidence that would lead you to revise it.') +
    '</p>' +
    '<textarea rows="3" oninput="current.conclusion=this.value;saveWork()" placeholder="Given the evidence, I would…">' +
    esc(info.byUser) +
    '</textarea></label></section>'
  )
}
function exportTarget() {
  return mode === 'work' ? current : store.items.find((item) => item.caseId === active) || newCase(active)
}
function exportMenu() {
  const item = exportTarget(),
    idx = item.caseId
  dialog(
    'Export',
    '<p>' +
      esc(item.title) +
      '</p><button class="navrow" onclick="exportText()">' +
      icon('file-text') +
      'Analysis and conclusion · TXT</button><button class="navrow" onclick="printReport()">' +
      icon('printer') +
      'Print or save as PDF</button>' +
      (idx != null
        ? '<button class="navrow" onclick="networkCSV(' +
          idx +
          ')">' +
          icon('network') +
          'All dependencies · CSV</button><button class="navrow" onclick="dataCSV(' +
          idx +
          ')">' +
          icon('chart-line') +
          'Indicator data · CSV</button>'
        : '') +
      (mode === 'map'
        ? '<button class="navrow" onclick="saveGraphic()">' + icon('orbit') + 'Dependency map · SVG</button>'
        : '<button class="navrow" onclick="saveLens()">' +
          icon('chart-area') +
          'Current visual · SVG</button>') +
      (location.protocol.startsWith('http')
        ? '<div class="divline"></div><a class="button navrow" href="Wicked-Problems-field-guide.pdf" download>' +
          icon('book-open') +
          'Field guide · PDF</a><a class="button navrow" href="Wicked-Problems.zip" download>' +
          icon('download') +
          'Offline app and case files · ZIP</a>'
        : ''),
  )
}
function networkCSV(n) {
  const c = cases[n],
    g = c.network
  const rows = [
    ['Level', 'Factor', 'Influences', 'Mechanism'],
    ...g.links.map(([a, b, info]) => [a.length, g.nodes[a][0], b === 'root' ? c.title : g.nodes[b][0], info]),
  ]
  download(
    c.title + ' - dependencies.csv',
    '\uFEFF' +
      rows
        .map((row) => row.map((cell) => '"' + String(cell).replaceAll('"', '""') + '"').join(','))
        .join('\r\n'),
    'text/csv;charset=utf-8',
  )
}
function reportBlocks(a) {
  const b = [
    ['h1', a.title],
    ['p', a.context || 'Wicked Problems · Analysis through ' + lensWord + ' lenses'],
  ]
  const c = cases[a.caseId],
    n = a.caseId
  if (c) {
    const s = c.series,
      first = s[0],
      last = s.at(-1)
    b.push(
      ['h2', 'Global indicator'],
      [
        'p',
        c.metric +
          ' rose from ' +
          fmt(first[1], c) +
          ' in ' +
          first[0] +
          ' to ' +
          fmt(last[1], c) +
          ' in ' +
          last[0] +
          '. ' +
          limits[n],
      ],
      ['p', c.citation + '\n' + c.url],
    )
    if (last[1] < first[1]) b.at(-2)[1] = b.at(-2)[1].replace(' rose from ', ' fell from ')
    b.push(
      ['h2', 'Dependency map'],
      [
        'p',
        'Possible influences run from upstream pressures through underlying conditions and direct drivers to the central problem. The links are hypotheses for local review.',
      ],
    )
    const g = c.network.nodes
    for (const k of Object.keys(g).filter((k) => k.length === 1)) {
      b.push(['h3', g[k][0]], ['p', g[k][1]])
      for (let j = 1; j <= 3; j++) {
        const key = k + j
        b.push([
          'li',
          g[key + 'a'][0] + ' + ' + g[key + 'b'][0] + ' → ' + g[key][0] + ' → ' + g[k][0] + '. ' + g[key][1],
        ])
      }
    }
    b.push(
      ['h3', 'A path to investigate'],
      ['p', walkNames(n).join(' → ')],
      ...examples[n].slice(2).map((text) => ['p', text]),
    )
    b.push(['h3', 'Cross-branch pressures'])
    for (const [x, y, text] of c.network.links.filter(([x, y]) => y !== root && x[0] !== y[0]))
      b.push(['li', g[x][0] + ' → ' + g[y][0] + '. ' + text])
    b.push(
      ['h2', 'Possible feedback loop'],
      ['p', cycles[n].slice(0, 4).join(' → ') + ' → ' + cycles[n][0]],
      ['p', cycles[n][4]],
      ['p', cycles[n][5]],
    )
    b.push(...evidenceBlocks(c))
    b.push(['h2', 'Related problems'])
    for (const [x, y, text] of edges.filter(([x, y]) => x === n || y === n))
      b.push(['li', cases[x === n ? y : x].title + ' — ' + text])
  }
  if (customPaths(a).length) {
    b.push(['h2', 'Dependency map'])
    for (const path of a.paths) b.push(['li', [...path].reverse().concat(a.title).join(' → ')])
  }
  for (const [j, l] of lenses.entries()) {
    b.push(['h2', j + 1 + '. ' + l[2]])
    if (c) b.push(['p', c.headings[j]])
    for (let k = 0; k < 3; k++)
      b.push(
        ['h3', c?.prompts[3 * j + k] || l[5 + k][0]],
        ['p', a.answers[3 * j + k].trim() || 'Open question'],
      )
    if (j === lensAt.minority)
      b.push(
        ['h3', 'How few is few'],
        ['p', shareText(a, false) + ' ' + evenChance(a)],
        ['p', shareAdvice.join(' ')],
        ...shareStudies.map(([who, doi, finding]) => [
          'p',
          who + ' · ' + finding + '\n' + articleURL({ doi }),
        ]),
      )
  }
  if (c) b.push(...optionBlocks(a))
  if (factorNotes(a).length) {
    b.push(['h2', 'Map evidence'])
    for (const [id, note] of factorNotes(a)) {
      b.push(['h3', noteRoute(a.caseId, id).join(' → ')], ['p', ratingFor(note.status)[1]], ['p', note.text])
      if (note.source) b.push(['p', 'Source · ' + note.source])
    }
  }
  const info = conclusionFor(a)
  b.push(['h2', 'Conclusion'], ['h3', info.title], ['p', info.reason])
  for (const [title, point] of info.points) b.push(['h3', title], ['p', point])
  b.push(['h3', 'Local knowledge check'], ['p', info.check])
  if (info.byUser) b.push(['h3', 'Your final judgment'], ['p', info.byUser])
  return b
}
const txtReport = (a) =>
  reportBlocks(a)
    .map(([tag, text]) => (tag === 'li' ? '• ' : '') + text)
    .join('\n\n')
function exportText() {
  const a = exportTarget()
  download(a.title + '.txt', txtReport(a))
  modal.close()
}
function printReport() {
  const a = exportTarget()
  modal.close()
  $('#printSheet')?.remove()
  if (a.caseId != null) {
    const sheet = makeBook([a], false)
    document.body.append(sheet)
    window.print()
    return
  }
  const sheet = document.createElement('article')
  sheet.id = 'printSheet'
  sheet.innerHTML = reportBlocks(a)
    .map(([t, s]) => {
      const idx = t === 'h2' ? lenses.findIndex((l, i) => s === i + 1 + '. ' + l[2]) : -1
      const panel = idx >= 0 ? idx : t === 'h2' && s === 'Conclusion' ? lensAt.end : -1
      return (
        el(t, esc(s), panel >= 0 ? 'pagebreak' : '') + (panel >= 0 ? paperVisual(a, panel, 'personal') : '')
      )
    })
    .join('')
  if (customPaths(a).length) {
    const diagram = document.createElement('div')
    diagram.className = 'smallPreview'
    diagram.innerHTML = customGraph(a, a.paths, -1, true, true)
    sheet.insertBefore(diagram, sheet.children[3])
  }
  document.body.append(sheet)
  window.print()
}
function saveGraphic() {
  const frame = document.createElement('div')
  frame.innerHTML = fixedColors(flowMode ? alluvialMarkup(1050, 900) : diagramMarkup(960, 960))
  const svg = $('svg', frame),
    red = fixedColors('var(--wire)')
  svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
  svg.setAttribute('width', flowMode ? '1680' : '1440')
  svg.setAttribute('height', '1440')
  const path = selected && isolated ? trace(selected) : null
  $$('.focusRing,.innerText', svg).forEach((item) => item.remove())
  $$('.factor', svg).forEach((el) => {
    if (path && !path.keys.has(el.dataset.node)) el.remove()
    else if (selected === el.dataset.node) el.querySelector('.body')?.setAttribute('stroke', red)
  })
  $$('.edge', svg).forEach((el) => {
    if (path && !path.routes.has(el.dataset.key)) el.remove()
    el.setAttribute('opacity', el.style.getPropertyValue('--opacity'))
    el.setAttribute('stroke-width', el.style.getPropertyValue('--thickness'))
  })
  const rect = document.createElementNS(svg.namespaceURI, 'rect')
  for (const [k, v] of Object.entries({
    x: flowMode ? -525 : -480,
    y: flowMode ? -450 : -480,
    width: flowMode ? 1050 : 960,
    height: flowMode ? 900 : 960,
    fill: '#ffffff',
  }))
    rect.setAttribute(k, v)
  svg.prepend(rect)
  $('g#viewport', svg).setAttribute('font-family', "'Instrument Sans', Arial, sans-serif")
  download(
    cases[active].title + (flowMode ? ' - flow level ' : ' - orbit level ') + depth + '.svg',
    new XMLSerializer().serializeToString(svg),
    'image/svg+xml;charset=utf-8',
  )
  modal.close()
}
