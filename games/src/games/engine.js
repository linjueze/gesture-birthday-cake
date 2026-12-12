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
  function mount(container, canvas, { onWin, onProgress, audio }) {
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
      canvas.width = Math.round(w * scale * devicePixelRatio)
      canvas.height = Math.round(h * scale * devicePixelRatio)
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
      for (let i = 0; i < count; i++)
        particles.push({
          x,
          y,
          vx: rand(-160, 160),
          vy: rand(-245, 35),
          color,
          life: rand(0.34, 0.82),
          spark: i % 3 === 0,
        })
    }
    function float(label, x, y, color = '#ffe17e') {
      particles.push({ x, y, label, vx: 0, vy: -78, life: 0.91, color })
    }
    function choice(message, actions) {
      paused = true
      keys.clear()
      onProgress({ time, failed: true })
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
          action()
          canvas.focus({ preventScroll: true })
        }
        menu.append(button)
      }
      menu.querySelector('button').focus({ preventScroll: true })
    }
    function finish(delay = 0.8) {
      if (done) return
      done = true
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
        shakeUntil = time + 0.3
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
          b.x += b.vx * dt
          b.y += b.vy * dt
          ctx.globalAlpha = Math.min(1, b.life * 3)
          if (b.label) text(b.label, b.x, b.y, 23, b.color)
          else {
            b.vy += 420 * dt
            if (b.spark) sprite(starArt, b.x, b.y, 55, b.life * 4)
            else box(b.x, b.y, 7, 7, b.color, 4)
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
