// Original line and silhouette artwork. All geometry is seeded so exports are repeatable.
const scenes = new Map()
// The mark is a face with its eyes open, the same one as in the Agent harness and Meeting.
function emblem() {
  return `<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="24" fill="var(--ink)"/><g fill="#fff"><circle cx="16.2" cy="21.7" r="7.1"/><circle cx="31.8" cy="21.7" r="7.1"/></g><g fill="#0b0b0f"><circle cx="16.2" cy="21.7" r="3.7"/><circle cx="31.8" cy="21.7" r="3.7"/></g></svg>`
}
function landscape(n = 0) {
  if (scenes.has(n)) return scenes.get(n)
  let seed = 741 + n * 196
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const num = (x) => Math.round(x * 10) / 10
  // One light for all ten: a warm sky over blue ground. The first is at night. From the sky down to the front.
  const c = n
      ? ['#ff9a6b', '#ffb287', '#ffd3b8', '#fff3ea', '#d9a7a6', '#8fa6e6', '#5b83ea', '#3f6be0', '#2f59d2', '#2347b8']
      : ['#1d3390', '#3f6fe0', '#ffa67d', '#ffeadd', '#8f9fd8', '#5b83ea', '#3f6be0', '#2f59d2', '#2347b8', '#1a3796'],
    u = 'scene' + n
  const path = (d, col, attr = '') => '<path d="' + d + '" fill="' + col + '" ' + attr + '/>'
  const grad = (id, colors) =>
    '<linearGradient id="' +
    u +
    id +
    '" x1="0" x2="0" y1="0" y2="1">' +
    colors.map((k, j) => '<stop offset="' + j / (colors.length - 1) + '" stop-color="' + k + '"/>').join('') +
    '</linearGradient>'
  const fill = (id) => 'url(#' + u + id + ')'
  const sunX = [175, 415, 230, 380, 220, 425, 390, 155, 190, 224][n]
  let pic =
    '<svg aria-hidden="true" class="landscape" viewBox="0 0 640 274" preserveAspectRatio="xMidYMid slice"><defs>' +
    grad('sky', c.slice(0, 3)) +
    grad('water', [c[2], c[4], c[6]]) +
    grad('sun', ['#fffdf8', '#ffe3cf']) +
    '<radialGradient id="' +
    u +
    'glow"><stop stop-color="#fff3ea" stop-opacity=".85"/><stop offset="1" stop-color="#ffd3b8" stop-opacity="0"/></radialGradient>'
  for (let k = 4; k <= 8; k++) pic += grad(k, [c[k], c[k + 1]])
  pic +=
    '</defs><rect width="640" height="192" fill="' +
    fill('sky') +
    '"/><circle cx="' +
    sunX +
    '" cy="102" r="158" fill="' +
    fill('glow') +
    '"/><circle cx="' +
    sunX +
    '" cy="102" r="47" fill="' +
    fill('sun') +
    '"/>'
  if (n === 0) {
    for (let i = 1; i <= 53; i++)
      pic += `<circle cx="${(131 * i + 17) % 637}" cy="${(i * i * 13) % 93}" r="${i % 5 === 0 ? 1.6 : 0.87}" fill="#f3fbff" opacity="${0.25 + (i % 6) / 10}"/>`
    pic += `<path d="M0 39 Q44 67 220 54 T612 29 L650 0 H0" fill="#8db5ff" opacity=".04"/>`
  }
  for (let k = 0; k < 11; k++) {
    let x = rand() * 730 - 70,
      y = rand() * 98 + 22,
      s = 0.22 + rand() * 0.78
    pic +=
      '<g transform="translate(' +
      num(x) +
      ' ' +
      num(y) +
      ') scale(' +
      num(s) +
      ')">' +
      path(
        'M-122 0 Q-89 -2 -48 -4 Q-25 -5 -12 -11 Q0 -17 15 -10 Q22 -8 34 -7 Q60 -4 122 -2 Q47 1 -122 0',
        '#fff3ea',
        n === 0 ? 'opacity=".17"' : 'opacity=".32"',
      ) +
      '</g>'
  }
  for (let j = 0; j < 5; j++) {
    const x = 260 + j * 17 + rand() * 12,
      y = 54 + rand() * 30 - j * 4
    pic +=
      '<g transform="translate(' +
      num(x) +
      ' ' +
      num(y) +
      ') scale(' +
      num(0.54 + rand() * 0.34) +
      ')">' +
      path('M-10 -4 Q-3 -5 0 0 Q5 -6 11 -5 Q4 -3 0 3 Q-4 -1 -10 -4', c[8], 'opacity=".88"') +
      '</g>'
  }
  const ridge = (f, color, jag = 3, opacity = 1) => {
    let points = 'M-6 290'
    for (let x = -6; x <= 646; x += 4)
      points +=
        'L' +
        x +
        ' ' +
        num(f(x) + jag * (rand() - 0.5 + Math.sin(x * 0.17) * 0.6 + Math.sin(x * 0.07) * 0.65))
    return path(points + 'L646 290Z', color, 'opacity="' + opacity + '"')
  }
  pic += ridge(
    (x) => 119 + 14 * Math.sin(x / 54 - 1) + 10 * Math.sin(x / 19) + 11 * Math.sin(x / 94),
    fill(4),
    5,
    0.67,
  )
  pic += ridge(
    (x) =>
      147 - 48 * Math.exp(-(((x - 371) / 70) ** 2)) + 7 * Math.sin(x / 42) + 21 * Math.sin((x - 80) / 96),
    fill(4),
    4,
  )
  pic += ridge((x) => 150 + 26 * Math.sin((x - 60) / 85) + 6 * Math.sin(x / 23), fill(5), 2)
  function tree(x, y, h, color) {
    let d = 'M0 -1'
    for (let s of [1, -1]) {
      let levels = [0.23, 0.33, 0.41, 0.53, 0.6, 0.7, 0.82, 0.92]
      if (s < 0) levels.reverse()
      for (let t of levels) {
        const w = s * (0.03 + 0.16 * t + rand() * 0.03)
        if (s === 1)
          d +=
            'L' +
            w.toFixed(2) +
            ' ' +
            (t - 1).toFixed(2) +
            'L' +
            (w * 0.46).toFixed(2) +
            ' ' +
            (t - 0.98).toFixed(2)
        else
          d +=
            'L' +
            (w * 0.46).toFixed(2) +
            ' ' +
            (t - 0.98).toFixed(2) +
            'L' +
            w.toFixed(2) +
            ' ' +
            (t - 1).toFixed(2)
      }
      if (s === 1) d += 'L.02 -.1L.02 .06L-.02 .06L-.02 -.1'
    }
    return path(d + 'Z', color, 'transform="translate(' + num(x) + ' ' + num(y) + ') scale(' + num(h) + ')"')
  }
  function turbine(x, y, h, a) {
    const sc = h / 100
    let blades = ''
    for (let k = 0; k < 3; k++)
      blades += path(
        'M-1 -2 L-2.7 -13 Q-2 -31 2.4 -47 Q2 -17 1.8 -11 L1.3 0Z',
        '#fff8ef',
        'transform="rotate(' + (a + k * 120) + ')"',
      )
    return (
      '<g transform="translate(' +
      x +
      ' ' +
      (y - h) +
      ') scale(' +
      sc +
      ')">' +
      path('M-1.6 0 L-3.1 102 L3.1 102 L1.2 0Z', '#fff9f0') +
      path('M.55 0 L0 102 L3.1 102 L1.2 0Z', '#a9b8ee') +
      blades +
      '<circle r="3.3" fill="#fbf8f2"/><circle r="1.7" fill="#a9b8ee"/></g>'
    )
  }
  function town(y, k) {
    let buildings = ''
    for (let x = -4; x < 648;) {
      const w = 10 + Math.floor(rand() * 21),
        h = 12 + Math.floor(rand() * (n === 7 ? 85 : 55))
      buildings +=
        '<rect x="' + x + '" y="' + (y - h) + '" width="' + w + '" height="' + h + '" fill="' + c[k] + '"/>'
      if (rand() > 0.74)
        buildings +=
          '<rect x="' + (x + 2) + '" y="' + (y - h - 8) + '" width="3" height="10" fill="' + c[k] + '"/>'
      for (let i = 3; i < w - 3; i += 6)
        for (let l = 4; l < h; l += 7)
          if (rand() > 0.65)
            buildings +=
              '<rect x="' +
              (x + i) +
              '" y="' +
              (y - h + l) +
              '" width="3" height="3" fill="' +
              c[3] +
              '" opacity=".65"/>'
      x += w - 1
    }
    return buildings
  }
  if ([1, 6, 7, 8, 9].includes(n)) pic += town(201, 6)
  const hills = (x) => 176 + 15 * Math.sin((x - 12) / 106) + 3 * Math.sin(x / 32)
  pic += ridge(hills, fill(6), 1)
  if ([0, 5].includes(n)) {
    pic += turbine(365, 183, 63, -12) + turbine(540, 168, 75, -40) + turbine(456, 169, 102, 12)
  }
  if (n === 8)
    pic +=
      '<path d="M290 212V120H385V212" fill="' +
      c[7] +
      '"/><path d="M332 131H343V141H353V151H343V161H332V151H322V141H332Z" fill="#ffeadd"/>'
  if (n === 2) {
    pic += path('M-10 190Q240 153 660 185V290H-10Z', '#3f6be0')
    for (let i = 0; i < 15; i++)
      pic += path(
        'M' +
          (220 + i * 12) +
          ' 175 Q' +
          i * 38 +
          ' 199 ' +
          (i * 65 - 130) +
          ' 295H' +
          (i * 65 - 90) +
          ' Q' +
          (i * 38 + 22) +
          ' 199 ' +
          (222 + i * 12) +
          ' 175',
        '#ffb287',
      )
  } else if ([0, 3, 4, 9].includes(n)) {
    pic += path('M0 193Q266 184 640 190V290H0Z', fill('water'))
    for (let j = 0; j < 50; j++) {
      let x = num(rand() * 570),
        y = num(190 + rand() * 65)
      pic += path(
        'M' + x + ' ' + y + 'h' + num(5 + rand() * 66),
        'none',
        'stroke="#fff6e3" stroke-width=".95" opacity=".5"',
      )
    }
  }
  if ([1, 6, 7].includes(n)) pic += town(253, 7)
  const drift = [3, 9].includes(n) ? 13 : 0
  for (let k = 0; k < 2; k++) {
    const fn = (x) =>
      (k ? 206 : 176) +
      drift +
      (k ? 75 : 67) * Math.sin((Math.PI * x) / 650) +
      (k ? 15 : 7) * Math.sin(x / 80 + k * 3)
    const color = c[7 + k]
    pic += ridge(fn, color, 1.1)
    if (![2, 7].includes(n))
      for (let x = -4; x <= 645; x += 5 + rand() * 6) {
        const side = Math.abs(x - 330) / 330
        if (side < 0.24 && n !== 4) continue
        pic += tree(x, fn(x) + 3, (0.4 + rand() * 0.9) * (7 + 18 * side + (n === 4 ? 30 : 0)), color)
      }
  }
  if ([0, 3, 4, 5, 8, 9].includes(n))
    for (let [x, h] of [
      [6, 83],
      [25, 57],
      [43, 94],
      [64, 61],
      [86, 42],
      [103, 54],
      [536, 45],
      [561, 68],
      [590, 55],
      [611, 91],
      [637, 63],
    ])
      pic += tree(x, 276, h + (n === 4 ? 30 : 0), c[9])
  pic += '</svg>'
  scenes.set(n, pic)
  return pic
}
