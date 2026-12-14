import { svg, star, heart, twinkle } from '../components/art.js'

export const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n))
export const rand = (a, b) => a + Math.random() * (b - a)
const sprites = new Map()
function image(art) {
  if (!sprites.has(art)) {
    const img = new Image(384, 384)
    const markup = svg(art, '-72 -72 144 144').replace('<svg ', '<svg width="384" height="384" ')
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(markup)
    sprites.set(art, img)
  }
  return sprites.get(art)
}

// All game time, including effects and victory sequences, belongs to this one loop.
export function game(setup, dimensions) {
  let dispose
  function unmount() {
    dispose?.()
    dispose = null
  }
  function mount(container, canvas, { onWin, onProgress, onRestart, audio }) {
    unmount()
    const mobile = innerWidth < 660
    const [w, h] = dimensions?.(mobile) || (mobile ? [460, 590] : [880, 500])
    const ctx = canvas.getContext('2d')
    const controller = new AbortController()
    const listen = (el, type, fn) => el.addEventListener(type, fn, { signal: controller.signal })
    let frame,
      last = performance.now(),
      time = 0,
      paused = false,
      done = false,
      wonAt = Infinity,
      shakeUntil = 0
    const dialog = document.querySelector('dialog')
    const blocked = () => paused || done || dialog.open || document.hidden
    const keys = new Set()
    const particles = []
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    // Keep a reusable glow texture per colour, so effects cost one draw per light.
    const glows = new Map()
    function glow(x, y, r, color = '#ffd573', alpha = 0.6) {
      if (!glows.has(color)) {
        const tile = document.createElement('canvas')
        tile.width = tile.height = 128
        const c = tile.getContext('2d')
        const gradient = c.createRadialGradient(64, 64, 0, 64, 64, 64)
        gradient.addColorStop(0, color)
        gradient.addColorStop(1, color + '00')
        c.fillStyle = gradient
        c.fillRect(0, 0, 128, 128)
        glows.set(color, tile)
      }
      ctx.save()
      ctx.globalAlpha *= alpha
      ctx.drawImage(glows.get(color), x - r, y - r, 2 * r, 2 * r)
      ctx.restore()
    }
    function halo(x, y, r, color = '#ffe685') {
      particles.push({ x, y, r, color, life: 0.39, ring: true })
    }
    const stars = Array.from({ length: 85 }, () => [Math.random() * w, Math.random() * h, rand(0.65, 2)])
    function size() {
      const reserve =
        document.querySelector('header').offsetHeight +
        container.querySelector('.board').getBoundingClientRect().top -
        container.getBoundingClientRect().top +
        (container.classList.contains('snake') &&
        getComputedStyle(container.querySelector('.controls')).position !== 'absolute'
          ? 236
          : innerHeight <= 500
            ? 68
            : 92)
      const scale = Math.min((container.clientWidth - 6) / w, Math.max(182, innerHeight - reserve) / h, 1.35)
      container.style.setProperty('--board-width', w * scale + 'px')
      canvas.style.width = w * scale + 'px'
      canvas.style.height = h * scale + 'px'
      const newWidth = Math.round(w * scale * devicePixelRatio)
      const newHeight = Math.round(h * scale * devicePixelRatio)
      if (canvas.width === newWidth && canvas.height === newHeight) return
      const snapshot = paused || dialog.open ? document.createElement('canvas') : null
      if (snapshot) {
        snapshot.width = canvas.width
        snapshot.height = canvas.height
        snapshot.getContext('2d').drawImage(canvas, 0, 0)
      }
      canvas.width = newWidth
      canvas.height = newHeight
      if (snapshot) ctx.drawImage(snapshot, 0, 0, canvas.width, canvas.height)
      ctx.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0)
    }
    size()
    listen(window, 'resize', size)
    const point = (event) => {
      const b = canvas.getBoundingClientRect()
      return { x: ((event.clientX - b.left) * w) / b.width, y: ((event.clientY - b.top) * h) / b.height }
    }
    function sprite(art, x, y, width, angle = 0, height = width) {
      const img = image(art)
      if (!img.complete || !img.naturalWidth) return
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(angle)
      ctx.drawImage(img, -width / 2, -height / 2, width, height)
      ctx.restore()
    }
    function text(label, x, y, size = 22, color = '#fff5d9') {
      ctx.font = `900 ${size}px "Microsoft YaHei",sans-serif`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.strokeStyle = '#392940'
      ctx.lineWidth = Math.max(3, size * 0.17)
      ctx.lineJoin = 'round'
      ctx.strokeText(label, x, y)
      ctx.fillStyle = color
      ctx.fillText(label, x, y)
    }
    function box(x, y, width, height, color, r = 8, outline = '', thickness = 3) {
      ctx.beginPath()
      ctx.roundRect(x, y, width, height, r)
      ctx.fillStyle = color
      ctx.fill()
      if (outline) {
        ctx.strokeStyle = outline
        ctx.lineWidth = thickness
        ctx.stroke()
      }
    }
    function bg(a, b, scroll = 0) {
      const gradient = ctx.createLinearGradient(0, 0, 0, h)
      gradient.addColorStop(0, a)
      gradient.addColorStop(1, b)
      ctx.fillStyle = gradient
      ctx.fillRect(-10, -10, w + 20, h + 20)
      for (const [x, y, r] of stars) {
        ctx.globalAlpha = 0.55 + Math.sin(time * 2 + x) * 0.35
        const yy = (y + scroll * r) % h
        if (r > 1.83) sprite(sparkle, x, yy, 48)
        else box(x, yy, r * 1.4, r * 1.4, '#fff8d7', 3)
      }
      ctx.globalAlpha = 1
    }
    function burst(x, y, color = '#ffd271', count = 14) {
      if (count >= 12) halo(x, y, count > 30 ? 110 : 48, color)
      if (reduced) count = Math.ceil(count * 0.4)
      for (let i = 0; i < count; i++)
        particles.push({
          x,
          y,
          vx: rand(-160, 160),
          vy: rand(-245, 35),
          color,
          life: rand(0.34, 0.82),
          spark: i % 3 === 0,
          spin: rand(-7, 7),
        })
    }
    function float(label, x, y, color = '#ffe17e') {
      const margin = Math.min(w / 2, label.length * 12 + 10)
      particles.push({
        x: clamp(x, margin, w - margin),
        y: Math.max(y, 88),
        label,
        vx: 0,
        vy: -78,
        life: 0.91,
        color,
      })
    }
    function choice(message, actions, failed = true) {
      scene.up?.()
      manualPause = !failed
      pauseButton.disabled = true
      container.querySelector('.controls').inert = true
      paused = true
      keys.clear()
      if (failed) onProgress({ time, failed: true })
      const menu = container.querySelector('.pause')
      menu.hidden = false
      menu.innerHTML = '<p>' + message + '</p>'
      for (const [label, action] of Object.entries(actions)) {
        const button = document.createElement('button')
        button.textContent = label
        button.onclick = () => {
          menu.hidden = true
          paused = false
          menu.replaceChildren()
          pauseButton.disabled = false
          container.querySelector('.controls').inert = false
          canvas.focus({ preventScroll: true })
          action()
        }
        menu.append(button)
      }
      menu.querySelector('button').focus({ preventScroll: true })
    }
    let manualPause = false
    const pauseButton = container.querySelector('.pause-game')
    function pause() {
      if (paused || done || dialog.open) return
      choice('休息一下，冒险会等你', { 继续游戏: () => {}, 重新开始: onRestart }, false)
    }
    listen(pauseButton, 'click', pause)
    listen(document, 'visibilitychange', () => {
      if (document.hidden) pause()
    })
    function finish(delay = 0.8) {
      if (done) return
      done = true
      pauseButton.disabled = true
      wonAt = time + delay
      container.querySelector('.skip').hidden = true
    }
    const state = {
      w,
      h,
      mobile,
      ctx,
      canvas,
      container,
      audio,
      keys,
      listen,
      sprite,
      text,
      box,
      bg,
      burst,
      glow,
      halo,
      reduced,
      float,
      choice,
      finish,
      get time() {
        return time
      },
      get done() {
        return done
      },
      shake() {
        shakeUntil = reduced ? 0 : time + 0.22
        audio.play('hit')
      },
      fail() {
        onProgress({ time, failed: true })
      },
    }
    const scene = setup(state)
    canvas.tabIndex = 0
    canvas.focus({ preventScroll: true })
    listen(window, 'keydown', (ev) => {
      if (ev.code === 'Escape' && !ev.repeat && !dialog.open) {
        ev.preventDefault()
        if (paused && manualPause) container.querySelector('.pause button')?.click()
        else pause()
        return
      }
      if (blocked() || ev.altKey || ev.ctrlKey || ev.metaKey) return
      if (
        ![
          'Space',
          'ArrowDown',
          'ArrowUp',
          'ArrowLeft',
          'ArrowRight',
          'KeyW',
          'KeyA',
          'KeyS',
          'KeyD',
        ].includes(ev.code)
      )
        return
      if (ev.target.closest('button') && ev.code === 'Space') return
      ev.preventDefault()
      keys.add(ev.code)
      if (!ev.repeat) scene.key?.(ev.code)
    })
    listen(window, 'keyup', (ev) => keys.delete(ev.code))
    listen(window, 'blur', () => {
      keys.clear()
      scene.up?.()
    })
    let pointer = null
    listen(canvas, 'pointerdown', (ev) => {
      if (blocked() || !ev.isPrimary) return
      canvas.setPointerCapture(ev.pointerId)
      pointer = ev.pointerId
      scene.down?.(point(ev))
    })
    listen(canvas, 'pointermove', (ev) => {
      if (!blocked() && ev.isPrimary) scene.move?.(point(ev), ev.pointerId === pointer)
    })
    for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      listen(canvas, event, (ev) => {
        if (pointer !== ev.pointerId) return
        if (event === 'pointerup' && !blocked()) scene.move?.(point(ev), true)
        scene.up?.()
        pointer = null
      })
    }
    function tick(now) {
      const dt = clamp((now - last) / 1000, 0, 0.05)
      last = now
      if (!paused && !dialog.open && !document.hidden) {
        time += dt
        ctx.save()
        if (time < shakeUntil) ctx.translate(rand(-5, 5), rand(-4, 4))
        const status = scene.frame(dt, time)
        for (let i = particles.length - 1; i >= 0; i--) {
          const b = particles[i]
          b.life -= dt
          if (b.life < 0) {
            particles.splice(i, 1)
            continue
          }
          if (b.ring) {
            const u = b.life / 0.39
            ctx.globalAlpha = u * 0.66
            ctx.lineWidth = u * 4
            ctx.strokeStyle = b.color
            ctx.beginPath()
            ctx.arc(b.x, b.y, b.r * (1 - u * u), 0, Math.PI * 2)
            ctx.stroke()
            continue
          }
          b.x += b.vx * dt
          b.y += b.vy * dt
          ctx.globalAlpha = Math.min(1, b.life * 3)
          if (b.label)
            text(b.label, b.x, b.y, 23 + Math.sin(Math.min(1, (0.91 - b.life) * 4) * Math.PI) * 6, b.color)
          else {
            b.vy += 420 * dt
            if (b.spark) sprite(starArt, b.x, b.y, 55, b.life * 4)
            else {
              ctx.save()
              ctx.translate(b.x, b.y)
              ctx.rotate(b.spin * b.life)
              box(-2.5, -5, 5, 10, b.color, 2)
              ctx.restore()
            }
          }
        }
        ctx.restore()
        onProgress({ status, time, done })
        if (time >= wonAt) {
          onWin()
          return
        }
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    dispose = () => {
      cancelAnimationFrame(frame)
      controller.abort()
      container.querySelector('.controls').replaceChildren()
      container.querySelector('.pause').replaceChildren()
    }
  }
  return { mount, unmount }
}
export const starArt = star()
export const heartArt = heart(0, 0)
export const sparkle = twinkle(0, 0, 2)
