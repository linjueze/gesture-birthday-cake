import { cavern } from './scenery.js'
import { game, sparkle } from './engine.js'
import { p, rect, txt, e, face, bear, gift, diamond, heart, shine } from '../components/art.js'

const chest =
  rect(-48, -37, 96, 78, '#ffbb46', 13, 5) +
  rect(-43, -30, 86, 59, '#ffe9bc', 10) +
  p('M-40 -26L0 -3L40 -26') +
  heart(0, -7, 0.84) +
  face(0, 12, 1, 'happy') +
  shine('M-34 -20V-14')
const stone =
  p('M-41 28L-38 -8 -18 -33 16 -35 39 -10 44 24Q10 38 -41 28Z', '#8583a2', 4) +
  face(0, 0, 0.94, 'blush') +
  shine('M-26 -13L-17 -23')
const bag =
  p('M-10 -22L-20 -40Q0 -33 20 -40L10 -22C78 51 -76 51 -10 -22Z', '#ffa7ce', 4) +
  rect(-14, -29, 28, 7, '#ffe082') +
  txt(0, 20, '?', 45)
const prizes = {
  big: [gift(), 500, 186, 33],
  small: [gift('#ffa575', '#b9457b'), 250, 293, 24],
  gem: [diamond, 650, 660, 24],
  rock: [stone, 60, 115, 27],
  bag: [bag, 0, 315, 27],
  chest: [chest, 0, 455, 37],
}
function setup(s) {
  const { w, h, sprite, box, ctx, audio, text } = s
  const ox = w / 2,
    oy = 103,
    reach = h - oy
  const cave = cavern(s, oy)
  // The guide and hook use the same swept circle to avoid skipping small gems on slow frames.
  function firstTarget(dx, dy) {
    let range = Infinity,
      item = null
    for (const o of objects) {
      const rx = o.x - ox,
        ry = o.y - oy,
        along = rx * dx + ry * dy
      const inside = (o.r + 10) ** 2 - (rx * dy - ry * dx) ** 2
      if (along < 0 || inside < 0) continue
      const entry = along - Math.sqrt(inside)
      if (entry < range) {
        range = entry
        item = o
      }
    }
    return { range, item }
  }
  let left = 45,
    score = 0,
    boost = 0,
    angle = 0,
    mode = 'aim',
    length = 43,
    loot = null,
    objects = []
  const start = () => {
    left = 45
    score = 0
    boost = 0
    mode = 'aim'
    length = 43
    loot = null
    objects = [
      [0.16, 0.35, 'small'],
      [0.34, 0.34, 'gem'],
      [0.7, 0.32, 'rock'],
      [0.86, 0.37, 'big'],
      [0.48, 0.49, 'bag'],
      [0.16, 0.62, 'big'],
      [0.3, 0.7, 'rock'],
      [0.78, 0.63, 'gem'],
      [0.84, 0.85, 'bag'],
      [0.4, 0.87, 'small'],
      [0.61, 0.86, 'chest'],
      [0.21, 0.86, 'gem'],
    ].map(([x, y, key]) => {
      const [art, value, speed, r] = prizes[key]
      return { x: x * w, y: oy + reach * y, art, key, speed, value, r }
    })
  }
  start()
  function launch() {
    if (mode !== 'aim' || s.done) return
    mode = 'out'
    audio.play('hook')
  }
  function cash(t) {
    if (loot) {
      let bonus = loot.value
      if (loot.key === 'bag') {
        if (Math.random() > 0.5) boost = t + 8
        else bonus = 400
      }
      score += bonus
      const instant = loot.key === 'chest'
      s.float(instant ? '抓到来信啦！' : bonus ? '+' + bonus : '大力加速 8 秒', ox, oy + 38)
      s.burst(ox, oy + 20, '#ffe495', 25)
      audio.play('gem')
      if (instant || score >= 2100) s.finish(0.72)
      loot = null
    }
    mode = 'aim'
    length = 43
  }
  function frame(dt, t) {
    if (!s.done) {
      left = Math.max(0, left - dt)
      if (mode === 'aim') angle = Math.sin(t * 1.52) * 1.2
      if (mode === 'out') length += dt * 525
      if (mode === 'in') {
        length -= dt * (loot?.speed || 540) * (boost > t ? 2.6 : 1)
        if (length <= 43) cash(t)
      }
    }
    const dx = Math.sin(angle),
      dy = Math.cos(angle)
    const x = ox + length * dx,
      y = oy + length * dy
    const aim = firstTarget(dx, dy)
    if (mode === 'out') {
      if (length >= aim.range) {
        loot = objects.splice(objects.indexOf(aim.item), 1)[0]
        mode = 'in'
        s.halo(loot.x, loot.y, 64)
        audio.play(loot.key === 'gem' ? 'gem' : 'pickup')
      } else if (x < 9 || x > w - 9 || y > h - 9) mode = 'in'
    }
    s.bg('#30204f', '#593461')
    cave()
    s.glow(ox, 62, 94, '#ffa348', 0.32)
    sprite(bear, ox - 26, 57 + Math.sin(t * 4) * 2, 119, loot?.speed < 250 ? -0.12 : 0)
    if (loot?.speed < 250)
      sprite(p('M0 -26Q-29 23 0 24Q29 23 0 -26Z', '#75e8ff', 5), ox + 13, 43 + Math.sin(t * 7) * 6, 51)
    box(17, 20, 90, 37, '#30213ecf', 19, '#d59375', 2)
    box(w - 118, 20, 105, 37, '#30213ecf', 19, '#d59375', 2)
    text(Math.ceil(left) + ' 秒', 61, 39, 23, left < 10 ? '#ffa393' : '#ffdf90')
    text(boost > t ? '加速 ' + Math.ceil(boost - t) + 's' : '目标 2100', w - 68, 39, 20)
    for (const o of objects) {
      const target = mode === 'aim' && aim.item === o
      if (target || o.key === 'chest') {
        const gold = o.key === 'chest'
        s.glow(o.x, o.y, o.r * 2.4, gold ? '#ffce55' : '#88ffdb', 0.76)
        ctx.save()
        ctx.translate(o.x, o.y)
        ctx.rotate(t * 1.5)
        ctx.beginPath()
        ctx.arc(0, 0, o.r + 9 + Math.sin(t * 5) * 2, 0, Math.PI * 2)
        ctx.strokeStyle = target ? '#b6fff3' : '#ffdf86'
        ctx.setLineDash(target ? [16, 7] : [3, 8])
        ctx.lineWidth = target ? 3 : 2
        ctx.stroke()
        ctx.restore()
      }
      if (o.key === 'chest') {
        ctx.shadowColor = '#ffcf56'
        ctx.shadowBlur = 22 + 9 * Math.sin(t * 4)
        sprite(sparkle, o.x - 41, o.y - 18, 61)
        sprite(sparkle, o.x + 41, o.y - 33, 68)
      }
      sprite(o.art, o.x, o.y, o.r * (target ? 3.97 : 3.6), Math.sin(t * 2 + o.x) * 0.1)
      ctx.shadowBlur = 0
      if (o.value) text(o.value, o.x, o.y + o.r + 6, 15)
    }
    ctx.save()
    ctx.translate(ox, oy)
    ctx.rotate(-angle)
    if (mode === 'aim') {
      ctx.setLineDash([6, 9])
      ctx.beginPath()
      ctx.moveTo(0, length)
      ctx.lineTo(0, Math.min(aim.range, Math.hypot(w, h)))
      ctx.lineDashOffset = -t * 40
      ctx.lineWidth = 2.5
      ctx.strokeStyle = aim.item ? '#bcfff5' : '#ffefb492'
      ctx.stroke()
      ctx.setLineDash([])
    }
    box(-2, 0, 4, length, '#ffe494', 3, '#74414b', 2)
    ctx.beginPath()
    ctx.moveTo(-9, length + 8)
    ctx.quadraticCurveTo(-28, length - 6, 0, length - 13)
    ctx.quadraticCurveTo(28, length - 6, 9, length + 8)
    ctx.lineCap = 'round'
    ctx.lineWidth = 10
    ctx.strokeStyle = '#60324b'
    ctx.stroke()
    ctx.lineWidth = 6
    ctx.strokeStyle = '#ffcb4a'
    ctx.stroke()
    ctx.restore()
    if (loot) {
      s.glow(x, y, 49, '#ffce74')
      sprite(loot.art, x, y + 12, loot.r * 3.6, Math.sin(t * 8) * 0.14)
    }
    box(ox - 17, oy - 23, 34, 34, '#d18a4f', 17, '#613449')
    box(ox - 9, oy - 15, 18, 18, '#ffcf65', 10, '#613449')
    ctx.save()
    ctx.translate(ox, oy - 6)
    ctx.rotate(length / 18)
    box(-12, -2, 24, 4, '#73414b')
    box(-2, -12, 4, 24, '#73414b')
    box(-4, -4, 8, 8, '#fff4b3')
    ctx.restore()
    if (left <= 0 && !s.done)
      s.choice('还差 ' + (2100 - score) + ' 分，继续寻宝吧！', {
        '再加 15 秒': () => (left = 15),
        重来本关: start,
      })
    return s.done && score < 2100 ? '宝箱到手！' : score + ' / 2100'
  }
  return {
    frame,
    down: launch,
    key: (code) => {
      if (code === 'Space' || code === 'ArrowDown') launch()
    },
  }
}
export const { mount, unmount } = game(setup)
