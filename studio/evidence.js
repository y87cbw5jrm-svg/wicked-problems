// The evidence, the conditional choices and readers' own observations have
// different provenance. A what-if never promotes a note to verified evidence.
const caseRevision = 4
// Work saved before the minority rule has 24 answers. Its own three go in the
// fourth place, so that every other note stays under its own question.
function addMinorityNotes(item) {
  if (!Array.isArray(item.answers) || item.answers.length !== 3 * (lenses.length - 1)) return item
  const at = answerAt('minority', 0)
  const fresh =
    cases[item.caseId]?.answers.slice(at, at + 3) ||
    lenses[lensAt.minority].slice(5).map(([, , sample]) => (item.example ? sample : ''))
  item.answers.splice(at, 0, ...fresh)
  if (item.step >= lensAt.minority) item.step += 1
  return item
}
function mergeEdition(item) {
  const c = cases[item.caseId]
  if (!c || item.edition >= caseRevision || !Array.isArray(item.answers)) return item
  if (item.context === c.previous.context) item.context = c.context
  if (item.conclusion === c.previous.lead) item.conclusion = c.lead
  item.answers = item.answers.map((text, i) => (text === c.previous.answers[i] ? c.answers[i] : text))
  item.edition = caseRevision
  return item
}
const decisionOption = (a) => cases[a.caseId]?.options?.[Number(a.hypothesis) - 1] || null
const selectedNumber = (a) => (decisionOption(a) ? Number(a.hypothesis) : 0)
const articleURL = (r) => 'https://doi.org/' + r.doi
const refTag = (r, j) => '[' + (j + 1) + '] ' + r.authors + ' · ' + r.year
function cited(text, n, printMode = false) {
  if (!cases[n]) return esc(text)
  return esc(text).replace(/\[(\d+)\]/g, (tag, i) => {
    const source = cases[n].sources[Number(i) - 1]
    if (!source) return tag
    const hint = esc('Study ' + i + ' · ' + source.authors + ' · ' + source.year + ' · ' + source.design)
    if (printMode) return `<a class="paperRef" href="${articleURL(source)}">${tag}</a>`
    return `<button type="button" class="refLink" aria-label="${hint}" title="${hint}" onclick="studyNotes(${n},${Number(i)})">${tag}</button>`
  })
}
function sourceLink(r, j) {
  return `<a class="paperLink" href="${articleURL(r)}" target="_blank" rel="noopener noreferrer">${esc(refTag(r, j))}${icon('arrow-up-right')}</a>`
}
function studyEntry(r, j, print = false) {
  return `<article class="refEntry" ${print ? '' : 'tabindex="-1" data-study="' + (j + 1) + '"'}><div class="refHead">${sourceLink(r, j)}<span>${esc(r.design)}</span></div>
    <p>${esc(r.finding)}</p><p class="limit"><strong>Limit</strong> ${esc(r.caveat)}</p>
    <div class="bibliography"><a href="${articleURL(r)}" target="_blank" rel="noopener noreferrer">${esc(r.title)}</a> · ${esc(r.journal)}
      ${r.companion ? ` · <a href="${r.companion}" target="_blank" rel="noopener noreferrer">J-PAL summary</a>` : ''}</div></article>`
}
function evidenceChart(n, print = false) {
  const c = cases[n],
    f = c.graphic,
    r = c.sources[f.which - 1]
  return `<figure class="eChart"><div class="eLabel">${icon('chart-column')}Study result · ${esc(r.year)}</div><h3>${esc(f.name)}</h3>
    <div class="eBars">${f.rows.map(([label, val], j) => `<div class="eBar"><span>${esc(label)}</span><div class="eTrack"><i style="width:${((Number(val) * 100) / f.limit).toFixed(3)}%;--eColor:${['#69bfff', '#50e2c6', '#b19afa'][j]}" aria-hidden="true"></i></div><b>${esc(val + f.unit)}</b></div>`).join('')}</div>
    <figcaption>${esc(f.caption)} ${print ? sourceLink(r, f.which - 1) : `<button type="button" class="studyCredit" onclick="studyNotes(${n},${f.which})">${esc(refTag(r, f.which - 1))}${icon('arrow-up-right')}</button>`}</figcaption></figure>`
}
function studyNotes(n, target = 0) {
  const c = cases[n]
  if (!c) return
  const reuse = modal.open && modal.classList.contains('evidenceDialog') && $('#evidence-' + n, modal)
  if (!reuse) {
    dialog(
      'Research & limits',
      `<div id="evidence-${n}"><span class="eLabel">${caseBadge(n)}${esc(c.title)}</span><h3 class="researchQuestion">${esc(c.question)}</h3><p>${esc(c.scope)}</p>
    ${evidenceChart(n)}
    <div class="refNav"><h3>${c.sources.length} sources</h3>${c.sources.map((r, j) => `<button aria-label="Go to ${esc(refTag(r, j))}" class="refJump" onclick="studyNotes(${n},${j + 1})">${j + 1}</button>`).join('')}</div>
    ${c.sources.map((r, j) => studyEntry(r, j)).join('')}
    <div class="methodTail">These studies were selected to compare mechanisms. They cover different populations, measures and periods. A result elsewhere is a reason to check a local explanation. The authors interpret the studies here. A local decision still needs local evidence.</div></div>`,
      true,
    )
    modal.classList.add('evidenceDialog')
  }
  $$('.refEntry', modal).forEach((entry) =>
    entry.classList.toggle('pointed', Number(entry.dataset.study) === Number(target)),
  )
  const section = $('.refEntry.pointed', modal)
  if (section) {
    section.focus({ preventScroll: true })
    modal.scrollTop +=
      section.getBoundingClientRect().top - $('.dhead', modal).getBoundingClientRect().bottom - 14
  } else modal.scrollTop = 0
}
function studyButton(n, cl = '') {
  return `<button class="link studyButton ${cl}" onclick="studyNotes(${n})">${icon('book-open-text')}<span>Studies</span><b>${cases[n].sources.length}</b></button>`
}
function scopePanel(n) {
  const c = cases[n]
  return `<section class="studyScope"><div><span class="eLabel">${icon('scan-search')}The decision</span><h3>${esc(c.question)}</h3></div><div><p>${esc(c.scope)}</p><button class="link" onclick="studyNotes(${n})">Read the ${c.sources.length} sources ${icon('arrow-up-right')}</button></div></section>`
}
const shareAdvice = [
  'No fixed share makes the rule work.',
  'The essay that made it popular speaks of three or four in a hundred. Studies of social conventions report larger shares that vary widely.',
  'A single refusal can be enough where going along costs the others almost nothing. Check that cost in your own case first.',
]
function sharePanel() {
  const link = (name, url) =>
    `<a class="paperLink" href="${url}" target="_blank" rel="noopener noreferrer">${esc(name)}${icon('arrow-up-right')}</a>`
  return `<section class="studyScope shareScope"><div><span class="eLabel">${icon('scan-search')}How few is few</span><h3>${shareAdvice[0]}</h3>${link(...shareEssay)}</div>
    <div><p>${shareAdvice.slice(1).join(' ')}</p>${shareStudies.map(([who, doi, finding]) => `<p>${link(who, articleURL({ doi }))}<br>${finding}</p>`).join('')}</div></section>`
}
function evidencePanel(n) {
  const c = cases[n],
    index = c.graphic.which - 1,
    r = c.sources[index]
  return `<section class="researchPair">${evidenceChart(n)}<div class="researchSide"><span class="eLabel">${icon('scale')}Interpretation</span>
    <h3>${esc(r.design)}</h3><p>${esc(r.finding)}</p><p class="limit"><strong>Limit</strong> ${esc(r.caveat)}</p><button class="link" onclick="studyNotes(${n})">Compare all ${c.sources.length} sources ${icon('arrow-up-right')}</button></div></section>`
}
function compareOptions() {
  const n = current.caseId,
    c = cases[n]
  dialog(
    'Compare the alternatives',
    `<h3 class="researchQuestion">${esc(c.issue)}</h3><p>${esc(c.comparison)}</p>
   <div class="compareTable">${c.options
     .map(
       (
         o,
         i,
       ) => `<section><div class="eLabel">${icon('git-branch')}${esc(o.label)}</div><p>${esc(o.observed)}</p><h3>${esc(o.title)}</h3><p>${cited(o.why, n)}</p>
    <p><strong>When to stop</strong></p><p>${esc(o.reverse)}</p><button class="link" onclick="setOption(${i + 1},true)">Explore this conclusion ${icon('arrow-right')}</button></section>`,
     )
     .join('')}</div>
    <div class="whenBoth"><h3>When several causes fit</h3><p>${esc(c.system.overlap)}</p></div>
    <button class="secondary" onclick="setOption(0,true)">${icon('rotate-ccw')}Return to the starting case</button>`,
    true,
  )
  modal.classList.add('compareDialog')
}
function optionBar(item) {
  const c = cases[item.caseId],
    n = selectedNumber(item),
    opt = decisionOption(item)
  return `<div class="optionBar"><div class="optionHead"><span class="eLabel">${icon('git-branch')}Test the conclusion</span><button class="link" onclick="compareOptions()">${icon('git-compare-arrows')}Compare all</button></div>
  <h2>${esc(c.issue)}</h2>
  <div class="optionButtons" role="group" aria-label="Explore a hypothetical finding">${['Unresolved', ...c.options.map((o) => o.label)].map((t, j) => `<button type="button" data-option="${j}" aria-pressed="${n === j}" onclick="setOption(${j})"><span aria-hidden="true">${j === 0 ? icon('circle-help') : String.fromCharCode(64 + j)}</span>${esc(t)}</button>`).join('')}</div>
  <p class="assumed">${opt ? '<strong>Assume this finding</strong> ' + esc(opt.observed) : '<strong>Evidence needed</strong> ' + esc(c.comparison)}</p>
  <details class="mixed"><summary>${icon('layers')}When several causes fit ${icon('chevron-down')}</summary><p>${esc(c.system.overlap)}</p></details>
  ${item.step === lensAt.bottlenecks ? `<button class="link jumpDecision" onclick="goStep(${lensAt.end})">${icon('lightbulb')}${opt ? 'See how this changes the conclusion' : 'Review the starting conclusion'} ${icon('arrow-right')}</button>` : ''}
  </div>`
}
function setOption(j, fromModal = false) {
  if (!current || current.caseId == null || ![0, 1, 2, 3].includes(j)) return
  const restore = window.scrollY
  current.hypothesis = j
  saveWork()
  if (fromModal || current.step === lensAt.end) {
    modal.close()
    if (fromModal) {
      goStep(lensAt.end)
      return
    }
    resetLens()
    renderWork()
    window.scrollTo(0, restore)
  } else {
    $('.optionBar').outerHTML = optionBar(current)
  }
  rememberRoute()
  $('[data-option="' + j + '"]')?.focus({ preventScroll: true })
  const o = decisionOption(current)
  const announce = $('#decisionAnnounce')
  if (announce) announce.textContent = o ? o.observed + ' ' + o.title : cases[current.caseId].summary[0]
}
function costPanel(n) {
  const c = cases[n]
  return `<section class="studyScope"><div><span class="eLabel">${icon('scale')}What to measure</span><h3>${esc(c.question)}</h3></div>
  <div><p>${esc(c.ledger)}</p><button class="link" onclick="compareOptions()">Compare the three possible findings ${icon('arrow-right')}</button></div></section>`
}
function additionalCaseMaterial(a) {
  const n = a.caseId
  if (n == null) return ''
  if (a.step === lensAt.lindy) return scopePanel(n)
  if (a.step === lensAt.crowds) return evidencePanel(n)
  if (a.step === lensAt.end) {
    const c = cases[n],
      sys = c.system,
      node = figureFactor(a)
    const route = [node, node.slice(0, 2), node[0]].map((k) => c.network.nodes[k][0])
    return (
      `<section class="studyScope atScale"><div><span class="eLabel">${icon('network')}What changes at scale</span><h3>${esc(sys.headline)}</h3></div><div><p>${esc(sys.implications)}</p>
    <button class="link linkedRoute" onclick="visitFactor()">${icon('orbit')}<span>${route.map(esc).join(' → ')}</span> ${icon('arrow-up-right')}</button></div></section>` +
      evidencePanel(n)
    )
  }
  if (a.step === lensAt.bottlenecks) return optionBar(a)
  if (a.step === lensAt.leverage) return costPanel(n)
  return ''
}
function evidenceBlocks(c) {
  const f = c.graphic
  return [
    ['h2', c.question],
    ['p', c.scope],
    ['h3', 'What changes at scale'],
    ['p', c.system.headline + ' ' + c.system.implications],
    ['h2', 'Research & limits'],
    ['h3', f.name + ' [' + f.which + ']'],
    ...f.rows.map(([k, v]) => ['li', k + ' · ' + v + f.unit]),
    ['p', f.caption],
    ...c.sources.flatMap((r, j) => [
      ['h3', refTag(r, j) + ' · ' + r.design],
      ['p', r.finding],
      ['p', 'Limit · ' + r.caveat],
      ['p', r.title + ' · ' + r.journal + '\n' + articleURL(r) + (r.companion ? '\n' + r.companion : '')],
    ]),
  ]
}
function optionBlocks(a) {
  const c = cases[a.caseId],
    o = decisionOption(a)
  return [
    ['h2', 'Comparing alternatives'],
    ['h3', c.issue],
    ['p', c.comparison],
    ['p', c.ledger],
    ...c.options.flatMap((r, i) => [
      ['h3', String.fromCharCode(65 + i) + ' · ' + r.label],
      ['p', 'If observed · ' + r.observed],
      ['p', r.title + ' ' + r.why],
      ['p', 'Test · ' + r.test],
      ['p', 'Reconsider · ' + r.reverse],
    ]),
    ['h3', 'When several causes fit'],
    ['p', c.system.overlap],
    ['h3', 'Scenario for the conclusion'],
    [
      'p',
      o
        ? 'Hypothetical finding · ' + o.observed
        : 'No local explanation selected. The starting recommendation follows.',
    ],
  ]
}
function paperResearch(a) {
  const n = a.caseId,
    c = cases[n]
  return `<div class="bkLabel">Research &amp; limits · ${c.sources.length} sources</div>
    <h2>${esc(c.question)}</h2><p class="leadP">${esc(c.scope)}</p>
    ${evidenceChart(n, true)}
    <div class="eReferenceGrid">${c.sources.map((r, j) => studyEntry(r, j, true)).join('')}</div>`
}
function paperChoices(a) {
  const n = a.caseId,
    c = cases[n],
    o = decisionOption(a)
  return `<div class="bkLabel">Compare explanations</div>
    <h2>${esc(c.issue)}</h2><p class="leadP">${esc(c.comparison)}</p>
    ${c.options
      .map(
        (
          r,
          j,
        ) => `<section class="choiceRow ${r === o ? 'onPaper' : ''}"><span class="letter">${String.fromCharCode(65 + j)}</span><div><h3>${esc(r.label)}</h3>
      <p class="ifObserved">${esc(r.observed)}</p><p><b>${esc(r.title)}</b> ${cited(r.why, n, true)}</p><p><strong>Test</strong> ${esc(r.test)}</p><p><strong>Reconsider</strong> ${esc(r.reverse)}</p></div></section>`,
      )
      .join('')}
    <section class="questionCheck"><b>When several causes fit</b><p>${esc(c.system.overlap)}</p></section>`
}
