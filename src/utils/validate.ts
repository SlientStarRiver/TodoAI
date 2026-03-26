import type { NormalizedTodo } from '../types/deepseek'
import type { DeepSeekTodoItem, DeepSeekTodosResponse } from '../types/deepseek'

const MAX_TODOS_FROM_AI = 6

function normalizeTodoItem(item: DeepSeekTodoItem, now: number): NormalizedTodo | null {
  if (typeof item !== 'object' || item === null) return null
  if (typeof item.title !== 'string' || item.title.trim().length === 0) return null

  const title = item.title.trim()
  const detail = typeof item.detail === 'string' ? item.detail.trim() : undefined
  const done = typeof item.done === 'boolean' ? item.done : false
  // 注意：createdAt 由前端统一使用“当前生成时间”，避免模型返回固定年份（如 2024）导致展示错误。
  void item.createdAt
  return { title, detail: detail || undefined, done, createdAt: now }
}

function extractJsonArrayText(text: string): string {
  const start = text.indexOf('[')
  if (start < 0) throw new Error('AI 返回中未找到 JSON 数组起始符号 "["')

  // 找到最末的 ']' 之前可能夹杂 ] 字符；用简单策略：
  // 1) 先去掉 Markdown 代码块（如存在）
  const withoutFences = text.replace(/```[\s\S]*?```/g, (m) => m.replace(/```[a-zA-Z]*\n?/, '').replace(/```$/, ''))
  const start2 = withoutFences.indexOf('[')
  const source = start2 >= 0 ? withoutFences : text
  const s = source.indexOf('[')
  const e = source.lastIndexOf(']')
  if (s < 0 || e < 0 || e <= s) throw new Error('AI 返回中未能提取完整 JSON 数组')
  return source.slice(s, e + 1)
}

export function normalizeTodosFromAiContent(content: string): NormalizedTodo[] {
  const trimmed = content.trim()
  if (!trimmed) return []

  const now = Date.now()
  let rawArrayText: string
  try {
    rawArrayText = extractJsonArrayText(trimmed)
  } catch (err) {
    throw err instanceof Error ? err : new Error('无法从 AI 返回中提取 JSON 数组')
  }

  let parsed: unknown
  try {
    parsed = JSON.parse(rawArrayText) as unknown
  } catch {
    throw new Error('AI 返回的 JSON 数组无法解析，请检查提示词约束是否生效')
  }

  if (!Array.isArray(parsed)) throw new Error('AI 返回 JSON 不是数组')

  const todos: NormalizedTodo[] = []
  for (const item of parsed as DeepSeekTodosResponse) {
    const normalized = normalizeTodoItem(item, now)
    if (normalized) todos.push(normalized)
  }

  return todos.slice(0, MAX_TODOS_FROM_AI)
}

