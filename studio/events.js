const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
function rememberRoute() {
  let hash
  if (mode === 'map') {
    const params = new URLSearchParams()
    if (walk != null) params.set('trace', walk + 1)
    if (depth !== 3) params.set('levels', depth)
    if (selected) params.set('node', selected)
    if (isolated) params.set('focus', '1')
    if (flowMode) params.set('view', 'flow')
    if (listMode) params.set('list', '1')
    hash = '#atlas/' + active + (params.size ? '?' + params : '')
  } else if (current.caseId != null) {
    hash = '#case/' + current.caseId + '/' + (current.step === 8 ? 'conclusion' : current.step + 1)
    if (current.step >= 6 && selectedNumber(current)) hash += '?if=' + selectedNumber(current)
  } else hash = '#analysis'
  try {
    history.replaceState(null, '', hash)
  } catch {}
}
function loadRoute() {
  const [key, search] = location.hash.slice(1).split('?')
  const [section, index, step] = key.split('/')
  const n = cases[+index] ? +index : 0
  if (section === 'analysis' && store.items[store.index]) {
    resume(store.index)
  } else if (section === 'case') {
    const params = new URLSearchParams(search)
    openCase(
      n,
      step === 'conclusion' ? 8 : Math.min(8, Math.max(0, Number(step) - 1 || 0)),
      params.has('if') ? Number(params.get('if')) : undefined,
    )
    if (step === 'evidence') studyNotes(n, Number(params.get('study')) || 0)
  } else {
    const options = new URLSearchParams(search)
    mode = 'map'
    active = n
    flowMode = options.get('view') === 'flow'
    if ([1, 2, 3].includes(Number(options.get('trace')))) {
      header()
      beginWalk(active, +options.get('trace') - 1)
      return
    }
    walk = null
    const node = options.get('node')
    selected = node && Object.hasOwn(network().nodes, node) ? node : null
    depth = [1, 2, 3].includes(+options.get('levels')) ? +options.get('levels') : 3
    if (selected) depth = Math.max(depth, tier(selected))
    isolated = !!selected && options.get('focus') === '1'
    listMode = options.get('list') === '1'
    expanded = false
    view = { z: 1, x: 0, y: 0 }
    header()
    renderMap()
  }
}
let resizeId
function refresh() {
  cancelAnimationFrame(resizeId)
  resizeId = requestAnimationFrame(() => {
    if (mode === 'map' && !listMode) setDiagram()
  })
}
window.addEventListener('resize', refresh)
window.addEventListener('hashchange', loadRoute)
window.addEventListener('keydown', (e) => {
  if (modal.open || e.target.matches('input,textarea,select') || e.ctrlKey || e.altKey || e.metaKey) return
  if (mode !== 'map') return
  if (e.key === 'Escape') {
    if (walk != null) endWalk()
    else if (selected) inspectNode(root)
    else if (expanded) expandMap()
    else if (listMode) toggleList()
  }
  if (e.key === '/') {
    e.preventDefault()
    if ($('.rail').offsetWidth) $('.rail input').focus()
    else chooseDialog()
  }
  if (['1', '2', '3'].includes(e.key)) setLevel(Number(e.key))
})
modal.addEventListener('click', (e) => {
  if (e.target !== modal) return
  const r = modal.getBoundingClientRect()
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) modal.close()
})
loadRoute()
document.fonts.ready.then(refresh)
window.addEventListener('afterprint', () => $('#printSheet')?.remove())
window.addEventListener('keydown', (e) => {
  if (
    mode !== 'work' ||
    modal.open ||
    e.altKey ||
    e.ctrlKey ||
    e.metaKey ||
    e.target.matches('input,textarea,select,[role="slider"],[role="button"]')
  )
    return
  if (e.key === 'Escape') {
    selectMark(-1)
    return
  }
  if (e.key === 'ArrowRight' && current.step < 8) goStep(current.step + 1)
  if (e.key === 'ArrowLeft' && current.step > 0) goStep(current.step - 1)
})
