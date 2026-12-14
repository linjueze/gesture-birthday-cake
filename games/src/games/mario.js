import { game, starArt } from './engine.js'
import { valley } from './scenery.js'
import { bunny, face, p, e, rect, txt, star, g, shine } from '../components/art.js'

const slime =
  p('M-40 21Q-43 -23 -7 -27Q-1 -28 9 -42L10 -26Q43 -18 40 21Q0 35 -40 21Z', '#bf89ff', 5) +
  face(0, 3, 1.15) +
  shine('M-26 -3L-20 -10')
const spring =
  rect(-17, 0, 34, 34, '#fff5ce') +
  p('M-48 3C-50 -55 49 -55 48 3Z', '#ff6970', 5) +
  e(-22, -15, 9, 9, 'white') +
  e(12, -25, 12, 10, 'white') +
  face(0, 14, 0.48)
const brick =
  rect(-39, -39, 78, 78, '#c36758', 10, 4) +
  rect(-38, -38, 76, 66, '#e79673', 8, 2) +
  p('M-38 -3H38M-14 -39V-3M14 -3V30', 'none', 4, '#994c58') +
  shine('M-29 -28H-24M-1 -28H23M-28 6H0', 4)
const wafer =
  rect(-42, -49, 84, 103, '#bc6657', 3, 0) +
  p('M-40 -27H40M-40 7H40M-40 39H40', 'none', 10, '#f5ad73') +
  p('M-41 -40L39 42M-41 42L39 -40', 'none', 5, '#ffd0a265')
const question = rect(-39, -39, 78, 78, '#ffdc4d', 10, 5) + txt(0, 22, '?', 64) + shine('M-28 -15V-27H-15', 5)
const castle =
  rect(-45, -20, 90, 67, '#ffd3b6') +
  [-40, 0, 40]
    .map((x) =>
      g(
        x,
        x ? 0 : -14,
        0.89,
        rect(-17, -24, 34, 72, '#ffb6ac') +
          p('M-22 -21L0 -59L22 -21Z', '#ff6888') +
          rect(-5, -10, 10, 15, '#955e83'),
      ),
    )
    .join('') +
  rect(-17, 8, 34, 39, '#8f5e80', 14) +
  star(0, -7, 0.7)

function setup(s) {
  const { w, h, sprite, text, box, ctx, audio } = s
  const floor = h - 78,
    distance = 4130,
    speed = 163
  const focus = Math.min(173, w * 0.25)
  const scenery = valley(s, floor)
  const arcStars = [422, 1097, 1487, 2187, 2630, 3380, 3770].flatMap((at) =>
    [0, 1, 2].map((i) => ({ x: at + 65 + i * 44, y: floor - [86, 135, 86][i] })),
  )
  let bounce = 0,
    jumpQueued = 0,
    chain = 0,
    lastStar = -1
  function collect(item, t, amount) {
    item.collected = true
    chain = t - lastStar < 0.65 ? chain + 1 : 1
    lastStar = t
    score += amount
    audio.play('coin', Math.min(1.6, 1 + 0.14 * (chain - 1)))
    s.burst(focus, y - 28, '#fff0a1', 9)
    s.float(chain > 1 ? '★ ×' + chain : '+' + amount, focus, y - 56)
  }
  let x = 0,
    y = floor,
    vy = 0,
    jumps = 0,
    safe = 0,
    score = 0
  const holes = [865, 1940, 2730, 3690].map((x) => Math.round(x / 42) * 42)
  const enemies = [532, 1220, 1610, 2320, 3080, 3500, 3890].map((x) => ({ x, flat: false }))
  const platforms = []
  for (const start of [296, 966, 1740, 2090, 2840, 3320, 3780]) {
    for (let i = 0; i < 3; i++)
      platforms.push({ x: start + i * 44, y: floor - 134, w: 44, bonus: i === 1, block: true })
  }
  for (const start of [660, 1420, 2490, 3160]) platforms.push({ x: start, y: floor - 199, w: 134 })
  function jump() {
    if (s.done) return
    if (jumps >= 2) {
      jumpQueued = s.time + 0.12
      return
    }
    jumpQueued = 0
    bounce = s.time
    jumps++
    vy = -505
    audio.play('jump')
    s.burst(focus, y, '#fff6eb', jumps === 2 ? 13 : 5)
  }
  function rescue(t) {
    safe = t + 1.2
    s.shake()
    s.fail()
    s.float('哎呀！', focus, floor - 74)
    const pit = holes.find((at) => x >= at && x < at + 84)
    if (pit !== undefined) x = pit + 89
    else x -= 25
    y = floor - 6
    vy = -200
    jumps = 1
  }
  function frame(dt, t) {
    const previous = y
    const falling = vy > 0
    if (!s.done) {
      x += dt * speed
      vy += 1230 * dt
      y += dt * vy
      const pit = holes.some((at) => x >= at && x < at + 84)
      if (falling && previous < floor && y >= floor && !pit) {
        bounce = t
        s.burst(focus, floor - 3, '#fff6d1', 5)
      }
      if (y >= floor && !pit) {
        y = floor
        vy = 0
        jumps = 0
      }
      if (y > floor + 45) rescue(t)
      for (const a of platforms) {
        if (x < a.x - 10 || x > a.x + a.w + 10) continue
        if (!a.block && !a.collected && Math.abs(x - a.x - 65) < 28 && Math.abs(y - 25 - (a.y - 32)) < 42) {
          collect(a, t, 100)
        }
        if (previous <= a.y && y >= a.y && vy >= 0) {
          y = a.y
          vy = 0
          jumps = 0
        }
        const bottom = a.y + 44
        if (a.block && previous - 48 >= bottom && y - 48 < bottom && vy < 0) {
          y = bottom + 48
          vy = 60
          if (a.bonus) {
            a.bonus = false
            a.hit = t
            score += 100
            s.float('+100', focus, a.y - 30)
            s.burst(focus, a.y)
            audio.play('coin')
          }
        }
      }
      if (jumpQueued > t && !jumps) jump()
      for (const item of arcStars) {
        if (!item.collected && Math.hypot(item.x - x, item.y - (y - 27)) < 43) collect(item, t, 50)
      }
      for (const at of [590, 1340, 2410, 3086]) {
        if (Math.abs(x - at) < 25 && y >= floor - 32 && vy >= 0) {
          vy = -780
          jumps = 1
          audio.play('jump')
          s.burst(focus, y)
        }
      }
      for (const mob of enemies) {
        if (mob.flat || safe > t || Math.abs(mob.x - x) > 30 || y < floor - 34) continue
        if (previous < floor - 20 && vy > 0) {
          mob.flat = true
          vy = -550
          jumps = 1
          s.burst(focus, y)
          audio.play('munch')
        } else rescue(t)
      }
      if (x >= distance) {
        s.finish(1.35)
        s.burst(focus + 122, floor - 110, '#ff81bc', 52)
        audio.play('boom')
      }
    }
    const end = s.done ? Math.min(1, (t - finishTime) / 1.2) : 0
    if (!s.done) finishTime = t
    s.bg('#28295e', '#feaba8')
    scenery(x, t)
    const screen = (pos) => pos - x + focus
    for (let i = Math.floor((x - focus) / 42) * 42; i < x - focus + w; i += 42) {
      if (holes.some((at) => i + 21 >= at && i + 21 < at + 84)) continue
      const left = screen(i)
      sprite(wafer, left + 21, floor + 41, 76, 0, 119)
      box(left - 1, floor, 45, 23, '#48ab85', 10, '#563852', 2.2)
      box(left, floor + 1, 43, 13, '#9aee8d')
      box(left + 6, floor + 3, 19, 4, '#ffffb5')
      box(left + 14, floor + 32, 6, 7, '#ffacc3', 3)
    }
    for (const item of arcStars) {
      const cx = screen(item.x)
      if (item.collected || cx < -28 || cx > w + 28) continue
      const cy = item.y + Math.sin(t * 4 + item.x) * 4
      s.glow(cx, cy, 29, '#fff4a6', 0.88)
      sprite(starArt, cx, cy, 90, Math.sin(t * 3 + item.x) * 0.24)
    }
    for (const a of platforms) {
      const left = screen(a.x)
      if (left < -180 || left > w + 50) continue
      if (a.block) {
        sprite(
          a.bonus ? question : brick,
          left + 22,
          a.y + 22 - (t - a.hit < 0.26 ? Math.sin((t - a.hit) * 12) * 12 : 0),
          74,
        )
        if (t - a.hit < 0.7) sprite(starArt, left + 22, a.y - 16 - 80 * (t - a.hit), 100, (t - a.hit) * 8)
      } else {
        box(left, a.y, a.w, 20, '#ffabb4', 10, '#583345')
        box(left + 2, a.y + 2, a.w - 4, 8, '#fff4d5')
        if (!a.collected) sprite(starArt, left + 65, a.y - 32 + Math.sin(t * 4) * 4, 107)
      }
    }
    for (const at of [590, 1340, 2410, 3086]) sprite(spring, screen(at), floor - 19, 82)
    for (const m of enemies)
      sprite(slime, screen(m.x), floor - (m.flat ? 4 : 16 + Math.sin(t * 6) * 2), 76, 0, m.flat ? 14 : 72)
    const pole = screen(distance)
    sprite(castle, pole + 127, floor - 50, 155)
    box(pole, floor - 212, 7, 212, '#ffe893')
    sprite(starArt, pole + 4, floor - 214, 98)
    box(pole + 5, floor - 199 + end * 131, 60, 38, '#ff829f')
    text('21', pole + 34, floor - 179 + end * 131, 24)
    if (s.done && Math.floor(t * 6) !== Math.floor((t - dt) * 6))
      s.burst(pole + 100 + Math.sin(t * 21) * 86, floor - 150 + Math.cos(t * 12) * 50, '#ff7da8', 18)
    const squash = 1 - Math.sin(Math.min(1, (t - bounce) * 16) * Math.PI) * 0.12
    if (y < floor - 40) {
      sprite(starArt, focus - 31, y - 24, 38, t * 6)
      sprite(starArt, focus - 43, y - 17 + Math.sin(t * 18) * 4, 26, t * 6)
    } else if (y <= floor) box(focus - 24, floor - 4, 48, 9, '#47234644')
    ctx.globalAlpha = safe > t && Math.sin(t * 34) > 0 ? 0.38 : 1
    sprite(
      bunny,
      focus + end * 72,
      y - 25 - 119 * Math.sin(end * Math.PI) - (y === floor ? Math.abs(Math.sin(t * 11)) * 5 : 0),
      91 / squash,
      jumps === 2 ? Math.sin(t * 10) * 0.25 : Math.sin(t * 11) * 0.07,
      91 * squash,
    )
    ctx.globalAlpha = 1
    box(38, 31, w - 93, 12, '#353057', 8, '#ffe5a3', 2)
    box(38, 31, (w - 93) * Math.min(1, x / distance), 12, '#ffca5c')
    for (let i = 1; i < 5; i++) box(35 + ((w - 93) * i) / 5, 32, 4, 10, '#ffefbc')
    sprite(bunny, 38 + (w - 93) * Math.min(1, x / distance), 34, 51)
    text('⚑21', w - 32, 36, 19)
    return Math.min(100, Math.floor((x / distance) * 100)) + '% · ' + score + ' 分'
  }
  let finishTime = 0
  return {
    frame,
    down: jump,
    key: (code) => {
      if (['Space', 'ArrowUp'].includes(code)) jump()
    },
  }
}
export const { mount, unmount } = game(setup)
