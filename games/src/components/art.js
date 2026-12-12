// Each sprite uses local coordinates, shared by the map SVGs and canvas games.
export const ink = '#502e43'
export const svg = (body, box = '-60 -60 120 120', cls = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" class="${cls}" aria-hidden="true" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`
export const g = (x, y, s, body, r = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${body}</g>`
export const p = (d, fill = 'none', width = 3, stroke = ink) =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`
export const e = (x, y, rx, ry, fill, w = 0) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke-width="${w}"/>`
export const rect = (x, y, width, height, fill, r = 5, w = 3) =>
  `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${r}" fill="${fill}" stroke-width="${w}"/>`
export const txt = (x, y, label, size, color = ink) =>
  `<text x="${x}" y="${y}" text-anchor="middle" font-family="Arial,sans-serif" font-size="${size}" font-weight="1000" stroke-width="0" fill="${color}">${label}</text>`
export const shine = (d, w = 4) => p(d, 'none', w, '#fffef3')
export const twinkle = (x, y, s = 1, c = '#fff6b8') =>
  g(x, y, s, p('M0 -11 Q1 -1 9 0 Q1 1 0 11 Q-1 1 -9 0 Q-1 -1 0 -11', c, 1, c))
export const star = (x = 0, y = 0, s = 1, c = '#ffda54', r = 0) =>
  g(
    x,
    y,
    s,
    p(
      'M-6 -8 L-2 -16 Q0 -20 3 -15 L7 -8 16 -7 Q21 -6 17 -2 L10 5 12 14 Q12 19 7 16 L0 12 -9 16 Q-13 17 -12 12 L-10 5 -17 -2 Q-21 -7 -15 -7Z',
      c,
      2.5,
    ) + shine('M-3 -7L0 -13', 2.5),
    r,
  )
export const heart = (x, y, s = 1, c = '#ff6a89', r = 0) =>
  g(
    x,
    y,
    s,
    p('M0 -7 C-15 -24 -29 -2 0 15 C29 -2 15 -24 0 -7Z', c, 2.5) + shine('M-10 -4Q-10 -7 -7 -7', 2.5),
    r,
  )
export const crown = (x = 0, y = 0, s = 1, r = -10) =>
  g(
    x,
    y,
    s,
    p('M-19 8L-23 -12 -10 -5 0 -20 11 -5 23 -12 19 8Z', '#ffcf40') +
      rect(-20, 5, 40, 8, '#ffad3c', 4, 2.6) +
      e(-23, -12, 3.5, 3.5, '#ffec73', 2) +
      e(23, -12, 3.5, 3.5, '#ffec73', 2) +
      e(0, -20, 4, 4, '#ffed78', 2) +
      shine('M-15 1L-16 -4M-4 -6L-1 -10', 2.6) +
      e(1, -2, 3.5, 4, '#ff6785', 1.5),
    r,
  )
export const bow = (x, y, s = 1, c = '#ff7197', r = 0) =>
  g(
    x,
    y,
    s,
    p('M0 0Q-31 -27 -27 -3Q-31 22 0 5Q31 22 27 -3Q30 -27 0 0Z', c) +
      p('M-15 0L15 0') +
      rect(-7, -7, 14, 16, c) +
      shine('M-21 -5L-17 -5M-2 -2L0 -2', 3),
    r,
  )
export function face(x = 0, y = 0, s = 1, mood = 'smile') {
  const eye = (a) =>
    mood === 'starry'
      ? star(a, 0, 0.4)
      : mood === 'happy' || (mood === 'wink' && a > 0)
        ? p(`M${a - 5} 1q5 -9 10 0`, 'none', 3.8)
        : e(a, 0, 4.2, 6.4, ink) + e(a - 1, -2.6, 1.55, 1.8, '#fff')
  return g(
    x,
    y,
    s,
    e(-22, 8, 7, 4, '#ff969c') +
      e(22, 8, 7, 4, '#ff969c') +
      eye(-15) +
      eye(15) +
      (mood === 'blush'
        ? p('M-7 6q4 7 7 1q4 6 7 -1', 'none', 2.7)
        : mood === 'happy' || mood === 'wink'
          ? p('M-6 5Q0 7 6 5C5 17 -5 17 -6 5Z', '#fa7982', 2.5)
          : p('M-6 6Q0 14 6 6', 'none', 3)),
  )
}
export const bunny =
  p(
    'M-24 -12 C-52 -52 -24 -62 -12 -40 L-4 -24 C-2 -70 28 -62 18 -22 C55 -2 38 35 5 31 C-42 38 -55 3 -24 -12Z',
    '#fff4df',
    3.7,
  ) +
  p('M-20 -21Q-33 -40 -28 -42Q-23 -44 -15 -23M4 -26Q7 -46 11 -45Q15 -43 10 -26', '#ffa7ac', 0) +
  p('M-36 11 Q-24 31 17 22Q34 21 36 6Q37 32 4 30Q-30 35 -36 11', '#ffd3a7', 0) +
  face(4, 2, 1.03, 'wink') +
  p(
    'M-28 23Q-52 20 -46 31Q-37 41 -19 30L-10 30Q-14 49 -26 43Q-36 39 -28 30M10 30 Q26 15 33 28Q39 41 15 39Z',
    '#fff2da',
  ) +
  p('M-25 23Q-6 33 15 25L11 35Q-14 42 -27 30Z', '#fc6479') +
  star(-18, 32, 0.39) +
  crown(-6, -29, 0.88, -12)
export const bear =
  e(-32, -21, 15, 15, '#ca7543', 3.5) +
  e(32, -21, 15, 15, '#ca7543', 3.5) +
  e(-32, -21, 9, 9, '#ffcf91') +
  e(32, -21, 9, 9, '#ffcf91') +
  rect(-27, 14, 54, 35, '#5997da', 14) +
  p('M-39 0C-39 -47 38 -47 39 0C48 41 -49 41 -39 0Z', '#e99c56', 3.5) +
  e(0, 11, 17, 13, '#ffdfa5') +
  face(0, 2, 1.04, 'blush') +
  e(0, 6, 4, 3, ink) +
  p('M-28 -26 L-15 -59Q-13 -63 -10 -58L2 -28Z', '#ff8294') +
  p('M-23 -38L-11 -50L-7 -42L-21 -29Z', '#ffe571', 0) +
  star(-13, -57, 0.52) +
  rect(-31, -32, 35, 9, '#ffdea1') +
  bow(0, 33, 0.6, '#ff6864') +
  e(-25, 36, 10, 9, '#f4b35e', 3) +
  e(25, 36, 10, 9, '#f4b35e', 3)
export const berry =
  p('M0 44C-22 43 -65 -28 -14 -32Q0 -35 15 -32C63 -29 23 44 0 44Z', '#ff4e68', 3.4) +
  p('M-30 -16Q-9 -37 20 -23Q34 -14 27 -3Q4 35 -12 31Q-33 10 -30 -16', '#ff757c', 0) +
  p(
    'M-3 -33Q-6 -51 0 -50L5 -36Q19 -47 27 -37L16 -32Q29 -29 27 -21L8 -24Q9 -12 3 -13L-7 -24Q-22 -14 -26 -20L-18 -31 -29 -34Q-26 -43 -3 -33',
    '#82d968',
  ) +
  face(0, -2, 0.9, 'happy') +
  shine('M-26 -12L-27 -8M-10 18L-9 20M8 20L7 22M1 31L1 32M21 -16L20 -13', 3.4)
export const snake =
  p('M-39 7Q-41 -32 -6 -34Q28 -38 34 -13Q51 17 18 27Q-37 38 -39 7Z', '#91e472', 3.6) +
  e(3, 10, 31, 17, '#fff6ce') +
  face(1, -1, 1.13) +
  crown(-10, -35, 1, -15) +
  shine('M-29 -10Q-27 -18 -21 -20')
export const jet =
  p('M-16 25Q-11 54 0 61Q13 47 17 25', '#ff9068') +
  p('M-8 27L0 51 9 27', '#fff496', 0) +
  p('M-12 7Q-38 14 -32 36L0 27 32 36Q36 14 12 7', '#f4746a') +
  p('M-9 -17L-49 12Q-59 19 -53 28L-15 24H15L53 28Q58 17 49 12L9 -17Z', '#ffd25b', 3.5) +
  p('M-38 5L-38 26M38 6V25', 'none', 6, '#ff7561') +
  p('M0 -54 C-17 -54 -34 -1 -20 26Q0 38 20 26C34 -1 17 -54 0 -54Z', '#fff5d5', 3.5) +
  p('M-16 -36Q0 -70 16 -36Q0 -28 -16 -36Z', '#ff7869') +
  rect(-18, -28, 36, 32, '#63cdec', 16) +
  shine('M-12 -12Q-11 -21 -6 -21M1 -22H3') +
  face(0, -11, 0.55) +
  star(0, 18, 0.61)
export const cake =
  rect(-38, -9, 76, 45, '#f59676', 9) +
  rect(-36, 8, 72, 12, '#fff0c0', 1, 0) +
  p(
    'M-42 4V-10Q-42 -24 0 -24T42 -10V4Q33 15 24 5Q16 0 12 9Q3 20 -7 7Q-13 -2 -21 7Q-35 16 -42 4Z',
    '#fff5da',
  ) +
  g(0, -29, 0.52, berry) +
  e(-23, -16, 7, 6, '#f57591', 2) +
  e(23, -16, 7, 6, '#f57591', 2)
export const diamond =
  p('M-43 -12L-25 -33H25L43 -12L0 39Z', '#65cbed', 3.6) +
  p('M-42 -12H43L25 -32H-25Z', '#ffb9e5', 2) +
  p('M-18 -12L0 39L18 -12L0 -32Z', '#dbfaff', 2) +
  shine('M-28 -16L-21 -24') +
  txt(0, 8, '21', 23)
export const gift = (c = '#ffcd45', r = '#f95f64') =>
  rect(-34, -14, 68, 54, c, 7, 3.5) +
  rect(-40, -23, 80, 21, c, 6, 3.5) +
  rect(-8, -22, 16, 61, r, 2, 2.6) +
  bow(0, -32, 1.13, r) +
  shine('M-32 -16H-20M-27 7V13', 4) +
  star(1, 11, 0.56, '#fff493')
export const cloud = p(
  'M-44 16C-69 13 -56 -22 -35 -12C-22 -46 16 -43 25 -15C56 -25 67 17 41 16Z',
  '#fff9ee',
  3,
)
export const sprinkles = (color) =>
  Array.from({ length: 12 }, (_, i) =>
    g(0, 0, 1, p('M-2 -29l6 -5', 'none', 4, [color, '#fffde4', '#ffd84d', '#7bf5de'][i % 4]), i * 30),
  ).join('')
export const donut =
  e(0, 0, 44, 43, '#e69a55', 3.5) +
  e(0, -4, 41, 38, '#ff9cd2', 2.6) +
  sprinkles('#c48eff') +
  e(0, -2, 14, 13, '#803e59', 3) +
  e(0, 3, 12, 8, '#ffda8d')
export const mascot =
  p('M-5 -22Q-36 -36 -44 -12C-67 55 -30 36 -18 17H18C39 46 61 43 45 -7Q38 -36 9 -22Z', '#ffcc60', 5) +
  p('M-33 -4H-16M-24 -13V5', 'none', 7) +
  e(23, 2, 5, 5, '#fc7797', 3) +
  e(32, -10, 5, 5, '#fa7593', 3) +
  face(2, 0, 0.43) +
  shine('M-36 -16L-32 -18', 4)
