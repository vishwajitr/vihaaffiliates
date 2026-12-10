type RateWindow = { startedAt: number; count: number }

const windows = new Map<string, RateWindow>()
const WINDOW_MS = 60_000
const MAX_REQUESTS_PER_WINDOW = 30

export function allowRequest(key: string) {
  const now = Date.now()
  const current = windows.get(key)

  if (!current || now - current.startedAt >= WINDOW_MS) {
    windows.set(key, { startedAt: now, count: 1 })
  } else if (current.count >= MAX_REQUESTS_PER_WINDOW) {
    return false
  } else {
    current.count += 1
  }

  if (windows.size > 2_000) {
    for (const [entryKey, entry] of windows) {
      if (now - entry.startedAt >= WINDOW_MS) windows.delete(entryKey)
    }
  }

  return true
}
