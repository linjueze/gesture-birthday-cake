// v1 文件格式为 12 字节随机 IV、密文、16 字节认证标签。相册和序号参与认证。
export async function openAlbum(token, onProgress) {
  const match = /^([a-f0-9]{32})\.([a-zA-Z0-9_-]{43})$/.exec(token)
  if (!match || !globalThis.crypto?.subtle) throw new Error('Invalid album')
  const [, id, encoded] = match
  // Reject non-canonical base64url (the final two padding bits must be zero).
  if (!/[AEIMQUYcgkosw048]$/.test(encoded)) throw new Error('Invalid album')
  const raw = Uint8Array.from(atob(encoded.replace(/-/g, '+').replace(/_/g, '/') + '='), c => c.charCodeAt(0))
  const key = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt'])
  raw.fill(0)
  const readOnce = async (name, signal, priority, progress) => {
    const controller = new AbortController()
    const abort = () => controller.abort()
    if (signal?.aborted) abort()
    signal?.addEventListener('abort', abort, {once:true})
    const idleMs = 30000
    let timer = setTimeout(abort, idleMs)
    try {
      const url = new URL('./albums/' + id + '/' + name + '.bin', import.meta.url)
      const response = await fetch(url, {
        signal: controller.signal, credentials:'omit', cache:'no-store', redirect:'error', priority
      })
      if (response.status === 408 || response.status === 429 || response.status >= 500)
        throw new TypeError('Temporary network failure')
      if (!response.ok) throw new Error('Album unavailable')
      const total = Number(response.headers.get('content-length'))
      // 仅在网络长时间没有返回新数据时重试。慢速但持续的传输不应被中途取消。
      let data
      if (response.body?.getReader) {
        const reader = response.body.getReader()
        const chunks = []
        let length = 0
        while (true) {
          const {done,value} = await reader.read()
          if (done) break
          clearTimeout(timer)
          timer = setTimeout(abort, idleMs)
          chunks.push(value)
          length += value.byteLength
          if (total) progress?.(Math.min(99, Math.floor(100*length/total)))
        }
        data = new Uint8Array(length)
        let offset = 0
        for (const chunk of chunks) {
          data.set(chunk, offset)
          offset += chunk.byteLength
        }
      } else {
        data = new Uint8Array(await response.arrayBuffer())
      }
      clearTimeout(timer)
      const additionalData = new TextEncoder().encode('birthday-v1/' + id + '/' + name)
      return await crypto.subtle.decrypt({
        name:'AES-GCM', iv:data.subarray(0,12), additionalData, tagLength:128
      }, key, data.subarray(12))
    } finally {
      clearTimeout(timer)
      signal?.removeEventListener('abort', abort)
    }
  }
  // 只重试临时网络故障。相册关闭时立即停止等待，不重试认证失败或缺失的文件。
  async function read(name, signal, priority='high', progress) {
    for (let attempt=0; ; attempt++) {
      if (signal?.aborted) throw new DOMException('Album closed', 'AbortError')
      try {
        return await readOnce(name, signal, priority, progress)
      } catch (error) {
        if (signal?.aborted || !(error instanceof TypeError || error.name === 'AbortError')) throw error
        const offline = navigator.onLine === false
        if (attempt >= 2 && !offline) throw error
        await new Promise(resolve => {
          const resume = () => {
            clearTimeout(timer)
            window.removeEventListener('online', resume)
            signal?.removeEventListener('abort', resume)
            resolve()
          }
          const timer = offline ? null : setTimeout(resume, attempt ? 900 : 300)
          window.addEventListener('online', resume)
          signal?.addEventListener('abort', resume)
        })
        if (offline) attempt = -1
      }
    }
  }
  const manifest = JSON.parse(new TextDecoder().decode(await read('index', undefined, 'auto', onProgress)))
  const captions = Array.isArray(manifest) ? manifest : manifest.captions
  if (!Array.isArray(captions) || !captions.length || !captions.every(c => typeof c === 'string'))
    throw new Error('Invalid album')
  const photos = captions.map((caption,i) => ({
    caption,
    decrypt: async (signal,priority) => new Blob([await read(String(i), signal, priority)], {type:'image/jpeg'})
  }))
  if (manifest.v !== 2) return photos

  // 只在当前仪式的内存里共用小图包；单张照片离开画面不取消整包请求。
  const packs = new Map()
  const originals = new Map()
  const nativeCache = new Map()
  let nativePending = null
  let lifetime = new AbortController()
  let warming = null
  function load(number) {
    if (!packs.has(number)) {
      const pending = read('p' + number, lifetime.signal, number ? 'low' : 'high')
        .then(bytes => new Blob([bytes]))
        .catch(error => {
          if (packs.get(number) === pending) packs.delete(number)
          throw error
        })
      packs.set(number, pending)
    }
    return packs.get(number)
  }
  for (const [i,photo] of photos.entries()) {
    const [number,offset,length] = manifest.previews[i]
    // 每个位置在打开相册时已有一张 JPEG，不依赖后续 WebP 包和高清图的请求。
    if (manifest.thumbs?.[i]) {
      const bytes = Uint8Array.from(atob(manifest.thumbs[i]), c => c.charCodeAt(0))
      photo.thumb = new Blob([bytes], {type:'image/jpeg'})
    }
    if (manifest.screen?.[i]) {
      const bytes = Uint8Array.from(atob(manifest.screen[i]), c => c.charCodeAt(0))
      const screen = new Blob([bytes], {type:'image/webp'})
      photo.preview = async () => screen
    } else {
      photo.preview = async () => (await load(number)).slice(offset, offset+length, 'image/webp')
    }
    // 原尺寸只供点开放大查看。只缓存最近两张压缩文件，切换时不把整本相册解码进内存。
    if (manifest.native) photo.native = async (signal, progress) => {
      if (nativeCache.has(i)) return nativeCache.get(i)
      const request = read('r' + i, signal, 'high', progress)
      nativePending = request
      let bytes
      try {
        bytes = await request
      } finally {
        if (nativePending === request) nativePending = null
      }
      if (signal.aborted) throw new DOMException('Photo closed', 'AbortError')
      const blob = new Blob([bytes], {type:'image/jpeg'})
      nativeCache.set(i, blob)
      if (nativeCache.size > 2) nativeCache.delete(nativeCache.keys().next().value)
      return blob
    }
    // 高清图随相册而非屏幕上的相框存活。只保留 JPEG 数据，不同时解码整本相册。
    photo.full = (priority='high') => {
      if (!originals.has(i)) {
        const pending = photo.decrypt(lifetime.signal, priority).catch(error => {
          if (originals.get(i) === pending) originals.delete(i)
          throw error
        })
        originals.set(i, pending)
      }
      return originals.get(i)
    }
  }
  photos.warm = () => {
    if (warming) return warming
    const {signal} = lifetime
    // 先全速拉取 p0（首屏正中及左右各 5 张），完成后并行预取其余小图包，减少往返延迟。
    const batches = [...new Set(manifest.previews.filter((_,i)=>!manifest.screen?.[i]).map(entry => entry[0]))].sort((a, b) => a - b)
    warming = (async () => {
      if (signal.aborted) return
      // 优先加载预览，但某个包长时间没响应时，其他照片也要能继续下载。
      const headStart = pending => Promise.race([pending, new Promise(resolve => setTimeout(resolve, 2000))])
      if (batches.length) {
        await headStart(load(batches[0]).catch(() => {}))
        if (signal.aborted) return
        await headStart(Promise.allSettled(batches.slice(1).map(batch => load(batch))))
      }
      // 各包互不依赖。后台最多同时拉两张，正在看的照片可直接发起高优先级请求。
      let cursor = 0
      const failed = []
      async function worker() {
        while (!signal.aborted && cursor < photos.length) {
          // 用户正在查看原图，暂停发起新的后台下载，给当前照片留出带宽。
          if (nativePending) {
            await nativePending.catch(() => {})
            continue
          }
          const photo = photos[cursor++]
          try { await photo.full('low') }
          catch { failed.push(photo) }
        }
      }
      await Promise.all(Array.from({length:navigator.connection?.saveData ? 1 : 2}, worker))
      for (const photo of failed) {
        if (signal.aborted) break
        await photo.full('low').catch(() => {})
      }
    })().finally(() => {
      if (!signal.aborted && (packs.size < batches.length || originals.size < photos.length)) warming = null
    })
    return warming
  }
  photos.release = () => {
    lifetime.abort()
    packs.clear()
    originals.clear()
    nativeCache.clear()
    lifetime = new AbortController()
    warming = null
  }
  return photos
}
