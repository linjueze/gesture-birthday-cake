import { svg, g, p, e, rect, star, twinkle, face, crown, shine, heart } from './art.js'
import { envelope } from './envelope.js'
import { LETTERS_CONFIG } from '../config.js'

// Rounded monoline lettering with separate outline, extrusion and icing.
const glyphs = [
  [0, 0, -8, 'M-26 -18 C-19 -49 31 -44 25 -14 Q22 0 -25 35 H29', 23],
  [72, -5, -4, 'M-18 -22 L3 -38 V35', 24],
  [151, -3, 3, 'M-31 -26V-13H31V-26 M0 -34V-13 M-8 -9Q-17 4 -33 9 M-14 1H30Q21 27 -26 35 M-12 17L-4 22', 12],
  [244, -10, -4, 'M-20 -26Q-25 -11 -33 -5 M-23 -15H29 M1 -34V30 M-23 7H25 M-34 31H34', 13],
  [330, -9, 2, 'M-26 33V-29H26V33 M-24 0H24 M-24 30H24', 14],
  [418, -9, -4, 'M-32 -10H32M1 -33Q4 11 -33 32 M3 -4Q13 22 33 31', 15],
  [513, -3, 4, 'M-29 -7V-32H29V-7H-29 M-14 -20H15 M-23 34V5H23V34 M-19 19H19 M-20 33H20', 10],
  [
    610,
    1,
    7,
    'M-31 34V-30H-11L-17 -8Q-2 19 -23 15 M-4 -13L12 -32L34 -14 M5 -7H22 M-4 7L0 18 M11 4L14 14 M31 5L23 29 M-6 31H34',
    10.5,
  ],
]
function lettering() {
  return (
    [
      [16, 6, '#37213e'],
      [14, 3, '#fff4d9'],
      [10, 2, '#542e42'],
      [4, 4, '#bf5161'],
      [0, 0],
    ]
      .map(([border, dy, color]) =>
        glyphs
          .map(([x, y, r, path, w], i) =>
            g(
              x,
              y + dy,
              1,
              p(path, 'none', w + border, color || (i < 2 ? '#ffcf4e' : i < 5 ? '#fff6db' : '#ff99a6')),
              r,
            ),
          )
          .join(''),
      )
      .join('') +
    shine('M-24 -26Q-18 -35 -4 -35M52 -29L65 -38M-27 38L-17 38', 5) +
    crown(-31, -56, 1.32, -24)
  )
}
export function title() {
  return `<div class="headline">${svg(lettering(), '-82 -100 764 178', 'lettering')}
    <div class="airmail">${envelope(LETTERS_CONFIG[1], true)}</div>
    ${svg(g(33, 51, 1.28, star(0, 0, 1.25) + face(0, 1, 0.46), -21) + star(18, 97, 0.53, '#ff96a8', 12) + twinkle(80, 90, 1.1), '0 0 100 125', 'title-star')}</div>`
}
export const icons = {
  sound: svg(
    p('M-21 -8H-11L3 -20V20L-11 8H-21Z', '#fff2cf', 3, '#fff2cf') +
      p('M12 -9Q20 0 12 9M19 -16Q33 0 19 16', 'none', 4.5, '#fff2cf'),
    '-29 -29 60 60',
  ),
  mute: svg(
    p('M-23 -8H-14L0 -20V20L-14 8H-23Z', '#fff2cf', 3, '#fff2cf') + shine('M10 -8L25 8M10 8L25 -8', 5),
    '-29 -29 60 60',
  ),
  help: svg(
    shine('M-11 -7C-10 -22 14 -21 11 -8Q10 -4 3 0Q0 2 0 6', 6) + e(0, 16, 3.6, 3.6, '#fff9de'),
    '-29 -29 58 58',
  ),
  lock: svg(
    p('M-12 0V-9A12 12 0 0 1 12 -9V0', 'none', 6, '#ffe1a1') +
      rect(-19, -6, 38, 28, '#ffe1a1', 6, 0) +
      p('M0 5V13', 'none', 5) +
      e(0, 5, 4, 4, '#60405f'),
    '-24 -24 48 48',
  ),
  slot: svg(
    rect(-22, -15, 44, 30, '#3d4269', 5, 0) +
      p('M-21 -11L0 3L21 -11', 'none', 3, '#9094b9') +
      `<rect x="-22" y="-15" width="44" height="30" rx="5" stroke="#acafd1" stroke-width="2.7"/>` +
      heart(0, 3, 0.37, '#b8bbdb'),
    '-28 -23 56 46',
  ),
  back: svg(shine('M17 0H-17L-2 -14M-17 0L-2 14', 5), '-25 -25 50 50'),
}
function landscape() {
  const layers = [
    [
      '#343771',
      '#525895',
      'M-10 24Q80 -4 114 80Q209 50 250 150Q295 126 359 174Q441 127 526 190Q628 149 678 201Q810 118 887 183Q947 115 1037 139Q1051 60 1151 80Q1181 18 1290 27',
    ],
    [
      '#292b59',
      '#4c4e88',
      'M-10 95Q49 52 121 121Q225 88 273 180Q346 145 383 194Q501 143 562 219Q663 176 732 224Q824 161 893 194Q947 150 1002 177Q1030 114 1131 137Q1185 49 1290 86',
    ],
    [
      '#1b2045',
      '#373b71',
      'M-10 139Q54 110 102 168Q190 134 232 209Q354 181 420 244H838Q916 186 993 208Q1057 157 1142 176Q1186 121 1290 132',
    ],
  ]
  return svg(
    layers.map(([a, b, d]) => p(d + 'V250H-10Z', a, 3, b)).join('') +
      [
        [56, 130],
        [199, 172],
        [317, 208],
        [1216, 124],
        [1104, 195],
        [977, 177],
      ]
        .map(([x, y], i) => twinkle(x, y, i % 2 ? 0.75 : 1.2, '#888bd1'))
        .join(''),
    '0 0 1280 235',
    'horizon',
  )
}
function planet() {
  return svg(
    e(0, 0, 33, 33, '#968bf4', 3) +
      p('M-27 -14Q0 -22 31 -12M-24 14Q2 22 24 13', 'none', 8, '#bcb1ff') +
      p('M-32 -9C-107 -5 -44 22 35 11Q92 1 32 -9Q96 6 -21 5Q-62 2 -32 -9Z', '#ffce8c', 3) +
      shine('M-21 -16L-16 -20', 5),
    '-66 -45 132 90',
    'planet',
  )
}
// A string of warm lights frames the map without crossing the header controls.
function garland(side) {
  const wire = p('M-16 12 Q100 118 252 -18', 'none', 2, '#cfa07d')
  const drops = Array.from({ length: 11 }, (_, i) => {
    const t = (i + 1) / 12
    const x = -16 * (1 - t) ** 2 + 200 * t * (1 - t) + 252 * t * t
    const y = 12 * (1 - t) ** 2 + 236 * t * (1 - t) - 18 * t * t
    const color = ['#ffb6ac', '#ffdd7c', '#8fe9e0'][i % 3]
    return g(
      x,
      y,
      1,
      i % 4 === 1
        ? p('M0 0V21', 'none', 1.7, '#e3c390') + star(0, 24, 0.62, color, i % 2 ? 10 : -8)
        : e(0, 2, 4, 5, color, 1.2),
    )
  }).join('')
  return svg(wire + drops + star(251, -17, 0.63, '#ffd48b', 12), '0 0 244 110', 'garland ' + side)
}
function trail() {
  const dots = Array.from({ length: 44 }, (_, i) => {
    const u = i / 43
    const x = 195 * u,
      y = 42 + 18 * Math.sin(u * Math.PI * 2.2) + 26 * u
    return i % 10 === 0 ? twinkle(x, y, 0.44, '#fff0bd') : e(x, y, 1.15, 1.15, '#ffdc95')
  }).join('')
  return svg(dots + g(190, 73, 0.7, heart(0, 0, 1, '#ffa7b6'), 19), '0 0 206 100', 'stitch')
}
export function nightSky() {
  let seed = 156
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const dots = Array.from({ length: 215 }, (_, i) => {
    const x = rand() * 100,
      y = rand() * 100,
      s = i % 9 === 0 ? 7 + rand() * 12 : rand() * 2.7 + 1
    return `<i style="left:${x}%;top:${y}%;width:${s}px;animation-delay:-${rand() * 5}s">${i % 9 === 0 ? svg(twinkle(0, 0, 1, i % 2 ? '#ffd880' : '#c5cdff'), '-11 -12 22 24') : ''}</i>`
  }).join('')
  const moon =
    p('M19 -35C-49 -57 -57 46 9 40Q38 36 44 9C15 30 -14 -15 19 -35Z', '#ffdb77', 3) +
    shine('M-21 -14Q-18 -23 -9 -26') +
    face(-13, 10, 0.58, 'blush') +
    star(33, -16, 0.8, '#ffe887', 18)
  return (
    dots +
    landscape() +
    garland('left') +
    garland('right') +
    trail() +
    planet() +
    svg(moon, '-48 -48 100 96', 'moon') +
    '<b class="meteor"></b><b class="meteor second"></b>'
  )
}
