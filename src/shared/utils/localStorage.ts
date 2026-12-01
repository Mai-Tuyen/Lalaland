function isBrowser(): boolean {
  return typeof window !== "undefined"
}

export function getLocalStorage<T = string>(key: string): T | null {
  if (!isBrowser()) return null

  const value = window.localStorage.getItem(key)
  if (value === null) return null

  try {
    return JSON.parse(value) as T
  } catch {
    return value as T
  }
}

export function setLocalStorage<T>(key: string, value: T): void {
  if (!isBrowser()) return

  if (typeof value === "string") {
    window.localStorage.setItem(key, value)
    return
  }

  window.localStorage.setItem(key, JSON.stringify(value))
}

export function clearLocalStorage(key?: string): void {
  if (!isBrowser()) return

  if (key) {
    window.localStorage.removeItem(key)
    return
  }

  window.localStorage.clear()
}
