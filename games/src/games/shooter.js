import { game, clamp, heartArt, starArt } from './engine.js'
import { jet, face, rect, p, crown, star, shine, e, g, berry } from '../components/art.js'

const candle =
  rect(-24, -27, 48, 70, '#ffb592', 12, 4) +
  rect(-23, -28, 46, 15, '#fff1cd', 6, 3) +
  p('M-14 -36Q-19 -47 4 -65Q28 -31 5 -30Z', '#ffde52') +
  face(0, 6, 0.85, 'wink')
const ghost =
  p('M-34 32V-3C-34 -55 34 -55 34 -3V32L17 22L0 32L-17 22Z', '#dfb7ff', 4) +
  face(0, -5, 0.94, 'blush') +
  star(-24, -31, 0.6)
const boss =
  rect(-57, -15, 114, 64, '#fb8b94', 13, 3.3) +
  rect(-54, 27, 108, 9, '#fff4c0', 4, 0) +
  rect(-44, -35, 88, 27, '#ffb577', 10) +
  p(
    'M-60 -2Q-61 -21 -39 -20H39Q60 -20 60 -2Q57 10 47 0Q39 -9 33 4Q26 12 17 -1Q6 -10 -4 0Q-15 9 -25 0Q-34 -9 -44 4Q-56 11 -60 -2Z',
    '#fff4cb',
  ) +
  face(0, 13, 1.14, 'wink') +
  g(-32, -36, 0.39, berry) +
  g(32, -36, 0.39, berry) +
  crown(0, -45, 1.1, 4)
const candy =
  e(0, 0, 25, 25, '#ff6588', 4) +
  e(0, 0, 16, 16, '#ffdaa9') +
  e(0, 0, 10, 10, '#ff6588') +
  shine('M-14 -11L-9 -15')
const upgrades = ['W', 'ϟ', '盾']
const maxHp = 212
function setup(s) {
  const { w, h, keys, audio, sprite, text, box, ctx } = s
  const player = { x: w / 2, y: h - 72 }
  let target = { ...player },
    hp = 5,
    safe = 0,
    shot = 0,
    wave = 0,
    ring = 13.6,
    boost = 0,
    spread = false,
    shield = false
  let enemies = [],
    bullets = [],
    drops = [],
    orbs = [],
    dropped = 0,
    health = maxHp,
    stars = 0,
    laser = 0
  const king = { x: w / 2, y: -100 }
  const near = (a, b, r) => Math.hypot(a.x - b.x, a.y - b.y) < r
  function hurt(t) {
    if (t < safe || s.done) return
    safe = t + 1.5
    if (shield) {
      shield = false
      audio.play('pickup')
      return
    }
    hp--
    s.shake()
    if (!hp)
      s.choice('补满爱心，接着刚才的进度飞！', {
        原地复活: () => {
          hp = 5
          safe = s.time + 2
          orbs = []
        },
      })
  }
  function aim(pt) {
    target = pt
  }
  function frame(dt, t) {
    s.bg('#121943', '#4b3972', t * 58)
    if (!s.done) {
      const dx =
        Number(keys.has('ArrowRight') || keys.has('KeyD')) - Number(keys.has('ArrowLeft') || keys.has('KeyA'))
      const dy =
        Number(keys.has('ArrowDown') || keys.has('KeyS')) - Number(keys.has('ArrowUp') || keys.has('KeyW'))
      if (dx || dy) target = { x: player.x + dx * 390 * dt, y: player.y + dy * 390 * dt }
      const speed = dx || dy ? 1 : Math.min(1, dt * 13)
      player.x += speed * (clamp(target.x, 28, w - 28) - player.x)
      player.y += speed * (clamp(target.y, 65, h - 38) - player.y)
      if (wave < 2 && t >= wave * 5.6) {
        for (let i = 0; i < 10; i++)
          enemies.push({
            x: (((i % 5) + 0.5) * w) / 5,
            origin: (((i % 5) + 0.5) * w) / 5,
            y: -48 - Math.floor(i / 5) * 98,
            type: (i + wave) % 2,
            phase: wave + i * 0.9,
            fire: t + 1.9 + i * 0.2,
          })
        wave++
      }
      if (t >= shot) {
        shot = t + (boost > t ? 0.077 : 0.133)
        if (laser < t) {
          audio.play('pew')
          laser = t + 0.19
        }
        for (const vx of spread ? [-168, 0, 168] : [0]) bullets.push({ x: player.x, y: player.y - 27, vx })
      }
      if (t >= 12) {
        king.x = w / 2 + Math.sin((t - 12) * 1.07) * w * 0.274
        king.y = Math.min(125, (t - 12) * 280 - 90) + Math.sin(t * 2.1) * 10
        if (t >= ring) {
          ring = t + 1.65
          for (let i = 0; i < 16; i++) {
            const a = (i * Math.PI) / 8 + t
            orbs.push({ x: king.x, y: king.y, dx: Math.cos(a) * 134, dy: Math.sin(a) * 134 })
          }
        }
      }
    }
    for (const m of enemies) {
      m.y += (dt * (h + 175)) / 6.2
      m.x = m.origin + Math.sin(t * 1.6 + m.phase) * w * 0.066
      sprite(m.type ? ghost : candle, m.x, m.y, 86, Math.sin(t * 3) * 0.13)
      if (t >= m.fire && m.y < player.y - 60) {
        orbs.push({ x: m.x, y: m.y, dx: 0, dy: 162 })
        m.fire = Infinity
      }
      if (near(m, player, 30)) {
        hurt(t)
        m.dead = true
      }
    }
    if (t >= 12 && !s.done) {
      sprite(boss, king.x, king.y, 195, Math.sin(t * 3) * 0.08)
      if (near(king, player, 63)) hurt(t)
    }
    for (const b of bullets) {
      b.y -= dt * 625
      b.x += b.vx * dt
      sprite(b.vx ? starArt : heartArt, b.x, b.y, 58)
      const hit = enemies.find((m) => !m.dead && near(b, m, 34))
      if (hit) {
        hit.dead = true
        b.dead = true
        stars++
        audio.play('munch')
        s.burst(hit.x, hit.y)
        if (dropped === 0 || stars % 2 === 0) drops.push({ x: hit.x, y: hit.y, type: dropped++ % 3 })
      } else if (t >= 12 && health > 0 && Math.abs(b.x - king.x) < 85 && Math.abs(b.y - king.y) < 71) {
        health = Math.max(0, health - (b.vx ? 0.36 : 1.2))
        b.dead = true
        s.burst(b.x, b.y, '#ff97bb', 3)
        if (health <= 0) {
          audio.play('boom')
          s.burst(king.x, king.y, '#ff7898', 90)
          orbs = []
          s.finish(1.25)
        }
      }
    }
    enemies = enemies.filter((o) => !o.dead && o.y < h + 40)
    bullets = bullets.filter((o) => !o.dead && o.y > -20)
    for (const d of drops) {
      d.y += dt * 130
      d.x += (player.x - d.x) * dt * 1.45
      box(d.x - 17, d.y - 17, 34, 34, ['#fa879d', '#ffbc40', '#55d9e9'][d.type], 12, '#fff9c3')
      text(upgrades[d.type], d.x, d.y, 21)
      if (near(d, player, 40)) {
        d.dead = true
        if (d.type === 0) spread = true
        if (d.type === 1) boost = t + 10
        if (d.type === 2) shield = true
        audio.play('pickup')
        s.float(['三向星光', '双倍射速', '星光护盾'][d.type], player.x, player.y - 43)
      }
    }
    drops = drops.filter((o) => !o.dead && o.y < h + 22)
    for (const b of orbs) {
      b.x += b.dx * dt
      b.y += b.dy * dt
      sprite(candy, b.x, b.y, 55, t * 2)
      if (near(b, player, 17)) {
        hurt(t)
        b.dead = true
      }
    }
    orbs = orbs.filter((b) => !b.dead && b.x > -12 && b.x < w + 12 && b.y > -12 && b.y < h + 12)
    if (t >= 11 && t < 13) text('🎂 贪吃蛋糕 Boss 来啦！', w / 2, h * 0.42, 28, '#ffdb81')
    if (t >= 12) {
      box(36, 21, w - 72, 17, '#443255', 9, '#ffdaa1')
      box(38, 23, ((w - 76) * health) / maxHp, 13, '#ff7b95')
      text('BOSS', w / 2, 29, 16)
    } else text('星光 ' + stars, w / 2, 32, 22)
    ctx.globalAlpha = safe > t && Math.sin(t * 30) > 0 ? 0.45 : 1
    if (shield) box(player.x - 44, player.y - 44, 88, 88, '#9efff222', 44, '#acfff9')
    sprite(jet, player.x, player.y, 94, clamp((target.x - player.x) * 0.004, -0.3, 0.3))
    sprite(starArt, player.x, player.y + 42 + Math.sin(t * 34) * 4, 49, t * 5)
    if (s.done) {
      for (let i = 0; i < 33; i++) sprite(candy, (i * 193) % w, (i * 54 + t * 275) % h, 60, t * i)
    }
    return '♥'.repeat(hp) + '♡'.repeat(5 - hp)
  }
  return {
    frame,
    down: aim,
    move: (pt, held) => {
      if (!s.mobile || held) aim(pt)
    },
  }
}
export const { mount, unmount } = game(setup, (mobile) => (mobile ? [460, 638] : [650, 540]))
