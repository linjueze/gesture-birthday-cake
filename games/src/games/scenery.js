import { svg, g, p, e, rect, star, twinkle, shine, face, bow, heart } from '../components/art.js'

// Static scenery is rasterised once per scene. Repeating foreground layers move independently.
function layer(s, body, width = s.w, height = s.h) {
  const image = new Image()
  const xml = svg(body, `0 0 ${width} ${height}`).replace(
    '<svg ',
    `<svg width="${width * 2}" height="${height * 2}" `,
  )
  const buffer = document.createElement('canvas')
  image.onload = () => {
    buffer.width = width * 2
    buffer.height = height * 2
    buffer.getContext('2d').drawImage(image, 0, 0)
  }
  image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml)
  return (x = 0, y = 0) => {
    if (buffer.width === width * 2) s.ctx.drawImage(buffer, x, y, width, height)
  }
}
const repeat = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join('')
const fill = (id) => 'url(#' + id + ')'
const gradient = (id, ...colors) =>
  `<linearGradient id="${id}" x2="0" y2="1">${colors.map((color, i) => `<stop offset="${i / (colors.length - 1)}" stop-color="${color}"/>`).join('')}</linearGradient>`
const light = (id, color) =>
  `<radialGradient id="${id}"><stop stop-color="${color}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`
const cotton =
  p(
    'M-83 15C-97 8 -83 -13 -63 -8Q-59 -35 -32 -25C-24 -66 32 -64 38 -26Q64 -31 66 -8Q97 -9 85 15Z',
    '#ffe9d7',
    0,
  ) + p('M-83 15Q-88 -1 -58 6Q-55 -13 -24 -5Q-9 -37 27 -11Q59 -15 61 4Q86 -2 85 15Z', '#ffb8ce', 0)
const sprinkle = (x, y, color, r) => g(x, y, 1, p('M-3 0H3', 'none', 3.5, color), r)
function mountain(x, y, size, color) {
  return g(
    x,
    y,
    size,
    rect(-62, 0, 124, 310, color, 62, 0) +
      p(
        'M-63 65Q-61 -1 0 -1Q60 -1 62 52Q56 73 38 60Q23 44 20 74Q13 100 0 78Q-2 51 -28 73Q-45 90 -45 61Q-54 74 -63 65Z',
        '#ffd8e1',
        2,
        '#ffffff66',
      ) +
      shine('M-43 37Q-34 15 -9 13', 7) +
      sprinkle(-11, 38, '#ed91ac', 33) +
      sprinkle(29, 23, '#9a95e3', -12) +
      sprinkle(9, 59, '#fff9d0', -39) +
      p('M-43 98V127', 'none', 10, '#ffffff45'),
  )
}
const lolly = (color) =>
  rect(-4, -75, 8, 83, '#ffe1b6', 3, 2) +
  e(0, -75, 31, 31, color, 3) +
  p(
    'M-21 -53C-32 -75 -17 -99 4 -97C30 -95 31 -60 7 -57C-10 -54 -19 -80 -1 -83Q14 -85 9 -72Q6 -66 1 -70',
    'none',
    7,
    '#fff1d0',
  ) +
  bow(1, -40, 0.56, color, -9)
export function valley(s, floor) {
  const { w } = s
  const moon = layer(
    s,
    light('sun', '#ffcb7e') +
      g(
        w * 0.76,
        128,
        1,
        e(0, 0, 104, 104, fill('sun')) +
          p('M17 -43C-57 -55 -67 48 5 47Q40 44 48 10C18 35 -22 -9 17 -43Z', '#ffe698', 2, '#fffced') +
          face(-16, 10, 0.68, 'happy') +
          star(32, -21, 0.95, '#fff29a', 18),
      ),
  )
  const hills = layer(
    s,
    repeat(6, (i) => g(91 + i * 196, i % 2 ? 89 : 54, 0.7 + (i % 3) * 0.12, cotton)) +
      repeat(9, (i) => mountain(i * 142, 144 + 40 * Math.sin(4 * i), 1.35, '#987dc9')) +
      repeat(7, (i) =>
        mountain(98 + i * 169, 178 + 50 * Math.cos(i * 2), 1.54, ['#ac80ca', '#978dd4', '#d499c6'][i % 3]),
      ),
    1210,
    390,
  )
  const garden = layer(
    s,
    repeat(6, (i) =>
      g(
        70 + i * 198,
        162,
        0.74 + (i % 3) * 0.2,
        lolly(['#ff859b', '#9b82e6', '#68dac3'][i % 3]),
        i % 2 ? 14 : -10,
      ),
    ) +
      repeat(34, (i) => e(18 + i * 35, 163, 34, 25 + ((i * 23) % 39), i % 3 ? '#51acaf' : '#4290ab', 1)) +
      repeat(46, (i) => e(15 + i * 26, 169, 26, 21 + ((i * 29) % 27), i % 3 ? '#70d4ac' : '#98e5b1')) +
      repeat(36, (i) =>
        g(
          16 + i * 33,
          152 - (i % 4) * 5,
          0.8,
          i % 4
            ? e(0, 0, 3, 3, '#fff9a7')
            : repeat(5, (k) => g(0, 0, 1, e(0, -6, 4, 5, '#fff5e4'), k * 72)) + e(0, 0, 4, 4, '#ffad43'),
        ),
      ),
    1188,
    180,
  )
  return (x, t) => {
    s.ctx.globalAlpha = 0.55
    const far = -(x * 0.21) % 1210
    hills(far, floor - 365)
    hills(far + 1210, floor - 365)
    s.ctx.globalAlpha = 1
    moon(0, Math.sin(t * 0.75) * 4)
    s.ctx.globalAlpha = 0.72
    const near = -(x * 0.63) % 1188
    garden(near, floor - 162)
    garden(near + 1188, floor - 162)
    s.ctx.globalAlpha = 1
  }
}
const crystal = (color) =>
  p('M-17 5L-17 -46L-4 -69L18 -46L17 5Z', color, 2, '#56457a') +
  p('M-16 -45L-4 -68L-6 -38L-5 4H-16Z', '#ffffff73', 0) +
  p('M-6 -38L17 -46L-5 -68Z', '#ffffff47', 0) +
  shine('M-12 -36V-23', 2.8)
function geode(x, y, scale, angle) {
  return g(
    x,
    y,
    scale,
    g(-15, -2, 0.9, crystal('#9879e7'), -23) +
      g(13, 0, 1.3, crystal('#739cee'), 14) +
      g(-1, 0, 0.74, crystal('#5fe5ee'), -7) +
      twinkle(6, -57, 0.77, '#ffffff'),
    angle,
  )
}
const lantern =
  p('M0 -150V-30', 'none', 3, '#5c3d54') +
  e(0, 0, 68, 79, fill('fire')) +
  rect(-13, -18, 26, 36, '#ffb344', 6, 3) +
  rect(-8, -14, 16, 28, '#ffef8e', 5, 0) +
  p('M-19 -17L0 -33L19 -17Z', '#f29759') +
  rect(-15, 14, 30, 7, '#bb6450') +
  shine('M-3 5V-4')
export function cavern(s, top) {
  const { w, h } = s
  const rocks = repeat(5, (i) =>
    p(
      `M0 ${top + 33 + i * 85}q${w * 0.22} -48 ${w * 0.49} 0t${w * 0.51} -5V${h}H0Z`,
      i % 2 ? '#75467b55' : '#311f514f',
      1,
      '#e697ba2b',
    ),
  )
  const border = repeat(22, (i) =>
    g(
      13 + (i * (w - 26)) / 21,
      top,
      1,
      p(`M-26 0L-16 ${16 + ((i * 7) % 26)}L4 ${26 + ((i * 17) % 24)}L24 1Z`, '#342341', 1, '#291d39'),
    ),
  )
  const side =
    repeat(8, (i) =>
      g(
        0,
        top + 37 + i * 66,
        0.79 + (i % 3) * 0.16,
        p('M-10 -60L27 -44L40 -7L24 38L-12 49Z', '#39263f', 2, '#221a34') +
          p('M0 -42L27 -44L40 -7L22 -18Z', '#6a425e', 0),
      ),
    ) +
    geode(12, h - 102, 0.63, 28) +
    geode(3, h, 1.1, 15) +
    geode(10, top + 34, 0.76, 149)
  return layer(
    s,
    light('fire', '#ffd16c') +
      light('ice', '#867af2') +
      gradient('beam', '#99545b', '#653449') +
      rocks +
      e(w * 0.64, h * 0.82, w * 0.41, h * 0.4, fill('ice')) +
      repeat(74, (i) =>
        e(16 + ((i * 137) % (w - 32)), top + ((i * 83) % (h - top)), 2 + (i % 5), 1 + (i % 3), '#ffceb222'),
      ) +
      border +
      side +
      g(w, 0, '-1 1', side) +
      rect(0, 0, w, top, '#241f46', 0, 0) +
      repeat(7, (i) => g(20 + (i * w) / 6, top - 4, 0.63, crystal('#6d539c'), -12)) +
      g(w * 0.29, top - 48, 0.8, lantern) +
      g(w * 0.71, top - 48, 0.8, lantern) +
      rect(-5, top - 16, w + 10, 23, fill('beam'), 3, 2) +
      rect(-5, top - 16, w + 10, 7, '#f4b56d', 2, 1) +
      repeat(10, (i) =>
        g(
          24 + ((w - 48) * i) / 9,
          top,
          1,
          e(0, 0, 3, 3, '#fdb554', 1) + p('M7 1L25 0', 'none', 2, '#ffb36866'),
        ),
      ),
  )
}
export function bakery(s) {
  const { w, h } = s
  const count = s.mobile ? 9 : 17
  const panel = w / count
  const jars = repeat(5, (i) =>
    g(
      19 + i * 47,
      0,
      0.72,
      rect(-23, -56, 46, 54, '#e2ecff42', 9, 2) +
        repeat(9, (j) =>
          e(
            -12 + (j % 3) * 12,
            -12 - Math.floor(j / 3) * 12,
            6,
            6,
            ['#f7cf92', '#e78db4', '#8eebde'][(j + i) % 3],
          ),
        ) +
        rect(-25, -65, 50, 13, '#ca637b', 5, 2) +
        shine('M-14 -45V-30'),
    ),
  )
  return layer(
    s,
    gradient('wood', '#76476c', '#513456') +
      light('cake', '#fa95ac') +
      light('bulb', '#ffca79') +
      repeat(Math.ceil(w / 86), (i) =>
        g(
          i * 86,
          0,
          1,
          rect(0, 0, 86, h, '#412d5b2b', 0, 1) +
            repeat(3, (j) =>
              p(`M${12 + j * 22} 0q28 ${h * 0.29} 0 ${h * 0.52}t0 ${h * 0.5}`, 'none', 2, '#deabdb10'),
            ),
        ),
      ) +
      e(w * 0.5, h * 0.53, w * 0.7, h * 0.7, fill('cake')) +
      `<g opacity=".59">${g(0, h - 32, 1, jars) + g(w, h - 32, '-1 1', jars)}</g>` +
      rect(-4, h - 36, w + 8, 42, fill('wood'), 4, 2) +
      repeat(Math.ceil(w / 52), (i) =>
        p(`M${i * 52 - 26} ${h - 36}q26 35 52 0`, '#ffd2b884', 1, '#fdd2df55'),
      ) +
      p(`M0 38Q${w / 2} 102 ${w} 38`, 'none', 2.4, '#bd8a88') +
      repeat(count, (i) => {
        const f = (i + 0.5) / count
        return g(w * f, 38 + 128 * f * (1 - f), 1, e(0, 3, 20, 20, fill('bulb')) + e(0, 3, 4, 6, '#fff4c7'))
      }) +
      repeat(count, (i) =>
        g(
          i * panel,
          0,
          1,
          p(`M0 -4V24q${panel / 2} 41 ${panel} 0V-4Z`, i % 2 ? '#f898ab' : '#ffedc7', 2, '#874661') +
            p(`M5 21q${panel / 2 - 5} 29 ${panel - 10} 0`, 'none', 3, '#ffffff69'),
        ),
      ),
  )
}
export function cosmos(s, grid = false) {
  const { w, h } = s
  const body =
    light('nebula', grid ? '#177a93' : '#804ba8') +
    light('dust', grid ? '#584b9b' : '#4368cb') +
    e(w * 0.11, h * 0.11, w * 0.72, h * 0.83, fill('nebula')) +
    e(w * 0.93, h * 0.85, w * 0.67, h * 0.64, fill('dust')) +
    repeat(148, (i) =>
      e(
        (i * 139) % w,
        (i * 367) % h,
        1 + (i % 3) * 0.4,
        1 + (i % 3) * 0.4,
        i % 3 ? '#d0daff61' : '#ffffb89c',
      ),
    ) +
    repeat(4, (i) =>
      g(
        40 + (i % 2) * (w - 155),
        h * (i % 2 ? 0.52 : 0.23) + Math.floor(i / 2) * h * 0.45,
        0.9,
        p('M0 0L55 -31L104 -3L94 44L63 64L55 107', 'none', 1.5, '#dbd4fd44') +
          twinkle(0, 0, 0.5) +
          twinkle(55, -31, 0.46) +
          twinkle(104, -3, 0.32) +
          twinkle(94, 44, 0.47) +
          twinkle(63, 64, 0.32) +
          twinkle(55, 107, 0.52),
        i * 36,
      ),
    )
  return layer(s, body)
}
export const saturn =
  e(0, 0, 37, 37, '#9385e5', 2) +
  p('M-32 -17Q1 -30 31 -18M-32 16Q0 5 36 8', 'none', 10, '#c097dd') +
  p('M-36 -9C-127 2 17 34 64 9Q72 -1 36 -9Q102 18 -46 4 -53 -4Z', '#ffd597', 2) +
  shine('M-23 -19L-13 -25')
export const pinkMoon =
  e(0, 0, 40, 40, '#e394ba', 2) +
  e(-5, -6, 33, 32, '#ffc5bf') +
  [
    [-16, -20, 9],
    [16, 3, 12],
    [-12, 15, 6],
  ]
    .map(([x, y, r]) => e(x, y, r, r, '#d488b1') + e(x + 2, y + 2, r - 2, r - 2, '#ec97b8'))
    .join('') +
  heart(26, -16, 0.52)
