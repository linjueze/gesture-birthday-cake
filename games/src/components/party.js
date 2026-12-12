const canvas = document.querySelector('#fireworks')
const ctx = canvas.getContext('2d')
const colors = ['#ff9db2', '#ffdd76', '#c1a1ff', '#80ffd5', '#fff6dc', '#7acfff']
let frame

export function party(grand = false) {
  cancelAnimationFrame(frame)
  const w = innerWidth,
    h = innerHeight,
    d = devicePixelRatio
  canvas.width = w * d
  canvas.height = h * d
  ctx.scale(d, d)
  const bits = []
  const start = performance.now()
  let bursts = 0
  function animate(t) {
    ctx.clearRect(0, 0, w, h)
    const age = (t - start) / 1000
    if (bursts < (grand ? 14 : 4) && age > bursts * 0.22) {
      const x = w * (bursts % 2 ? 0.62 : 0.08) + Math.random() * w * 0.3,
        y = h * (0.1 + 0.36 * Math.random())
      for (let j = 0; j < 80; j++) {
        const a = (j * Math.PI) / 40,
          s = 50 + Math.random() * 240
        bits.push({
          x,
          y,
          age,
          dx: Math.cos(a) * s,
          dy: Math.sin(a) * s - 70,
          c: colors[j % 6],
          spark: j % 2,
        })
      }
      bursts++
    }
    for (const b of bits) {
      const s = age - b.age
      ctx.globalAlpha = Math.max(0, 1 - s / (b.spark ? 1 : 2.1))
      if (!ctx.globalAlpha) continue
      ctx.save()
      ctx.translate(b.x + b.dx * s, b.y + b.dy * s + 165 * s * s)
      ctx.fillStyle = b.c
      ctx.rotate(6 * s + b.dx)
      ctx.fillRect(0, 0, b.spark ? 3 : 6, b.spark ? 3 : 12)
      ctx.restore()
    }
    if (age < (grand ? 5.4 : 3)) frame = requestAnimationFrame(animate)
  }
  frame = requestAnimationFrame(animate)
}
