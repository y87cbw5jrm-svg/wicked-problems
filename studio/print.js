function paperVisual(a, step, prefix = 'bk') {
  const g = makeDrawing(a, step, {}, false, prefix + a.caseId + 'L' + step, true)
  const key = lensKeys[step] || 'end',
    figure = cases[a.caseId]?.figures[step]
  let meta = g.note
  if (key === 'leverage') meta = costText(a)
  if (key === 'end') meta = 'Each ribbon represents one lens. Faint paths have open questions.'
  if (figure && key === 'lindy') meta += ' · ' + cases[a.caseId].citation
  if (figure && key === 'minority') meta += ' ' + figure[6]
  if (figure && key === 'daoist') meta = 'If pressure stops · ' + figure[6]
  if (figure && key === 'bottlenecks')
    meta = 'The dots represent waiting work. The queue could shift to the second gate.'
  return `<section class="figurePlate plate-${key}"><strong>${esc(g.title)}</strong>${g.svg}<div class="plateNote">${esc(meta)}</div></section>`
}
const twoDigits = (v) => String(v).padStart(2, '0')
// Every case has a map, a flow, an indicator, its research, one page for each
// lens, the alternatives and a conclusion.
const casePages = lenses.length + 6
function makeBook(items = cases.map((_, n) => newCase(n)), collection = true) {
  const book = document.createElement('article')
  book.id = 'printSheet'
  book.className = 'book'
  const original = { active, selected, depth }
  let number = 0
  function page(title, body, cls = '', attrs = '') {
    number++
    return (
      '<section class="leaf ' +
      cls +
      '" ' +
      attrs +
      '><div class="topLine"><span class="bookBrand">' +
      emblem() +
      'Wicked Problems</span><span class="pageHeading">' +
      esc(title) +
      '</span></div><div class="leafBody">' +
      body +
      '</div><div class="bottomLine"><span>Problem atlas</span><span>' +
      twoDigits(number) +
      '</span></div></section>'
    )
  }
  function gap(name, info, sym) {
    return (
      '<div class="bookPoint"><span>' +
      icon(sym) +
      '</span><div><h4>' +
      esc(name) +
      '</h4><p>' +
      cited(info, active, true) +
      '</p></div></div>'
    )
  }
  if (collection) {
    number++
    book.innerHTML =
      '<section class="leaf cover"><div class="bookBrand">' +
      emblem() +
      'Problem atlas</div><div class="coverText"><div class="bkLabel">Field guide</div><h1>Wicked<br>Problems</h1><p>Ten global challenges through ' +
      lensWord +
      ' analytical lenses</p></div>' +
      landscape(0).replaceAll('scene0', 'bookSky') +
      '</section>' +
      page(
        'Reading the atlas',
        '<div class="bkLabel">Field guide</div><h2>Explore the cases</h2><p class="leadP">These cases illustrate persistent challenges that affect people and ecosystems across borders. Each case closes with a decision, a reversible test and a reason to reconsider.</p><div class="caseGrid">' +
          cases
            .map(
              (c, n) =>
                '<a href="#study' +
                n +
                '">' +
                caseBadge(n) +
                '<strong>' +
                c.title +
                '</strong><span>' +
                twoDigits(3 + n * casePages) +
                '</span></a>',
            )
            .join('') +
          '</div><div class="guideText"><h3>How to read the map</h3><p>Start at the outer ring. An upstream pressure can shape a condition on the middle ring, which can affect a direct driver on the inner ring. Each color identifies a branch. A line crossing between colors shows where a pressure might affect a second branch. The flow view counts the routes that follow these links. A pressure can belong to more than one route.</p>' +
          '<h3>What each lens adds</h3><p>Look at what has endured and why it survived. Separate independent judgment from repeated claims. Find the few who won’t bend and see whether the rest follow. Ask where behavior arises naturally, where it takes constant effort and who gains from that effort. Check what local practitioners know before changing incentives, capacity or long-term commitments.</p>' +
          '<h3>How to weigh the evidence</h3><p>Each case follows one decision. Study numbers link to the original research and restart for each case. Global indicators and published findings describe different populations. Treat the maps and alternative conclusions as hypotheses. Cost inputs are illustrative. Case order does not indicate severity.</p></div>',
        'guidePage',
      )
  }
  const all = []
  for (const item of items) {
    const n = item.caseId,
      c = cases[n]
    active = n
    selected = null
    depth = 3
    const seq = 'Case ' + twoDigits(n + 1) + '   /   ' + item.title
    const diagram = diagramMarkup(750, 750, true)
      .replace(/id="(core|tint[A-E]|line[A-Za-z0-9-]+)"/g, 'id="print' + n + '$1"')
      .replace(/url\(#(core|tint[A-E]|line[A-Za-z0-9-]+)\)/g, 'url(#print' + n + '$1)')
    all.push(
      page(
        'Dependency map',
        '<div class="bkLabel">Case ' +
          twoDigits(n + 1) +
          '  ·  50 factors  ·  ' +
          c.network.links.length +
          ' connections</div><h2>' +
          esc(item.title) +
          '</h2><p class="leadP">' +
          esc(overviewText[n]) +
          '</p>' +
          '<div class="paperMap">' +
          diagram +
          '</div><div class="legendPrint">' +
          [1, 2, 3].map((k) => '<span><b>' + k + '</b>' + tierPlural[k] + '</span>').join('') +
          '</div><div class="middleKey">' +
          ['A', 'B', 'C', 'D', 'E']
            .map(
              (id) =>
                '<div><b style="color:' +
                paperInks[group(id)] +
                '">' +
                esc(label(id)) +
                '</b><span>' +
                [1, 2, 3].map((j) => esc(label(id + j))).join(' · ') +
                '</span></div>',
            )
            .join('') +
          '</div>',
        'caseIntro',
        'id="study' + n + '"',
      ),
    )
    const loop = cycles[n]
    const flowGraphic = alluvialMarkup(845, 680)
      .replaceAll('id="fc', 'id="paper' + n + 'fc')
      .replaceAll('url(#fc', 'url(#paper' + n + 'fc')
      .replace('id="viewport"', 'id="fpViewport' + n + '"')
      .replace('id="edges"', 'id="fpEdges' + n + '"')
      .replace('id="nodes"', 'id="fpNodes' + n + '"')
    all.push(
      page(
        seq,
        '<div class="bkLabel">Dependency flow</div><h2>Where paths converge</h2>' +
          '<div class="figurePlate flowPlate">' +
          flowGraphic +
          '</div>' +
          '<div class="bkLabel pathH">Possible feedback loop</div><div class="cyclePrint">' +
          loop
            .slice(0, 4)
            .map((text, j) => '<span>' + esc(text) + '</span>' + icon(j === 3 ? 'rotate-ccw' : 'arrow-right'))
            .join('') +
          '</div><p>' +
          esc(loop[4]) +
          '</p><p>' +
          esc(loop[5]) +
          '</p><section class="questionCheck scalePrint"><b>' +
          esc(c.system.headline) +
          '</b><p>' +
          esc(c.system.implications) +
          '</p></section>',
        'caseFlow',
      ),
    )
    const s = c.series,
      first = s[0],
      last = s.at(-1),
      delta = 100 * (last[1] / first[1] - 1)
    const vs = s.map((a) => a[1]),
      hi = Math.max(...vs),
      lo = Math.min(...vs)
    const xy = s.map(([t, v]) => [
      round((634 * (t - first[0])) / (last[0] - first[0])),
      round(113 - (103 * (v - lo)) / (hi - lo)),
    ])
    const timeline =
      '<svg viewBox="0 0 640 125" class="paperChart"><defs><linearGradient id="t' +
      n +
      '" x2="0" y2="1"><stop stop-color="#795cf7" stop-opacity=".3"/><stop offset="1" stop-color="#795cf7" stop-opacity=".02"/></linearGradient></defs>' +
      [10, 63, 113]
        .map((y) => '<path d="M0 ' + y + 'h634" fill="none" stroke="#d7d4ee" stroke-dasharray="4 5"/>')
        .join('') +
      '<path d="M' +
      xy.join('L') +
      'V125H0Z" fill="url(#t' +
      n +
      ')"/><path d="M' +
      xy.join('L') +
      '" stroke="#7457e7" fill="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="634" cy="' +
      xy.at(-1)[1] +
      '" r="5" fill="#7457e7"/></svg>'
    const example = examples[n],
      route = walkNames(n)
    all.push(
      page(
        seq,
        '<div class="bkLabel">Global indicator</div><h2>' +
          esc(c.metric) +
          '</h2>' +
          '<div class="statBox"><strong>' +
          fmt(last[1], c) +
          '</strong><span>' +
          (delta > 0 ? '+' : '') +
          delta.toFixed(1) +
          '% relative to ' +
          first[0] +
          '</span>' +
          timeline +
          '<div class="row"><b>' +
          first[0] +
          ' · ' +
          fmt(first[1], c) +
          '</b><b class="push">' +
          last[0] +
          ' · ' +
          fmt(last[1], c) +
          '</b></div></div>' +
          '<p class="limitation">' +
          esc(limits[n]) +
          '</p><a class="source" href="' +
          c.url +
          '">' +
          esc(c.citation) +
          ' ' +
          icon('arrow-up-right') +
          '</a>' +
          '<div class="bkLabel pathH">A path to investigate</div><h3>' +
          esc(example[1]) +
          '</h3>' +
          [0, 1, 2].map((j) => gap(route[j] + ' → ' + route[j + 1], example[2 + j], 'arrow-right')).join('') +
          '<div class="questionCheck"><b>How to check it</b><p>' +
          esc(example[5]) +
          '</p></div>',
        'evidence',
      ),
    )
    all.push(page(seq, paperResearch(item), 'researchPage refCount' + c.sources.length))
    for (let j = 0; j < lenses.length; j++) {
      const [symbol, name, title, desc, guide, ...questions] = lenses[j]
      const editNotice = isChanged(item, j)
        ? '<p class="chartNotice">The graphic describes the original case. The notes below include your revisions.</p>'
        : ''
      const qa = questions
        .map(
          ([q], i) =>
            `<div class="lensInPrint"><b>${esc(c.prompts[j * 3 + i])}</b><p>${cited(item.answers[j * 3 + i].trim() || 'Open question', n, true)}</p></div>`,
        )
        .join('')
      all.push(
        page(
          seq,
          `<div class="bkLabel">Lens ${j + 1} of ${lenses.length} · ${figureTypes[j]}</div><h2>${esc(title)}</h2><p class="leadP">${esc(c.headings[j])}</p>` +
            paperVisual(item, j) +
            editNotice +
            qa +
            (j === lensAt.leverage
              ? '<div class="costPrint"><strong>Long-term costs</strong> ' + esc(c.ledger) + '</div>'
              : ''),
          'lensPage',
        ),
      )
    }
    all.push(page(seq, paperChoices(item), 'choicesPage'))
    if (factorNotes(item).length) all.push(page(seq, noteCards(item, { print: true }), 'notePage'))
    const info = conclusionFor(item)
    const personalTitles = ['What changed in your assessment', 'Your cost scenario']
    const personalDetails = info.points.filter(([title]) => personalTitles.includes(title))
    all.push(
      page(
        seq,
        '<div class="bkLabel">Conclusion' +
          (decisionOption(item)
            ? ' · Hypothesis ' +
              String.fromCharCode(64 + selectedNumber(item)) +
              ' · ' +
              esc(decisionOption(item).label)
            : '') +
          '</div><h2>' +
          esc(info.title) +
          '</h2><p class="leadP">' +
          cited(info.reason, n, true) +
          '</p>' +
          paperVisual(item, lensAt.end) +
          '<div class="finalPoints">' +
          info.points
            .filter(([title]) => !personalTitles.includes(title))
            .map(([title, text]) => gap(title, text, pointIcon(title)))
            .join('') +
          '</div>' +
          '<div class="questionCheck"><b>Local knowledge check</b><p>' +
          esc(info.check) +
          '</p></div>',
        'verdictPage',
      ),
    )
    if (personalDetails.length || info.byUser) {
      all.push(
        page(
          seq,
          '<div class="bkLabel">Personal assessment</div><h2>' +
            esc(item.title) +
            '</h2>' +
            '<p class="leadP">' +
            esc(decisionOption(item)?.observed || c.issue) +
            '</p>' +
            personalDetails
              .map(([title, text]) => '<h3>' + esc(title) + '</h3><p class="readable">' + esc(text) + '</p>')
              .join('') +
            (info.byUser
              ? '<div class="judgment"><h3>Your final judgment</h3><p class="readable">' +
                esc(info.byUser) +
                '</p></div>'
              : '') +
            '<div class="questionCheck"><b>Local knowledge check</b><p>' +
            esc(info.check) +
            '</p></div>',
          'assessmentPage',
        ),
      )
    }
  }
  book.insertAdjacentHTML('beforeend', all.join(''))
  active = original.active
  selected = original.selected
  depth = original.depth
  return book
}
