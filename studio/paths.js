// A case-specific, testable walk through the three rings. Each passage describes one link.
const examples = [
  [
    'A2b',
    'The hidden cost of a long grid queue',
    'A new wind or solar project may be ready for months before it can connect. During the wait, a gas plant can remain the quickest way to cover an evening peak.',
    'A grid that depends on gas at peak times must keep plants, fuel contracts and crews available. That can prolong investment in fossil power.',
    'Every hour the plant burns gas adds CO₂ to the atmosphere. Clean capacity cuts emissions only when it can deliver power and displace that generation.',
    'Compare hourly gas generation before and after a delayed connection clears. Adjust for the weather and changes in demand.',
  ],
  [
    'C1a',
    'When one bill outlasts an illness',
    'An upfront health fee can absorb the rent money even when a family expects a full paycheck next week.',
    'A short illness becomes a financial shock if the same family also loses pay or pays for care on credit.',
    'A household may sell a productive asset to stay current on rent. Lower earnings can then outlast the original illness.',
    'Compare recovery times and distress sales among households with similar bills but different waits for emergency support.',
  ],
  [
    'B1b',
    'How a fuel bill reaches the dinner table',
    'A jump in fuel prices raises the bill for bringing imported staples from port to market, especially on long routes.',
    'A trader replacing inventory at the new cost may raise prices immediately. Thin local stocks make it hard for buyers to switch.',
    'If wages stay fixed, families can afford fewer meals even when shelves remain full.',
    'Compare wholesale prices, local stocks and purchasing power along short and long routes during the same fuel price change.',
  ],
  [
    'C3a',
    'A small part can keep a neighborhood dry',
    'A crew may locate a broken pipe in hours but wait several days for a matching fitting.',
    'That delay can extend low pressure or shutoffs across the network. People at the end of the line often wait longest.',
    'Households may pay more for trucked water, travel to shared taps or use unsafe sources while service is down.',
    'Compare time spent waiting for parts with repair time and hours of safe supply after work is complete.',
  ],
  [
    'E1a',
    'Who benefits from a standing forest?',
    'An incomplete registry can leave people who care for a forest without official recognition of their claim.',
    'Unrecognized communities can have trouble defending access or receiving payments for long-term stewardship.',
    'Where clearing establishes a stronger claim, land conversion can become more attractive than maintaining a living forest.',
    'Compare land-use histories with community accounts and independently recognized boundaries, with permission from rights holders.',
  ],
  [
    'C1a',
    'When the bill comes before the harvest',
    'Income may arrive only after harvest while a household owes the same utility charge every month.',
    'An affordable annual bill can still produce arrears. A penalty can make the next month harder to cover.',
    'A disconnected household loses lighting and productive hours, which can further delay payment.',
    'Compare arrears and usable service hours before and after an optional change in billing dates.',
  ],
  [
    'A3b',
    'What happens while a school bus waits?',
    'Several buses may wait with their engines running during pickup. That concentrates exhaust near the same curb at the same time.',
    'Even when traffic barely moves, those engines add to local transport emissions. Cooling the bus can be a legitimate reason to keep one running.',
    'Children and families waiting at the curb may breathe more particles than a citywide average suggests.',
    'Measure exposure at the gate and nearby streets on comparable days while tracking bus temperature and waiting time.',
  ],
  [
    'D1a',
    'The hidden rent in a long commute',
    'After a bus route disappears, a family may need a second fare or a longer walk to get to work.',
    'A distant apartment becomes less viable when travel consumes money and time previously available for care or work.',
    'A family may fall behind on rent or face another move, despite paying less for the apartment itself.',
    'Compare rent, commuting, care costs and time before and after a move, including people who later moved again.',
  ],
  [
    'D1b',
    'A referral needs a way to travel',
    'A family may obtain a referral at night but have no reliable way to reach the receiving facility.',
    'The delay can put trained staff out of reach even if a clinic is geographically close.',
    'For time-sensitive conditions, delayed care can worsen outcomes. The receiving team must also have capacity to act.',
    'With clinical oversight, compare anonymized time to departure, arrival and care by shift. Keep the existing care pathway available.',
  ],
  [
    'C2b',
    'Why installed toilets can fall out of use',
    'A vehicle awaiting repairs can take an entire route out of service for weeks.',
    'A smaller fleet can miss scheduled collections. A backlog can persist even after a vehicle returns.',
    'A toilet that cannot be emptied can become unusable. Households may have to switch to a shared or unsafe facility.',
    'Compare verified pickup and treatment receipts with missed rounds and household service interruptions.',
  ],
]
let walk = null
function walkRoute(n) {
  const first = examples[n][0]
  return [first, first.slice(0, 2), first[0], root]
}
function walkNames(n) {
  const c = cases[n]
  return walkRoute(n).map((k) => (k === root ? c.title : c.network.nodes[k][0]))
}
function beginWalk(n = active, step = 0) {
  if (modal.open) modal.close()
  if (mode !== 'map') {
    mode = 'map'
    header()
  }
  active = n
  walk = step
  selected = null
  listMode = false
  depth = 3
  isolated = false
  view = { z: 1, x: 0, y: 0 }
  renderMap()
  showWalkStep(step, false)
}
function endWalk() {
  walk = null
  selected = null
  isolated = false
  setDiagram()
  inspector()
  if (expanded) fit()
  rememberRoute()
  if (isMobile()) window.scrollTo(0, 0)
}
function walkPanel() {
  const route = walkRoute(active)
  const [id, title, ...steps] = examples[active]
  return (
    '<section class="inspectorCard details walkthrough"><div class="row"><button class="link back" onclick="endWalk()">' +
    icon('arrow-left') +
    'Full map</button>' +
    iconBtn('x', 'Close walkthrough', 'endWalk()', 'push') +
    '</div>' +
    '<div class="tourTitle"><span class="kicker">' +
    icon('route') +
    'Guided path</span><h2>' +
    esc(title) +
    '</h2></div>' +
    '<div class="walkStrip" aria-label="Path through three levels">' +
    route
      .map(
        (target, j) =>
          '<button data-walk="' +
          j +
          '" onclick="showWalkStep(' +
          Math.min(j, 2) +
          ')" style="--accent:' +
          color(target) +
          '">' +
          (j ? '<span class="trunk"></span>' : '') +
          '<span class="pathDot"></span><span class="pathText">' +
          esc(label(target)) +
          '</span><span class="pathTier">' +
          (tier(target) ? 'L' + tier(target) : 'Core') +
          '</span></button>',
      )
      .join('') +
    '</div>' +
    '<div id="walkExplanation" aria-live="polite"></div><div class="walkButtons row">' +
    iconBtn('arrow-left', 'Previous link', 'showWalkStep(walk-1)', 'secondary prevWalk') +
    '<button class="primary flex" id="walkNext" onclick="walk===2?openCase(active,lensAt.end):showWalkStep(walk+1)">Next link</button></div></section>'
  )
}
function showWalkStep(idx, save = true) {
  walk = Math.min(2, Math.max(0, idx))
  $$('.walkStrip button').forEach((btn, j) => {
    btn.classList.toggle('walkActive', j === walk || j === walk + 1)
    btn.classList.toggle('receiving', j === walk + 1)
  })
  const ex = examples[active]
  $('#walkExplanation').innerHTML =
    '<div class="row"><span class="tiny">Link ' +
    (walk + 1) +
    ' of 3</span><span class="row walkDots push">' +
    [0, 1, 2]
      .map(
        (n) =>
          '<button aria-label="Link ' +
          (n + 1) +
          '" aria-current="' +
          (n === walk) +
          '" onclick="showWalkStep(' +
          n +
          ')"></button>',
      )
      .join('') +
    '</span></div><p>' +
    esc(ex[walk + 2]) +
    '</p>' +
    (walk === 2 ? '<div class="challenge"><b>Check the assumption</b><p>' + esc(ex[5]) + '</p></div>' : '')
  $('.prevWalk').disabled = walk === 0
  $('#walkNext').innerHTML = (walk === 2 ? 'View conclusion' : 'Next link') + icon('arrow-right')
  illuminateWalk()
  rememberRoute()
  if (isMobile() && !save)
    $('#inspector').scrollIntoView({ block: 'start', behavior: reduced() ? 'instant' : 'smooth' })
}
function illuminateWalk() {
  if (walk == null) return
  const route = walkRoute(active)
  const activeKey = route[walk] + '-' + route[walk + 1]
  $$('.factor').forEach((g) => {
    const i = route.indexOf(g.dataset.node)
    g.classList.toggle('dim', i < 0)
    g.classList.toggle('lit', i === walk || i === walk + 1)
    g.classList.toggle('completed', i >= 0 && i !== walk && i !== walk + 1)
  })
  $$('.edge').forEach((e) => {
    const k = e.dataset.key
    e.classList.toggle('lit', k === activeKey)
    e.classList.toggle('dim', k !== activeKey)
  })
  labelPath(new Set(route))
}
function labelPath(keys) {
  $('#midCaptions')?.remove()
  const vp = $('#viewport')
  if (flowMode || !vp || !keys || depth !== 3 || !$('#mapView')) return
  const dense = $('.graph.dense'),
    fw = $('#mapView').clientWidth
  const f = dense ? 10 : 12.3
  const ids = [...keys].filter((k) => tier(k) === 2)
  if (ids.length > 4) return
  // Put callouts in free space beside the selected nodes. Keep every highlighted dot and word visible.
  const fragment = []
  const bounds = $('#mapView').getBoundingClientRect()
  const cx = bounds.left + bounds.width / 2 + view.x,
    cy = bounds.top + bounds.height / 2 + view.y
  function rect(x, y, w, h) {
    return { x, y, right: x + w, bottom: y + h }
  }
  const occupied = []
  for (const key of keys) {
    const g = $('.factor[data-node="' + key + '"]')
    if (!g) continue
    for (const element of $$('.focusRing, text', g)) {
      const r = element.getBoundingClientRect()
      occupied.push(
        rect((r.x - cx) / view.z - 2, (r.y - cy) / view.z - 2, r.width / view.z + 4, r.height / view.z + 4),
      )
    }
  }
  const hit = (a, b) => a.x < b.right && b.x < a.right && a.y < b.bottom && b.y < a.bottom
  for (const id of ids) {
    const g = $('.factor[data-node="' + id + '"]')
    if (!g) continue
    const { e: x, f: y } = g.transform.baseVal.getItem(0).matrix
    const w = widthOf(label(id), f, 660) + 15,
      h = dense ? 20 : 23
    const side = x > 0 ? 1 : -1,
      col = color(id, true)
    const candidates = []
    for (const gap of [16, 22, 32, 45, 58]) {
      for (const mul of [side, -side]) {
        for (const shift of [0, -0.55, 0.55, -1.15, 1.15]) {
          candidates.push({
            x: x + (mul === 1 ? gap : -gap - w),
            y: y - h * 0.5 + h * shift,
            score: gap + Math.abs(shift) * 11 + (mul === side ? 0 : 4),
          })
          candidates.push({
            x: x - w * 0.5 + shift * w * 0.38,
            y: y + (mul === 1 ? gap : -gap - h),
            score: gap + 3 + Math.abs(shift) * 10,
          })
        }
      }
    }
    const spot = candidates
      .sort((a, b) => a.score - b.score)
      .find((pos) => {
        const r = rect(pos.x, pos.y, w, h)
        return (
          r.x * view.z + cx > bounds.left + 3 &&
          r.right * view.z + cx < bounds.right - 3 &&
          r.y * view.z + cy > bounds.y + 2 &&
          r.bottom * view.z + cy < bounds.bottom - 2 &&
          !occupied.some((o) => hit(o, r))
        )
      })
    if (!spot) continue
    const l = spot.x,
      top = spot.y
    occupied.push(rect(l - 3, top - 3, w + 6, h + 6))
    const dx = Math.max(l, Math.min(l + w, x)) - x,
      dy = Math.max(top, Math.min(top + h, y)) - y
    const k = 10 / Math.hypot(dx, dy)
    const connector =
      '<path d="M' +
      [x + k * dx, y + k * dy] +
      'L' +
      [x + dx, y + dy] +
      '" fill="none" stroke="' +
      col +
      '" opacity=".65" stroke-width="1"/>'
    fragment.push(
      connector +
        '<g transform="translate(' +
        l +
        ' ' +
        top +
        ')"><rect width="' +
        w +
        '" height="' +
        h +
        '" rx="6" fill="#092236" stroke="' +
        color(id) +
        '" stroke-opacity=".62"/><text x="' +
        w / 2 +
        '" y="' +
        (h / 2 + f * 0.34) +
        '" fill="' +
        col +
        '" font-size="' +
        f +
        '" font-weight="680" text-anchor="middle">' +
        esc(label(id)) +
        '</text></g>',
    )
  }
  vp.insertAdjacentHTML(
    'beforeend',
    '<g pointer-events="none" id="midCaptions">' + fragment.join('') + '</g>',
  )
}
