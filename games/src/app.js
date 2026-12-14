import { SITE_CONFIG as site, LETTERS_CONFIG as letters } from './config.js'
import { load, save } from './storage.js'
import { audio } from './audio.js'
import { svg, mascot, star, p, bunny, bear, berry, snake, jet, rect } from './components/art.js'
import { title, nightSky, icons } from './components/sky.js'
import { island } from './components/islands.js'
import { envelope, hearts, openLetter } from './components/envelope.js'
import { party } from './components/party.js'

const $ = (selector) => document.querySelector(selector)
const escapeText = (value) =>
  String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;')
const main = $('main'),
  modal = $('dialog')
const games = [
  ['皇冠兔跑酷', '点击或按空格 / ↑ 跳跃，空中再跳一次，冲向 21 号旗！'],
  ['星光黄金矿工', '点击或按空格 / ↓ 抓宝，攒满 2100 分或抓到发光信封！'],
  ['甜品切切乐', '按住划过甜品，切满 21 个，再连划 5 刀拆开礼盒！'],
  ['星光贪吃蛇', '滑动或用方向键 / WASD 移动，吃到 12 分，星星算双份！'],
  ['星际小飞机', '拖动、移动鼠标或按方向键 / WASD，自动发射！'],
]
const touchHints = [
  '轻点跳跃，空中再点一次，冲向 21 号旗！',
  '看准发光圆环，轻点抓钩。攒满 2100 分或抓到信封！',
  '滑动切满 21 个甜品，再来回划 5 刀拆礼盒！',
  '滑动或点方向键，吃到 12 分。星星算 2 分！',
  '拖动指尖控制飞机，自动发射，击败蛋糕大王！',
]
const badges = [bunny, bear, berry, snake, jet]
const accents = ['#a4eb9b', '#ffc765', '#ff9eb4', '#7ef1cb', '#b6a8ff']
const pauseIcon = svg(
  rect(-15, -18, 10, 36, '#ffe3a1', 4, 0) + rect(5, -18, 10, 36, '#ffe3a1', 4, 0),
  '-23 -23 46 46',
)
let progress = load(),
  active,
  screen,
  pending = false,
  timer
const failures = Array(5).fill(0)
const complete = () => progress.won.size === 5
const preview = new URLSearchParams(location.search).get('unlock') === '1'
if (preview) {
  progress.won = new Set(letters.map((l) => l.id))
  const url = new URL(location.href)
  url.searchParams.delete('unlock')
  history.replaceState(null, '', url)
  persist()
}
function persist() {
  if (!save(progress) && !$('#warning')) {
    document.body.insertAdjacentHTML(
      'beforeend',
      '<div id="warning" role="alert">浏览器无法保存进度，请允许本地存储。</div>',
    )
  }
}
function collection() {
  $('#collection').innerHTML =
    letters
      .map((l) => `<span id="slot${l.id}">${progress.won.has(l.id) ? envelope(l) : icons.slot}</span>`)
      .join('') + `<strong><b>${progress.won.size}</b> / 5</strong>`
  $('#collection').setAttribute('aria-label', `已收集 ${progress.won.size} 封信，共 5 封`)
}
function change(next, html) {
  clearTimeout(timer)
  active?.unmount()
  active = null
  pending = false
  screen = next
  collection()
  document.body.dataset.screen = next
  main.innerHTML = html
  main.focus({ preventScroll: true })
  window.scrollTo(0, 0)
}
const route = 'M100 150C190 230 208 40 300 85S436 234 500 150S638 18 700 85S816 236 900 150'
function map() {
  const track = svg(
    p(route, 'none', 9, '#ffb65225') + p(route, 'none', 3, '#ffdc7b'),
    '0 0 1000 260',
    'route',
  )
  const levels = letters
    .map(
      ({ id }, i) => `
    <button class="level" style="--accent:${accents[i]}" aria-label="第 ${id} 关 ${games[i][0]}${progress.won.has(id) ? '，已通关，可重玩' : ''}">
      ${island(i, progress.won.has(id))}
      <span class="label">${games[i][0]}<i></i></span>
    </button>`,
    )
    .join('')
  change(
    'map',
    `
    <section class="intro">
      <h1 aria-label="${escapeText(site.title)}">${title()}</h1>
      <p>挑战 <b>5</b> 个小游戏，集齐 <b>5</b> 封专属生日来信</p>
    </section>
    <nav class="map" aria-label="自由选择关卡">${track}${levels}</nav>
    <div class="destination">
      <button class="gate" ${complete() ? '' : 'disabled'}>${complete() ? svg(star(), ' -20 -20 40 40') : icons.lock}信封大礼台</button>
      <p>${complete() ? '来信已集齐，点击拆信吧！' : '集齐 5 封信后解锁'}</p>
    </div>
    <a class="cake-link" href="../">🎂 回到星光蛋糕</a>`,
  )
  main.querySelectorAll('.level').forEach((el, i) => (el.onclick = () => play(i)))
  $('.gate').onclick = stage
}
async function play(i) {
  const letter = letters[i]
  const [name, desktopHint] = games[i]
  const hint = matchMedia('(pointer: coarse)').matches ? touchHints[i] : desktopHint
  change(
    'play',
    `
    <section class="game ${letter.gameKey}" style="--accent:${accents[i]}">
      <div class="game-title">
        <div class="play-tools">
          <button class="back" aria-label="回到地图">${icons.back}<span>地图</span></button>
          <button class="pause-game" aria-label="暂停游戏" title="暂停游戏 (Esc)">${pauseIcon}</button>
        </div>
        <h1>${svg(badges[i], '-69 -72 138 138')}${name}</h1>
        <output></output>
      </div>
      <p class="hint">${svg(star(), ' -20 -20 40 40')}${hint}</p>
      <div class="board"><canvas aria-label="${hint}"></canvas><div class="pause" hidden></div></div>
      <div class="controls"></div>
      <button class="skip" hidden>🎂 寿星特权：直接通关领信</button>
    </section>`,
  )
  $('.back').onclick = map
  const box = $('.game')
  let mod
  try {
    mod = await import(`./games/${letter.gameKey}.js`)
  } catch {
    if (!box.isConnected) return
    box.querySelector('.board').innerHTML =
      '<p class="retry">这关没加载好，检查网络后再试一次。<button class="back">重新加载</button></p>'
    box.querySelector('.retry button').onclick = () => location.reload()
    return
  }
  if (!box.isConnected) return
  const skip = $('.skip')
  const win = () => reward(letter)
  skip.onclick = win
  active = mod
  mod.mount(box, $('.board canvas'), {
    audio,
    onWin: win,
    onRestart: () => play(i),
    onProgress({ time, status, failed, done }) {
      if (failed) failures[i]++
      if (!done && (time >= site.helpAfter || failures[i] >= site.helpFailures)) skip.hidden = false
      if (status !== undefined && $('output').textContent !== status) $('output').textContent = status
    },
  })
}
function reward(letter) {
  if (!active) return
  const replay = progress.won.has(letter.id)
  const image = $('.board canvas')
  active.unmount()
  active = null
  screen = 'reward'
  const slot = $('#slot' + letter.id)
  progress.won.add(letter.id)
  persist()
  audio.play('win')
  party()
  image.closest('section').inert = true
  main.insertAdjacentHTML(
    'beforeend',
    `
    <div class="veil"><section role="status" class="prize" style="--accent:${letter.paperColor}">
      <div class="ribbon">✦　${replay ? '重玩成功' : progress.won.size + ' / 5 封'}　✦</div>
      <h2>${replay ? '再次通关！' : '收到一封生日来信！'}</h2>
      <div class="sunburst">${envelope(letter)}</div>
      <b>From ${escapeText(letter.from)}</b><p>${escapeText(letter.tagline)}</p>
    </section></div>`,
  )
  timer = setTimeout(() => {
    const mail = $('.prize svg'),
      a = mail.getBoundingClientRect(),
      b = slot.getBoundingClientRect()
    const dx = b.left + b.width / 2 - a.left - a.width / 2,
      dy = b.top + b.height / 2 - a.top - a.height / 2
    mail.animate(
      [
        { transform: 'none' },
        { transform: 'translateY(-30px) scale(1.15) rotate(-12deg)', offset: 0.28 },
        { transform: `translate(${dx}px,${dy}px) scale(${b.width / a.width}) rotate(10deg)` },
      ],
      { duration: 740, easing: 'ease-in-out', fill: 'forwards' },
    )
    timer = setTimeout(() => {
      audio.play('ding')
      if (complete()) {
        stage()
        party(true)
        audio.play('party')
      } else map()
      $('#slot' + letter.id).animate([{ transform: 'scale(1.55)' }, { transform: 'scale(1)' }], 400)
    }, 740)
  }, 1750)
}
function stage() {
  change(
    'stage',
    `
    <section class="intro">
      <h1>${svg(star(), ' -20 -20 40 40')} 信封大礼台 ${svg(star(), ' -20 -20 40 40')}</h1>
      <p>21 岁生日快乐！点开信封，看看大家写给你的祝福吧</p>
    </section>
    <section class="letters" aria-label="生日来信">
    ${letters
      .map(
        (l) => `
      <button class="letter" style="--accent:${l.paperColor}">
        ${envelope(l)}<b>From ${escapeText(l.from)}</b>
        <span>${escapeText(l.title)}</span>${progress.read.has(l.id) ? '<em>已读 ✓</em>' : ''}
      </button>`,
      )
      .join('')}
    </section>
    <div class="stage-links"><button id="return">${icons.back}回到关卡地图</button><button id="reset">重置进度</button></div>`,
  )
  $('#return').onclick = map
  $('#reset').onclick = () => dialog(true)
  main.querySelectorAll('.letter').forEach((el, i) => {
    el.onpointerenter = () => hearts(el)
    el.onclick = async () => {
      if (pending) return
      pending = true
      const letter = letters[i]
      audio.play('open')
      await openLetter(el)
      progress.read.add(letter.id)
      persist()
      if (!el.querySelector('em')) el.insertAdjacentHTML('beforeend', '<em>已读 ✓</em>')
      window.location.href = letter.url
    }
  })
}
function dialog(reset = false) {
  if (pending || screen === 'reward') return
  modal.innerHTML = `<h2 id="dialog-title">${reset ? '重新开始冒险？' : '生日冒险指南'}</h2>
    ${
      reset
        ? '<p>通关记录和已读印章都会清空。</p>'
        : '<p>任选一座浮岛开始挑战。每关送你一封信，集齐五封后，就能在大礼台拆信啦！</p><p>玩满 25 秒或失误两次，就可以使用寿星特权直接领信。进度保存在这台设备的浏览器里。</p>'
    }
    <form method="dialog">${reset ? '<button value="clear">确认重置</button>' : ''}<button value="close" autofocus>${reset ? '取消' : '知道啦'}</button></form>`
  modal.returnValue = ''
  modal.showModal()
}
modal.onclose = () => {
  if (modal.returnValue === 'clear') {
    progress = { won: new Set(), read: new Set() }
    failures.fill(0)
    persist()
    map()
  }
}
document.title = site.title
$('#sky').innerHTML = nightSky()
$('.brand').innerHTML = svg(mascot, '-56 -42 112 86') + '<span>生日街机厅</span>'
$('#sound').setAttribute('aria-pressed', 'true')
$('#sound').innerHTML = icons.sound
$('#sound').onclick = () => {
  audio.toggle()
  $('#sound').innerHTML = audio.muted ? icons.mute : icons.sound
  $('#sound').setAttribute('aria-pressed', String(!audio.muted))
}
$('#help').innerHTML = icons.help
$('#help').onclick = () => dialog()
for (const event of ['pointerdown', 'keydown'])
  document.addEventListener(event, audio.unlock, { capture: true })
document.addEventListener(
  'click',
  (e) => {
    if (e.target.closest('button') && !e.target.closest('.letter')) audio.play('click')
  },
  true,
)
window.addEventListener('pageshow', (event) => {
  if (event.persisted || pending) {
    progress = load()
    if (complete()) stage()
    else map()
  }
})
if (complete()) {
  stage()
  if (preview) party(true)
} else map()
