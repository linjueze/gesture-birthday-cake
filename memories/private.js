// v1 文件格式为 12 字节随机 IV、密文、16 字节认证标签。相册和序号参与认证。
export async function openAlbum(token) {
  const match = /^([a-f0-9]{32})\.([a-zA-Z0-9_-]{43})$/.exec(token)
  if (!match || !globalThis.crypto?.subtle) throw new Error('Invalid album')
  const [, id, encoded] = match
  // Reject non-canonical base64url (the final two padding bits must be zero).
  if (!/[AEIMQUYcgkosw048]$/.test(encoded)) throw new Error('Invalid album')
  const raw = Uint8Array.from(atob(encoded.replace(/-/g, '+').replace(/_/g, '/') + '='), c => c.charCodeAt(0))
  const key = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt'])
  raw.fill(0)
  const readOnce = async (name, signal, priority) => {
    const controller = new AbortController()
    const abort = () => controller.abort()
    if (signal?.aborted) abort()
    signal?.addEventListener('abort', abort, {once:true})
    const timer = setTimeout(abort, name === 'index' ? 6000 : 20000)
    try {
      const url = new URL('./albums/' + id + '/' + name + '.bin', import.meta.url)
      const response = await fetch(url, {
        signal: controller.signal, credentials:'omit', cache:'no-store', redirect:'error', priority
      })
      if (response.status === 408 || response.status === 429 || response.status >= 500)
        throw new TypeError('Temporary network failure')
      if (!response.ok) throw new Error('Album unavailable')
      const data = new Uint8Array(await response.arrayBuffer())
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
  async function read(name, signal, priority='high') {
    for (let attempt=0; ; attempt++) {
      signal?.throwIfAborted()
      try {
        return await readOnce(name, signal, priority)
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
  const manifest = JSON.parse(new TextDecoder().decode(await read('index')))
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
    photo.preview = async () => (await load(number)).slice(offset, offset+length, 'image/webp')
  }
  photos.warm = () => {
    if (warming) return warming
    const currentLifetime = lifetime
    // 先全速拉取 p0（首屏正中及左右各 5 张），完成后并行预取其余小图包，减少往返延迟。
    const batches = [...new Set(manifest.previews.map(entry => entry[0]))].sort((a, b) => a - b)
    warming = (async () => {
      if (!batches.length || currentLifetime.signal.aborted) return
      try {
        await load(batches[0])
      } catch {
        return
      }
      if (currentLifetime.signal.aborted || batches.length <= 1) return
      await Promise.allSettled(batches.slice(1).map(batch => load(batch)))
    })().finally(() => {
      if (lifetime === currentLifetime && packs.size < batches.length) warming = null
    })
    return warming
  }
  photos.release = () => {
    lifetime.abort()
    packs.clear()
    lifetime = new AbortController()
    warming = null
  }
  return photos
}
