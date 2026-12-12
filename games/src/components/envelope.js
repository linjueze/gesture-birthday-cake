import { svg, g, p, e, face, crown, star, bow, heart, shine } from './art.js'

export function envelope(letter, wings = false) {
  const { paperColor: paper, sealColor: seal, expression, id } = letter
  const wing =
    p('M-58 8C-87 -13 -107 -6 -92 9Q-96 19 -82 22Q-77 33 -61 28Z', '#fff8eb', 3.5) +
    p('M-92 9L-84 11M-82 22L-77 21')
  const sticker = id % 2 ? heart(0, 2, 1, seal) : star(0, 2, 0.96, seal)
  const flap =
    p('M-67 -25Q-67 -35 -51 -36Q0 -40 51 -36Q67 -35 67 -25L13 4Q0 10 -13 4Z', paper, 3.5) +
    p('M-66 -25Q-66 -34 -49 -35Q0 -39 49 -35Q65 -35 66 -25L13 2Q0 9 -13 2Z', '#fff9ed77', 0) +
    shine('M-54 -29L-37 -30M-28 -30L-24 -30', 4)
  return svg(
    (wings ? wing + g(0, 0, '-1 1', wing) : '') +
      p(
        'M-68 -23Q-68 -36 -51 -36Q0 -40 51 -36Q68 -36 68 -20Q72 7 68 40Q67 54 51 54Q0 58 -51 54Q-68 53 -68 40Q-72 12 -68 -23Z',
        paper,
        4,
      ) +
      p(
        'M-66 29Q-65 47 -45 47Q0 50 45 46Q66 46 67 29Q69 50 51 52Q0 57 -51 52Q-69 51 -66 29',
        '#9c524d33',
        0,
      ) +
      p('M-64 45L-46 33M64 45L46 33', 'none', 2.8, '#743a4b80') +
      `<g class="flap">${flap + sticker}</g>` +
      `<g class="rest">${face(0, 27, 1.32, expression)}</g><g class="cheer">${face(0, 25, 1.35, 'happy')}</g>` +
      (id === 2 || id === 4 ? bow(26, -38, 0.94, seal, 12) : crown(-28, -44, 1.03, -13)) +
      (id === 4 ? heart(50, -10, 0.37, seal) : ''),
    wings ? '-102 -74 204 139' : '-76 -74 152 139',
    'envelope',
  )
}

export function hearts(button) {
  const row = document.createElement('span')
  row.className = 'hearts'
  row.innerHTML = svg(
    heart(22, 34, 0.49, '#ff87aa', -23) + heart(110, 22, 0.61, '#ff698c', 14) + heart(144, 46, 0.32),
    '0 0 160 60',
  )
  button.append(row)
  row.onanimationend = () => row.remove()
}

export async function openLetter(button) {
  button.classList.add('opening')
  hearts(button)
  await button
    .querySelector('svg')
    .animate(
      [
        { transform: 'scale(1)' },
        { transform: 'scale(1.12,.83) translateY(6%)', offset: 0.22 },
        { transform: 'scale(1.13) translateY(-16%) rotate(-9deg)', offset: 0.58 },
        { transform: 'scale(1)' },
      ],
      { duration: 450, easing: 'ease-in-out' },
    ).finished
}
