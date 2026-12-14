import { bakery } from './scenery.js'
import { game, clamp, rand, sparkle } from './engine.js'
import { berry, donut, face, gift, rect, e, p, star, shine } from '../components/art.js'

const peach =
  p('M0 -25C-47 -60 -65 25 0 42C70 21 43 -58 0 -25Z', '#ffadbd', 4) +
  p('M0 -23Q-7 -58 28 -46Q27 -25 0 -23Z', '#96d871') +
  face(0, 0, 1)
const muffin =
  p('M-28 37L-36 -9H36L28 37Z', '#e39468', 4) +
  p(
    'M-34 0Q-53 -15 -30 -24Q-29 -38 -5 -38Q-13 -47 -4 -49Q19 -48 27 -31Q47 -28 35 0Q14 10 0 1Q-17 12 -34 0Z',
    '#fff0bd',
    4,
  ) +
  face(0, 13, 0.78)
const macaron =
  rect(-45, -11, 90, 23, '#fff4d2', 10) +
  rect(-43, -33, 86, 30, '#81e5cc', 15) +
  rect(-43, 5, 86, 30, '#7ed9cf', 15) +
  shine('M-28 -23L-18 -25') +
  face(0, -10, 0.84, 'wink')
const pie =
  e(0, 0, 44, 44, '#f6b469', 4) +
  e(0, 0, 37, 36, '#7774cc', 3) +
  [0, 1, 2, 3, 4, 5]
    .map((i) => e(29 * Math.cos(i * 1.047), 29 * Math.sin(i * 1.047), 10, 10, '#9a9afa', 2))
    .join('') +
  face(0, 0, 0.7, 'happy')
const bomb =
  e(0, 5, 37, 37, '#494464', 5) +
  rect(-9, -37, 18, 12, '#ad8d81') +
  p('M0 -36Q9 -60 24 -45', 'none', 6) +
  star(27, -46, 0.75) +
  shine('M-17 0L-8 7M-17 7L-8 0M8 0L17 7M8 7L17 0M-5 21Q0 14 5 21', 4)
const sweets = [berry, peach, muffin, donut, macaron, pie, bomb]
const colors = ['#ff5774', '#ffaec3', '#ffb468', '#ec8cd3', '#72e7ce', '#8c8bff', '#fff1ce']
const present = gift('#ffd260', '#f36186')
function distance(a, b, o) {
  const dx = b.x - a.x,
    dy = b.y - a.y
  const u = clamp(((o.x - a.x) * dx + (o.y - a.y) * dy) / (dx * dx + dy * dy || 1), 0, 1)
  return Math.hypot(o.x - a.x - u * dx, o.y - a.y - u * dy)
}
function setup(s) {
  const { w, h, ctx, text, sprite, audio } = s
  let flying = [],
    trail = [],
    last,
    combo = 0,
    score = 0,
    cut = 0,
    batch = 0,
    next = 0.1,
    flash = 0
  let opened = 0,
    started = 0,
    lastCut = -1,
    inside = false,
    showCombo = 0,
    burstCombo = 0
  const counter = bakery(s)
  let lastSlice = -1
  let cutDirection = null
  const box = { x: w / 2, y: h / 2 }
  function spawn(t) {
    const count = batch % 3 === 0 ? 3 : 2
    const center = rand(0.32, 0.68) * w
    for (let j = 0; j < count; j++) {
      const type = (batch + j * 2) % 6
      const target = clamp(center + (j - (count - 1) / 2) * 105, 55, w - 55)
      const x = clamp(target + rand(-104, 104), 45, w - 45)
      flying.push({
        x,
        y: h + 52,
        vx: (target - x) * 1.2,
        vy: -Math.sqrt(2 * 930 * (h * rand(0.59, 0.76) + 52)),
        type,
        rot: rand(-1, 1),
      })
    }
    if (batch % 3 === 2)
      flying.push({ x: center < w / 2 ? w - 50 : 50, y: h + 45, vx: 0, vy: -765, type: 6, rot: 0.1 })
    next = t + 1.94
    batch++
  }
  function down(point) {
    last = point
    cutDirection = null
    trail = []
    combo = 0
    inside = false
    trail.push({ ...point, t: s.time })
  }
  function move(point, held) {
    if (!held || !last || s.done) return
    const t = s.time
    if (Math.hypot(point.x - last.x, point.y - last.y) < 3) return
    if (started) {
      const intersects = distance(last, point, box) < 95
      const dx = point.x - last.x,
        dy = point.y - last.y
      const reverse = cutDirection && dx * cutDirection.x + dy * cutDirection.y < 0
      if (
        intersects &&
        (!inside || reverse || !cutDirection) &&
        t - lastCut > 0.095 &&
        Math.hypot(dx, dy) > 3
      ) {
        cutDirection = { x: dx, y: dy }
        opened++
        lastCut = t
        audio.play('slice', 1 + opened * 0.1)
        s.burst(clamp(point.x, box.x - 64, box.x + 64), clamp(point.y, box.y - 60, box.y + 60))
        if (opened >= 5) {
          s.burst(box.x, box.y, '#ff7eab', 85)
          audio.play('boom')
          s.finish(0.83)
        }
      }
      inside = Math.hypot(point.x - box.x, point.y - box.y) < 95
    } else {
      for (const o of [...flying]) {
        if (o.side || distance(last, point, o) > 44) continue
        flying.splice(flying.indexOf(o), 1)
        s.burst(o.x, o.y, colors[o.type], 23)
        if (o.type === 6) {
          flash = t + 0.2
          score = Math.max(0, score - 2)
          s.shake()
          s.fail()
          s.float('−2', o.x, o.y, '#ff7196')
          continue
        }
        // Split along the actual swipe and send each half away from that cut.
        const normal = Math.atan2(point.y - last.y, point.x - last.x) + Math.PI / 2
        for (const side of [-1, 1])
          flying.push({
            ...o,
            side,
            normal,
            at: t,
            vx: o.vx * 0.34 + side * 165 * Math.cos(normal),
            vy: -145 + side * 165 * Math.sin(normal),
            rotation: o.rot * Math.sin(t * 3) * 0.6,
          })
        if (t - lastSlice > 0.55) combo = 0
        lastSlice = t
        combo++
        cut++
        score += combo >= 3 ? 3 : 1
        if (combo >= 3) {
          showCombo = t + 0.67
          burstCombo = combo
          audio.play('combo')
        } else audio.play('slice', 1 + 0.12 * combo)
        if (cut === 21) {
          started = t
          flying = []
          break
        }
      }
    }
    trail.push({ ...point, t })
    last = point
  }
  function frame(dt, t) {
    s.bg('#242044', '#3c305d')
    ctx.globalAlpha = 0.72
    counter()
    ctx.globalAlpha = 1
    if (flash > t) s.box(0, 0, w, h, '#ff446952')
    if (!started && t >= next) spawn(t)
    for (const o of flying) {
      o.vy += 930 * dt
      o.y += o.vy * dt
      o.x += o.vx * dt
      ctx.save()
      ctx.translate(o.x, o.y)
      if (o.side) {
        ctx.rotate(o.normal + (t - o.at) * o.side * 3.8)
        ctx.beginPath()
        ctx.rect(o.side < 0 ? -76 : 0, -80, 76, 160)
        ctx.clip()
        ctx.rotate(o.rotation - o.normal)
      } else {
        ctx.rotate(o.rot * Math.sin(t * 3) * 0.6)
        if (o.type === 6) sprite(sparkle, 25, -42, 52 + Math.sin(t * 24) * 18)
        else s.glow(0, 0, 76, colors[o.type], 0.46)
      }
      sprite(sweets[o.type], 0, 0, 136)
      ctx.restore()
    }
    flying = flying.filter((o) => o.y < h + 90)
    s.box(18, 14, 106, 37, '#392444', 19, '#ffbc99', 2)
    text('得分 ' + score, 71, 33, 19)
    s.box(w - 142, 14, 124, 37, '#392444', 19, '#ffbc99', 2)
    sprite(present, w - 119, 31, 48)
    s.box(w - 96, 28, 65, 10, '#745070')
    s.box(w - 96, 28, (65 * cut) / 21, 10, '#ff9eac')
    if (showCombo > t) text('COMBO ×' + burstCombo + '!', w / 2, 90, 41, '#ffdb71')
    if (started && !s.done) {
      const elapsed = t - started
      box.y = h * 0.54 + h * 0.57 * (1 - clamp(elapsed / 0.65, 0, 1)) ** 2
      if (elapsed > 4.65) {
        s.fail()
        s.float('再试一次！', w / 2, h * 0.39)
        started = t
        opened = 0
      }
      text('疯狂划开礼盒！', w / 2, h * 0.19, 30, '#ffdb67')
      s.glow(box.x, box.y, 190, '#ffb058', 0.6)
      for (let i = 0; i < 12; i++)
        sprite(
          sparkle,
          box.x + Math.cos((i * Math.PI) / 6 + t) * 133,
          box.y + Math.sin((i * Math.PI) / 6 + t) * 116,
          40 + (i % 2) * 21,
        )
      sprite(present, box.x, box.y, t - lastCut < 0.13 ? 275 : 320, Math.sin(t * 6) * 0.1)
      for (let i = 0; i < 5; i++)
        s.box(w / 2 - 77 + i * 32, h * 0.755, 26, 8, i < opened ? '#ffcd58' : '#644c70', 4, '#fff9db', 1.5)
      text(opened + ' / 5 刀   ·   ' + clamp(4.65 - elapsed, 0, 4).toFixed(1) + 's', w / 2, h * 0.85, 22)
    }
    trail = trail.filter((a) => a.t > t - 0.24).slice(-26)
    ctx.save()
    ctx.lineCap = 'round'
    ctx.shadowBlur = 14
    ctx.shadowColor = '#ffac23'
    for (let i = 1; i < trail.length; i++) {
      const a = trail[i - 1],
        b = trail[i]
      const grad = ctx.createLinearGradient(a.x, a.y, b.x, b.y)
      grad.addColorStop(0, '#ffaf28')
      grad.addColorStop(1, '#fffbdc')
      ctx.beginPath()
      ctx.moveTo(a.x, a.y)
      ctx.lineTo(b.x, b.y)
      ctx.strokeStyle = grad
      ctx.lineWidth = (12 * i) / trail.length
      ctx.stroke()
      ctx.lineWidth *= 0.36
      ctx.strokeStyle = '#fffcde'
      ctx.stroke()
      if (i % 3 === 0 || i === trail.length - 1) sprite(sparkle, b.x, b.y, (68 * i) / trail.length)
    }
    ctx.restore()
    return cut + ' / 21'
  }
  return {
    frame,
    down,
    move,
    up() {
      last = null
    },
    key(code) {
      if (code === 'Space') {
        down({ x: 0, y: h * 0.52 })
        move({ x: w, y: h * 0.52 }, true)
        last = null
      }
    },
  }
}
export const { mount, unmount } = game(setup)
