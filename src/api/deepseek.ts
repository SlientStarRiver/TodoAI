import type { NormalizedTodo } from '../types/deepseek'

import { buildTodoJsonPrompt } from '../utils/prompt'
import { normalizeTodosFromAiContent } from '../utils/validate'

type DeepSeekMode = 'direct' | 'proxy'

const DIRECT_BASE_URL = 'https://api.deepseek.com'

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null
}

function extractContentFromDeepSeekResponse(data: unknown): string | null {
  if (!isRecord(data)) return null
  const choices = data['choices']
  if (!Array.isArray(choices) || choices.length === 0) return null
  const first = choices[0]
  if (!isRecord(first)) return null
  const message = first['message']
  if (!isRecord(message)) return null
  const content = message['content']
  return typeof content === 'string' ? content : null
}

export async function generateTodosByDeepSeek(params: {
  key: string
  idea: string
  mode: DeepSeekMode
  signal?: AbortSignal
}): Promise<NormalizedTodo[]> {
  const key = params.key.trim()
  if (!key) throw new Error('DeepSeek Key 为空')
  const idea = params.idea.trim()
  if (!idea) throw new Error('输入内容为空')

  const { system, user } = buildTodoJsonPrompt(idea)

  const url =
    params.mode === 'direct'
      ? `${DIRECT_BASE_URL}/chat/completions`
      : `/api/deepseek/chat/completions`

  // OpenAI-compatible request body
  const body: Record<string, unknown> = {
    model: 'deepseek-chat',
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: user },
    ],
    temperature: 0.2,
    max_tokens: 700,
    stream: false,
  }

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify(body),
    signal: params.signal,
  })

  if (!res.ok) {
    // 注意：避免打印 key
    const text = await res.text().catch(() => '')
    throw new Error(`DeepSeek 请求失败：HTTP ${res.status}${text ? ` - ${text.slice(0, 120)}` : ''}`)
  }

  const data: unknown = await res.json().catch(() => null)
  if (!data) throw new Error('DeepSeek 返回内容为空')

  const content = extractContentFromDeepSeekResponse(data)
  if (!content) throw new Error('DeepSeek 返回未包含可用的 content')

  return normalizeTodosFromAiContent(content)
}

export type { NormalizedTodo }

