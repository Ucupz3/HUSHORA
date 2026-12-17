export function readStore<T>(key: string, fallback: T): T {
  try {
    const saved = localStorage.getItem('unsaid:' + key)
    return saved ? (JSON.parse(saved) as T) : fallback
  } catch {
    return fallback
  }
}

export function writeStore(key: string, value: unknown): boolean {
  try {
    localStorage.setItem('unsaid:' + key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

export function clearUnsaidStorage() {
  Object.keys(localStorage)
    .filter(key => key.startsWith('unsaid:'))
    .forEach(key => localStorage.removeItem(key))
  indexedDB.deleteDatabase('unsaid-chat')
}

export function formatCount(value: number): string {
  if (value < 1000) return String(value)
  return (value / 1000).toFixed(value >= 10000 ? 0 : 1).replace('.0', '') + ' rb'
}