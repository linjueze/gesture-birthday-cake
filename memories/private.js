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
  const read = async (name, signal) => {
    const controller = new AbortController()
    const abort = () => controller.abort()
    if (signal?.aborted) abort()
    signal?.addEventListener('abort', abort, {once:true})
    const timer = setTimeout(abort, 20000)
    try {
      const url = new URL('./albums/' + id + '/' + name + '.bin', import.meta.url)
      const response = await fetch(url, {
        signal: controller.signal, credentials:'omit', cache:'no-store', redirect:'error'
      })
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
  const captions = JSON.parse(new TextDecoder().decode(await read('index')))
  if (!Array.isArray(captions) || !captions.length || !captions.every(c => typeof c === 'string'))
    throw new Error('Invalid album')
  return captions.map((caption,i) => ({
    caption,
    decrypt: async signal => new Blob([await read(String(i), signal)], {type:'image/jpeg'})
  }))
}
