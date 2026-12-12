import { SITE_CONFIG as config } from './config.js'

const valid = (list) =>
  new Set(Array.isArray(list) ? list.filter((n) => Number.isInteger(n) && n >= 1 && n <= 5) : [])
let memory,
  volatile = false
export function load() {
  if (volatile) return memory
  try {
    const data = JSON.parse(localStorage.getItem(config.storageKey))
    const won = valid(data?.won)
    const read = valid(data?.read)
    return { won, read: won.size === 5 ? read : new Set() }
  } catch {
    return memory || { won: new Set(), read: new Set() }
  }
}
export function save(progress) {
  memory = progress
  try {
    localStorage.setItem(
      config.storageKey,
      JSON.stringify({
        won: [...progress.won],
        read: [...progress.read],
      }),
    )
    volatile = false
    return true
  } catch {
    volatile = true
    return false
  }
}
