export function readJson<T>(
  key: string,
  fallback: T,
  parse: (raw: unknown) => T
): T {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    const parsed: unknown = JSON.parse(raw)
    return parse(parsed)
  } catch {
    return fallback
  }
}

export function writeJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // localStorage 可能在隐私模式/异常环境中不可用，避免影响主流程
  }
}

