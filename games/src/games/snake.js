import { game, starArt } from './engine.js'
import { cake, snake, e, shine, crown, face, p } from '../components/art.js'

const directions = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }
const keys = { KeyW: 'ArrowUp', KeyS: 'ArrowDown', KeyA: 'ArrowLeft', KeyD: 'ArrowRight' }
const cell = 40
const pearl = (color) => e(0, 0, 42, 42, color, 4) + shine('M-27 -11Q-24 -22 -14 -26', 7)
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
    const hit = body.slice(1, -1).some((o) => same(o, next))
    body.unshift(next)
    const i = treats.findIndex((o) => same(o, next))
    if (i < 0) body.pop()
    else {
      const { gold } = treats.splice(i, 1)[0]
      points = Math.min(12, points + (gold ? 2 : 1))
      audio.play('munch')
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
    s.bg('#232953', '#322b58')
    for (let x = 0; x < cols; x++)
      for (let y = 0; y < rows; y++) {
        box(x * cell + 1, y * cell + 1, cell - 2, cell - 2, (x + y) % 2 ? '#c2d3ff10' : '#c8e7ff1a', 8)
      }
    ratio += dt / (0.205 - points * 0.003)
    if (!finish && ratio >= 1) {
      ratio--
      advance(t)
    }
    ctx.shadowBlur = 14
    ctx.shadowColor = '#f9c367'
    for (const a of treats) {
      sprite(
        a.gold ? starArt : cake,
        (a.x + 0.5) * cell,
        (a.y + 0.5) * cell + Math.sin(t * 5 + a.x) * 3,
        a.gold ? 120 : 60,
      )
    }
    ctx.shadowBlur = 0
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
      const draw = (cx, cy) => sprite(art, cx, cy, i ? 65 : 78, i ? 0 : heading[0] * 0.13)
      draw(x, y)
      if (x < 26 || x > w - 26) draw(x + (x < 26 ? w : -w), y)
      if (y < 26 || y > h - 26) draw(x, y + (y < 26 ? h : -h))
    }
    ctx.globalAlpha = 1
    if (finish) s.text('21 岁彩虹星光龙', w / 2, h / 2, 24, '#ffe086')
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
