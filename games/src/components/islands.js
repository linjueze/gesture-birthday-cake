import {
  svg,
  g,
  p,
  e,
  rect,
  txt,
  shine,
  star,
  twinkle,
  heart,
  face,
  bunny,
  bear,
  berry,
  snake,
  jet,
  cake,
  diamond,
  gift,
  cloud,
  donut,
} from './art.js'

const palettes = [
  ['#b8f68c', '#68d884', '#c5836c', '#86506a'],
  ['#ffe99a', '#ffa542', '#ce7352', '#944c59'],
  ['#fff0da', '#ff91b2', '#ef9b7c', '#c96181'],
  ['#c0ffdb', '#51d5ae', '#49af99', '#43758b'],
  ['#d8c4ff', '#a788fa', '#9081ec', '#6253b0'],
]
function base(i) {
  const [light, mid, earth, shade] = palettes[i]
  const stone =
    p(
      'M22 145Q18 174 42 177Q43 195 70 193Q75 209 96 205Q117 231 140 206Q155 212 175 193Q195 194 199 177Q224 170 216 142Z',
      shade,
      4,
    ) +
    p(
      'M25 146Q32 176 53 170Q63 195 78 186Q94 204 104 192Q128 215 141 191Q165 202 181 178Q205 178 215 143Z',
      earth,
      0,
    ) +
    [44, 83, 115, 162, 190].map((x, j) => rect(x, [161, 182, 199, 177, 164][j], 10, 7, light, 3, 0)).join('')
  const frosting =
    p(
      'M14 134Q11 162 39 161Q53 177 79 169Q98 187 121 171Q143 185 163 169Q187 176 199 160Q229 165 226 133Z',
      mid,
      4,
    ) +
    e(120, 134, 106, 30, light, 3.5) +
    e(120, 134, 96, 22, mid) +
    e(118, 130, 94, 21, light)
  return stone + frosting + e(120, 139, 68, 12, '#53164626')
}
const tuft = (x, y, s, c = '#74df87') =>
  g(
    x,
    y,
    s,
    p('M-17 3Q-33 -14 -16 -13Q-12 -35 0 -17Q18 -24 15 -10Q33 3 16 5Z', c) + shine('M-11 -10L-10 -13', 3),
  )
const flower = (x, y, s) =>
  g(
    x,
    y,
    s,
    Array.from({ length: 5 }, (_, j) => g(0, 0, 1, e(0, -7, 5, 6, '#fff9ea', 1.5), 72 * j)).join('') +
      e(0, 0, 5, 5, '#ffc44d', 1.6),
  )
const coin = (x, y, s, r) =>
  g(
    x,
    y,
    s,
    e(0, 0, 15, 19, '#ffad38', 3) +
      e(0, -1, 12, 16, '#ffe969', 2) +
      p('M0 -8V5', 'none', 4, '#e08836') +
      shine('M-8 -6L-5 -10', 3),
    r,
  )
const gem = (x, y, s, r) =>
  g(
    x,
    y,
    s,
    p('M-20 23V-16L0 -36L19 -16V23Z', '#81dffa') +
      p('M0 -36V20L18 19V-16Z', '#7694ff', 2) +
      shine('M-13 3V-12L-7 -18'),
    r,
  )
function runner() {
  return (
    g(62, 83, 0.76, cloud) +
    tuft(58, 127, 1.4) +
    tuft(173, 119, 1.55, '#66c985') +
    g(
      177,
      83,
      0.95,
      rect(-23, -24, 46, 46, '#ffac30', 8, 3.5) +
        rect(-22, -23, 44, 39, '#ffdc50', 6, 2) +
        txt(0, 10, '?', 36, '#ac542a') +
        shine('M-14 -15L-10 -15') +
        e(15, 9, 2, 2, '#bf6e30'),
      9,
    ) +
    g(110, 84, 1.4, bunny, 10) +
    coin(49, 73, 0.76, -19) +
    coin(175, 33, 0.8, 21) +
    g(
      49,
      130,
      0.88,
      rect(-9, -13, 20, 25, '#fff6cc', 8) +
        p('M-22 -8C-37 -8 -19 -39 0 -39C21 -39 34 -9 21 -8Z', '#ff6965') +
        e(-10, -23, 6, 6, 'white') +
        e(10, -18, 5, 5, 'white') +
        face(0, 1, 0.29),
    ) +
    tuft(190, 138, 0.93) +
    flower(182, 130, 0.81) +
    flower(71, 145, 0.63) +
    flower(155, 147, 0.5)
  )
}
function gold() {
  const hook =
    p('M151 72Q211 57 198 106', 'none', 6) +
    p('M151 72Q211 57 198 106', 'none', 2, '#ffcf8c') +
    p('M197 96Q174 104 180 120L188 110 197 105Q214 111 209 121Q224 109 197 96Z', '#ffdc50')
  return (
    gem(49, 108, 0.88, -17) +
    gem(66, 109, 0.91, 4) +
    coin(177, 61, 0.84, 24) +
    hook +
    g(113, 78, 1.12, bear) +
    rect(58, 119, 103, 18, '#b97245', 6, 3.5) +
    rect(55, 114, 112, 14, '#ffb456', 4, 3.5) +
    e(147, 107, 23, 23, '#9a5e4e', 3) +
    e(147, 107, 17, 17, '#ffbc4f', 3) +
    e(147, 107, 7, 7, '#976369', 3) +
    [0, 1, 2].map((j) => e(64, 144 - j * 8, 19, 7, '#ffbc39', 2.3)).join('') +
    coin(85, 138, 0.76, 10) +
    g(179, 134, 0.58, gift(), 9) +
    g(40, 128, 0.47, diamond, -15) +
    twinkle(69, 94) +
    twinkle(189, 84, 0.8)
  )
}
function sugar() {
  return (
    g(177, 92, 0.89, donut, 18) +
    g(53, 99, 0.77, cake, -12) +
    g(115, 82, 1.4, berry, -12) +
    p('M24 127Q16 99 43 101Q59 83 75 106Q101 107 97 132Z', '#fffbea') +
    g(56, 133, 0.56, donut, -12) +
    g(167, 133, 0.66, cake, 9) +
    e(195, 137, 13, 12, '#8277db', 3) +
    shine('M190 132L192 131', 3) +
    p('M14 117 Q152 127 225 29Q170 131 35 127Z', '#fffbd5', 2, '#ffbf58') +
    twinkle(205, 53, 1.58, 'white') +
    twinkle(163, 86, 0.74) +
    heart(65, 44, 0.68, '#ff799d', -18)
  )
}
function rainbow() {
  const beads = [
    [198, 99],
    [192, 118],
    [175, 133],
    [152, 139],
    [127, 137],
    [108, 121],
    [99, 103],
  ]
  return (
    tuft(49, 121, 1.28, '#5dcb91') +
    tuft(171, 122, 1.46) +
    beads
      .map(([x, y], j) =>
        g(
          x,
          y,
          0.57 + j * 0.075,
          e(
            0,
            0,
            24,
            22,
            ['#b599ff', '#7ecbff', '#6de9df', '#ff9fbd', '#ffb25d', '#ffea74', '#a3e97a'][j],
            3.5,
          ) + shine('M-15 -6L-10 -11'),
        ),
      )
      .join('') +
    g(103, 80, 1.42, snake, 10) +
    g(58, 133, 0.64, cake, -7) +
    star(181, 59, 1.28, '#ffe255', 12) +
    face(181, 59, 0.4) +
    flower(197, 143, 0.68) +
    flower(82, 149, 0.54) +
    twinkle(206, 83, 0.89) +
    heart(151, 28, 0.57, '#ff96ac', 11)
  )
}
function space() {
  return (
    gem(183, 113, 1.06, 25) +
    gem(167, 120, 0.85, 4) +
    g(126, 134, 1.69, cloud) +
    g(60, 142, 0.67, cloud) +
    p('M46 133L98 68L118 98Z', '#ff975c') +
    p('M16 83Q2 101 40 134Q92 182 231 162Q164 204 36 150Q-13 119 16 83Z', '#ffcd78', 3) +
    g(118, 76, 1.33, jet, 34) +
    star(47, 89, 0.93, '#ffdc5a', -17) +
    star(181, 132, 0.83, '#ffea75', 12) +
    g(
      188,
      54,
      0.64,
      e(0, 0, 24, 23, '#ff9bc0', 4) +
        p('M-22 -7C-84 -4 -21 20 26 7Q56 -3 22 -7Q73 9 -24 5Q-50 -1 -22 -7Z', '#ffe283'),
      -27,
    )
  )
}
export function island(i, done) {
  const body = [runner, gold, sugar, rainbow, space][i]()
  const badge =
    e(36, 37, 21, 21, '#55354b', 3) +
    e(36, 34, 21, 21, done ? '#8bf1bf' : '#ffe284', 3.4) +
    e(36, 34, 16.5, 16.5, 'none', 0) +
    shine('M23 29Q26 21 34 20', 3) +
    (done ? p('M27 34L34 41L46 27', 'none', 5) : txt(36, 43, i + 1, 25))
  return svg(
    base(i) + body + twinkle(218, 97, 0.86) + twinkle(80, 14, 0.56) + badge,
    '-4 -5 248 231',
    'island',
  )
}
