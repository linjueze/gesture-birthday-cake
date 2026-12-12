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
      [0.88, 0.37, 'big'],
      [0.48, 0.49, 'bag'],
      [0.13, 0.65, 'big'],
      [0.3, 0.7, 'rock'],
      [0.78, 0.63, 'gem'],
      [0.91, 0.84, 'bag'],
      [0.4, 0.87, 'small'],
      [0.61, 0.86, 'chest'],
      [0.22, 0.89, 'gem'],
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
    if (mode === 'out') {
      const index = objects.findIndex((o) => Math.hypot(x - o.x, y - o.y) < o.r + 10)
      if (index >= 0) {
        loot = objects.splice(index, 1)[0]
        mode = 'in'
        audio.play(loot.key === 'gem' ? 'gem' : 'pickup')
      } else if (x < 9 || x > w - 9 || y > h - 9) mode = 'in'
    }
    s.bg('#282451', '#61395d')
    for (let i = 0; i < 4; i++) {
      const depth = oy + reach * (0.12 + i * 0.25)
      ctx.beginPath()
      ctx.moveTo(0, depth)
      for (let u = 0; u <= w; u += 10) ctx.lineTo(u, depth + 10 * Math.cos(i + u / 60))
      ctx.lineTo(w, h)
      ctx.lineTo(0, h)
      ctx.fillStyle = '#210f3033'
      ctx.fill()
    }
    box(0, 0, w, oy, '#353263', 0)
    box(0, oy - 15, w, 19, '#ca835d', 5, '#573449')
    box(0, oy - 15, w, 8, '#ffca7c')
    sprite(bear, ox - 26, 57, 119)
    if (loot?.speed < 250)
      sprite(p('M0 -26Q-29 23 0 24Q29 23 0 -26Z', '#75e8ff', 5), ox + 13, 43 + Math.sin(t * 7) * 6, 51)
    text(Math.ceil(left) + ' 秒', 61, 39, 23, left < 10 ? '#ffa393' : '#ffdf90')
    text(boost > t ? '加速 ' + Math.ceil(boost - t) + 's' : '目标 2100', w - 68, 39, 20)
    for (const o of objects) {
      if (o.key === 'chest') {
        ctx.shadowColor = '#ffcf56'
        ctx.shadowBlur = 22 + 9 * Math.sin(t * 4)
        sprite(sparkle, o.x - 41, o.y - 18, 61)
        sprite(sparkle, o.x + 41, o.y - 33, 68)
      }
      sprite(o.art, o.x, o.y, o.r * 3.6, Math.sin(o.x) * 0.12)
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
      ctx.lineTo(0, h)
      ctx.lineWidth = 2.5
      ctx.strokeStyle = '#ffefb492'
      ctx.stroke()
      ctx.setLineDash([])
    }
    box(-2, 0, 4, length, '#ffe494', 3, '#74414b', 2)
    ctx.beginPath()
    ctx.moveTo(-9, length + 8)
    ctx.lineTo(-16, length - 1)
    ctx.lineTo(0, length - 11)
    ctx.lineTo(16, length - 1)
    ctx.lineTo(9, length + 8)
    ctx.lineWidth = 6
    ctx.strokeStyle = '#ffcb4a'
    ctx.stroke()
    ctx.restore()
    if (loot) sprite(loot.art, x, y + 12, loot.r * 3.6)
    box(ox - 17, oy - 23, 34, 34, '#d18a4f', 17, '#613449')
    box(ox - 9, oy - 15, 18, 18, '#ffcf65', 10, '#613449')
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
