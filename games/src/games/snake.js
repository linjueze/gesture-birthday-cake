import { cosmos } from './scenery.js'
import { game, starArt, sparkle } from './engine.js'
import { cake, snake, e, shine, crown, face, p } from '../components/art.js'

const directions = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }
const keys = { KeyW: 'ArrowUp', KeyS: 'ArrowDown', KeyA: 'ArrowLeft', KeyD: 'ArrowRight' }
const cell = 40
const pearl = (color) =>
  e(0, 0, 44, 44, color, 4) +
  p('M-42 1Q-5 42 41 -4Q39 39 3 42Q-39 40 -42 1', '#a4486938', 0) +
  e(-11, -17, 21, 13, '#ffffff53') +
  shine('M-27 -11Q-24 -22 -14 -26', 7)
const beads = ['#fff2ba', '#fca9b3', '#ffcc78', '#ffec91', '#99ecb3', '#73d3ed', '#b2a4fb', '#ffa7e1'].map(
  pearl,
)
const dragon =
  p('M-25 -19L-38 -43L-16 -30L14 -30L34 -46L26 -18C54 20 29 35 0 34Q-61 32 -25 -19Z', '#ffce4c', 4) +
  e(0, 10, 32, 21, '#fff5cb') +
  face(0, -1, 1.14, 'happy') +
  crown(0, -33, 1.12)
const same = (a, b) => a.x === b.x && a.y === b.y
function setup(s) {
  const { container, w, h, box, sprite, ctx, audio } = s
  const sky = cosmos(s, true)
  let lastMeal = -1,
    wrap
  const cols = w / cell,
    rows = h / cell
  const body = [4, 3, 2, 1].map((x) => ({ x, y: Math.floor(rows / 2) }))
  let previous = body.slice(),
    heading = [1, 0],
    queue = [],
    touch,
    ratio = 0,
    points = 0,
    flash = 0,
    finish = 0
  const treats = [{ x: 8, y: body[0].y, gold: false }]
  function add(gold = false) {
    let position
    do {
      position = { x: Math.floor(Math.random() * cols), y: Math.floor(Math.random() * rows), gold }
    } while (
      [...body, ...treats].some((o) => same(position, o)) ||
      Math.hypot(position.x - body[0].x, position.y - body[0].y) < 2
    )
    treats.push(position)
  }
  add(true)
  add()
  add()
  add()
  function key(code) {
    const d = directions[keys[code] || code]
    const last = queue.at(-1) || heading
    if (d && queue.length < 2 && last[0] * d[0] + last[1] * d[1] === 0) queue.push(d)
  }
  const controls = container.querySelector('.controls')
  controls.innerHTML = '<div class="dpad"></div>'
  for (const [i, code] of ['ArrowUp', 'ArrowLeft', 'ArrowRight', 'ArrowDown'].entries()) {
    const button = document.createElement('button')
    button.textContent = ['▲', '◀', '▶', '▼'][i]
    button.setAttribute('aria-label', '向' + '上左右下'[i])
    s.listen(button, 'pointerdown', (ev) => {
      ev.preventDefault()
      key(code)
    })
    s.listen(button, 'click', (ev) => {
      if (!ev.detail) key(code)
    })
    controls.firstElementChild.append(button)
  }
  function move(pt, held) {
    if (!held || !touch) return
    const dx = pt.x - touch.x,
      dy = pt.y - touch.y
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 19) return
    key(
      Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'ArrowLeft' : 'ArrowRight') : dy < 0 ? 'ArrowUp' : 'ArrowDown',
    )
    touch = pt
  }
  function advance(t) {
    previous = body.slice()
    heading = queue.shift() || heading
    const next = { x: (body[0].x + heading[0] + cols) % cols, y: (body[0].y + heading[1] + rows) % rows }
    if (Math.abs(next.x - body[0].x) > 1 || Math.abs(next.y - body[0].y) > 1) {
      wrap = { x: (next.x + 0.5) * cell, y: (next.y + 0.5) * cell, at: t }
      s.halo(wrap.x, wrap.y, 58, '#98fffd')
      audio.play('click', 0.72)
    }
    const hit = body.slice(1, -1).some((o) => same(o, next))
    body.unshift(next)
    const i = treats.findIndex((o) => same(o, next))
    if (i < 0) body.pop()
    else {
      const { gold } = treats.splice(i, 1)[0]
      points = Math.min(12, points + (gold ? 2 : 1))
      lastMeal = t
      audio.play(gold ? 'gem' : 'munch', 1 + points * 0.024)
      s.float(
        gold ? '★ +2' : '+1',
        (next.x + 0.5) * cell,
        (next.y + 0.5) * cell,
        gold ? '#ffda64' : '#a6ffed',
      )
      s.burst((next.x + 0.5) * cell, (next.y + 0.5) * cell)
      add(gold)
      if (points >= 12) {
        finish = t
        s.finish(1.8)
        audio.play('party')
      }
    }
    if (hit && flash < t) {
      if (body.length > 3) body.pop()
      flash = t + 0.65
      s.fail()
      audio.play('hit')
    }
  }
  function frame(dt, t) {
    s.bg('#131e45', '#202549')
    sky()
    const head = body[0]
    const lane = heading[0] ? (head.y + 0.5) * cell : (head.x + 0.5) * cell
    if (wrap && t - wrap.at < 0.4) s.glow(wrap.x, wrap.y, 79, '#a7ffe1', 0.6 * (1 - (t - wrap.at) / 0.4))
    for (let x = 0; x < cols; x++)
      for (let y = 0; y < rows; y++) {
        box(
          x * cell + 1,
          y * cell + 1,
          cell - 2,
          cell - 2,
          (x + y) % 2 ? '#13284d5c' : '#2a3a615b',
          9,
          '#a8e5fe26',
          1,
        )
      }
    if (!finish)
      for (const edge of [0, 1]) {
        const nx = heading[0] ? edge * w : lane,
          ny = heading[0] ? lane : edge * h
        s.glow(nx, ny, 42, '#81fce9', 0.66)
        box(
          nx - (heading[0] ? 4 : 17),
          ny - (heading[0] ? 17 : 4),
          heading[0] ? 8 : 34,
          heading[0] ? 34 : 8,
          '#a1fff1',
        )
      }
    ratio += dt / (0.205 - points * 0.003)
    if (!finish && ratio >= 1) {
      ratio--
      advance(t)
    }
    if (!finish)
      for (const a of treats) {
        const x = (a.x + 0.5) * cell,
          y = (a.y + 0.5) * cell
        s.glow(x, y, 36 + 4 * Math.sin(t * 5), a.gold ? '#ffda55' : '#ff94b4', 0.74)
        if (a.gold)
          for (const dir of [-1, 1])
            sprite(sparkle, x + dir * 19 * Math.cos(t * 3), y + dir * 17 * Math.sin(t * 3), 37)
        sprite(
          a.gold ? starArt : cake,
          (a.x + 0.5) * cell,
          (a.y + 0.5) * cell + Math.sin(t * 5 + a.x) * 3,
          a.gold ? 120 : 60,
        )
      }
    ctx.shadowBlur = 0
    if (finish) {
      box(0, 0, w, h, '#17134366', 0)
      s.glow(w / 2, h / 2, 210, '#ffca53', 0.5)
    }
    if (flash > t && Math.sin(t * 31) > 0) ctx.globalAlpha = 0.5
    for (let i = body.length - 1; i >= 0; i--) {
      const a = previous[i] || body[i],
        b = body[i]
      const lerp = (start, end, size) => {
        let delta = end - start
        if (Math.abs(delta) > 1) delta -= Math.sign(delta) * size
        return ((start + 0.5 + delta * ratio + size) % size) * cell
      }
      let x = lerp(a.x, b.x, cols),
        y = lerp(a.y, b.y, rows)
      if (finish) {
        const theta = (t - finish) * 4 - i * 0.34
        x = w / 2 + Math.cos(theta) * 128
        y = h / 2 + Math.sin(theta) * 128
        ctx.shadowColor = '#ffce51'
        ctx.shadowBlur = 18
        if (!i && Math.random() < 0.32) s.burst(x, y, '#ff92c7', 6)
      }
      const art =
        i === 0 ? (finish ? dragon : snake) : beads[points < 2 ? 0 : (i + Math.floor(t * 2)) % beads.length]
      const swell = Math.max(0, 1 - Math.abs(t - lastMeal - 0.052 * i - 0.1) * 8)
      const draw = (cx, cy) => {
        sprite(art, cx, cy, (i ? 66 : 81) + swell * 12, i ? 0 : heading[0] * 0.13)
        if (!i && !finish) {
          sprite(sparkle, cx + heading[0] * 23, cy + heading[1] * 23, 36)
        }
      }
      draw(x, y)
      if (x < 26 || x > w - 26) draw(x + (x < 26 ? w : -w), y)
      if (y < 26 || y > h - 26) draw(x, y + (y < 26 ? h : -h))
    }
    ctx.globalAlpha = 1
    if (finish) {
      s.text('21', w / 2, h / 2 - 14, 58, '#ffe086')
      s.text('彩虹星光龙', w / 2, h / 2 + 34, 24)
    }
    return points + ' / 12'
  }
  return {
    key,
    frame,
    down(pt) {
      touch = pt
    },
    move,
    up() {
      touch = null
    },
  }
}
export const { mount, unmount } = game(setup, (mobile) => (mobile ? [480, 520] : [680, 440]))
