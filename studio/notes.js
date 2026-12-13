const ratings = [
  ['open', 'Needs checking', 'circle-dashed'],
  ['supported', 'Supported locally', 'circle-check'],
  ['disputed', 'Disputed locally', 'circle-help'],
]
const ratingFor = (type) => ratings.find((r) => r[0] === type) || ratings[0]
const caseWork = (n) => store.items.find((item) => item.caseId === n)
const factorNotes = (a) =>
  a && a.caseId != null
    ? Object.entries(a.notes || {}).filter(([id]) => Object.hasOwn(cases[a.caseId].network.nodes, id))
    : []
function noteRoute(n, id) {
  const c = cases[n]
  if (!c || !c.network.nodes[id]) return []
  const parts = [id]
  while (parts.at(-1).length > 1) parts.push(parts.at(-1).slice(0, -1))
  return [...parts.map((key) => c.network.nodes[key][0]), c.title]
}
function graphNoteButton(id) {
  const has = !!caseWork(active)?.notes?.[id]
  return (
    '<button class="link addNote" onclick="editNote(' +
    active +
    ",'" +
    id +
    '\')">' +
    icon(has ? 'square-pen' : 'sticky-note') +
    (has ? 'Edit evidence' : 'Add evidence') +
    '</button>'
  )
}
function editNote(n, id) {
  const c = cases[n]
  const [name, meaning] = c.network.nodes[id]
  const note = caseWork(n)?.notes?.[id]
  dialog(
    name + ' evidence',
    '<p class="noteContext">' +
      esc(noteRoute(n, id).join(' → ')) +
      '</p>' +
      '<p>' +
      esc(meaning) +
      '</p><form id="evidenceForm">' +
      '<label class="field">Local assessment<select name="status" required>' +
      ratings
        .map(
          ([val, txt]) =>
            '<option value="' +
            val +
            '" ' +
            (note?.status === val ? 'selected' : '') +
            '>' +
            txt +
            '</option>',
        )
        .join('') +
      '</select></label>' +
      '<label class="field">Observation or question<textarea rows="3" name="detail" placeholder="What have you observed? Where might this link break down?" required>' +
      esc(note?.text || '') +
      '</textarea></label>' +
      '<label class="field">Source <span>(optional)</span><input name="source" placeholder="Document, interview or URL" value="' +
      esc(note?.source || '') +
      '"></label><p class="small">Saved with ' +
      esc(c.title) +
      ' in this browser. You’ll see this evidence during the local knowledge check and in the conclusion.</p>' +
      '<div class="row">' +
      (note
        ? '<button type="button" class="link remove" onclick="confirmNoteRemoval(' +
          n +
          ",'" +
          id +
          '\')">' +
          icon('trash-2') +
          'Remove</button>'
        : '') +
      '<button class="primary push">Save evidence</button></div></form>',
  )
  $('#evidenceForm').onsubmit = (e) => {
    e.preventDefault()
    const f = e.currentTarget.elements
    if (!f.detail.value.trim()) {
      f.detail.value = ''
      f.detail.reportValidity()
      return
    }
    let a = caseWork(n)
    if (!a) {
      a = newCase(n)
      store.items.push(a)
    }
    if (!a.notes) a.notes = {}
    a.notes[id] = { status: f.status.value, text: f.detail.value.trim(), source: f.source.value.trim() }
    if (f.status.value !== 'supported') a.verified = false
    saveWork()
    modal.close()
    if (mode === 'map') {
      setDiagram()
      inspector()
    } else renderWork()
    toast(volatile ? 'Storage unavailable. Export to keep these notes.' : 'Evidence added to your analysis')
  }
}
function confirmNoteRemoval(n, id) {
  dialog(
    'Remove this evidence?',
    '<p>Your note on ' +
      esc(cases[n].network.nodes[id][0]) +
      ' will be removed from the analysis. The original map stays intact.</p><div class="row"><button class="secondary" onclick="editNote(' +
      n +
      ",'" +
      id +
      '\')">Keep note</button><button class="primary push" onclick="deleteNote(' +
      n +
      ",'" +
      id +
      '\')">Remove note</button></div>',
  )
}
function deleteNote(n, id) {
  const item = caseWork(n)
  delete item.notes[id]
  saveWork()
  modal.close()
  if (mode === 'map') {
    setDiagram()
    inspector()
  } else renderWork()
  toast('Evidence removed')
}
function noteCards(a, options = {}) {
  const rows = factorNotes(a)
  if (!rows.length) return ''
  return (
    '<section class="notes observations"><div class="row"><h3>Map evidence</h3><span class="count purple">' +
    rows.length +
    '</span></div>' +
    rows
      .map(([id, note]) => {
        const [status, name, ic] = ratingFor(note.status)
        return (
          '<div class="observation"><div class="row"><span class="rating ' +
          status +
          '">' +
          icon(ic) +
          name +
          '</span>' +
          (options.print
            ? ''
            : iconBtn(
                'pencil',
                'Edit evidence on ' + esc(cases[a.caseId].network.nodes[id][0]),
                'editNote(' + a.caseId + ",'" + id + "')",
                'push',
              )) +
          '</div>' +
          (options.print
            ? '<h4>'
            : '<button class="routeNote" onclick="revisitNote(' + a.caseId + ",'" + id + '\')">') +
          esc(noteRoute(a.caseId, id).join(' → ')) +
          (options.print ? '</h4>' : icon('arrow-up-right') + '</button>') +
          '<p class="readable">' +
          esc(note.text) +
          '</p>' +
          (note.source ? '<p class="noteSource">Source · ' + esc(note.source) + '</p>' : '') +
          '</div>'
        )
      })
      .join('') +
    '</section>'
  )
}
function revisitNote(n, id) {
  mode = 'map'
  active = n
  depth = 3
  selected = id
  isolated = false
  listMode = false
  expanded = false
  walk = null
  view = { z: 1, x: 0, y: 0 }
  header()
  renderMap()
  rememberRoute()
}
function noteReview(a) {
  const entries = factorNotes(a)
  const disputed = entries
    .filter(([, note]) => note.status === 'disputed')
    .map(([id]) => cases[a.caseId].network.nodes[id][0])
  if (disputed.length)
    return (
      'Resolve the conflicting evidence about ' +
      disputed.join(', ').toLowerCase() +
      ' before relying on this recommendation. The original case may not apply in your setting.'
    )
  const unchecked = entries
    .filter(([, note]) => note.status === 'open')
    .map(([id]) => cases[a.caseId].network.nodes[id][0])
  if (unchecked.length)
    return (
      'Check the open questions about ' + unchecked.join(', ').toLowerCase() + ' before trying a change.'
    )
  return ''
}
