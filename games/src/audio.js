let ctx, master
const notes = {
  click: [660, 880],
  win: [523, 659, 784, 1047, 1319],
  ding: [988, 1319],
  party: [392, 523, 659, 784, 1047, 1568],
  open: [784, 1047, 1319, 1568],
  jump: [340],
  coin: [1047, 1397],
  hook: [184, 145, 123],
  gem: [1175, 1568, 1976],
  slice: [950],
  combo: [784, 988, 1175, 1568],
  munch: [392, 784],
  pew: [720],
  hit: [247, 164],
  boom: [196, 392, 587, 784, 988, 1568],
  pickup: [784, 1047],
}
function unlock() {
  if (!window.AudioContext) return
  if (!ctx) {
    ctx = new AudioContext()
    master = ctx.createGain()
    master.gain.value = audio.muted ? 0 : 0.32
    master.connect(ctx.destination)
  }
  if (ctx.state === 'suspended') ctx.resume()
}
function puff(time, duration, frequency) {
  const n = Math.floor(ctx.sampleRate * duration)
  const buf = ctx.createBuffer(1, n, ctx.sampleRate)
  const data = buf.getChannelData(0)
  for (let i = 0; i < n; i++) data[i] = (Math.random() - 0.5) * (1 - i / n) ** 3
  const src = ctx.createBufferSource(),
    filter = ctx.createBiquadFilter()
  src.buffer = buf
  filter.frequency.value = frequency
  src.connect(filter).connect(master)
  src.start(time)
}
export const audio = {
  muted: false,
  unlock,
  toggle() {
    this.muted = !this.muted
    if (master) master.gain.value = this.muted ? 0 : 0.32
  },
  play(name, pitch = 1) {
    if (!ctx || this.muted) return
    const now = ctx.currentTime
    const big = ['party', 'win', 'boom'].includes(name)
    if (big) [0, 0.28, 0.6].forEach((t) => puff(now + t, 0.45, 1700))
    if (name === 'slice' || name === 'open') puff(now, 0.18, 4500)
    notes[name].forEach((freq, i) => {
      freq *= pitch
      const o = ctx.createOscillator(),
        v = ctx.createGain()
      const start = now + i * (big ? 0.092 : 0.054),
        end = start + (big ? 0.57 : name === 'pew' ? 0.09 : 0.22)
      o.type = ['jump', 'hook', 'munch', 'pew'].includes(name) ? 'triangle' : 'sine'
      o.frequency.setValueAtTime(freq, start)
      o.frequency.exponentialRampToValueAtTime(
        freq * ({ jump: 2.7, pew: 0.35, slice: 0.28, click: 1.1 }[name] || 1.01),
        end,
      )
      v.gain.setValueAtTime(0.001, start)
      v.gain.exponentialRampToValueAtTime(name === 'pew' ? 0.045 : 0.24, start + 0.008)
      v.gain.exponentialRampToValueAtTime(0.0001, end)
      o.connect(v).connect(master)
      o.start(start)
      o.stop(end + 0.01)
    })
  },
}
