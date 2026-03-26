import type { DeepSeekTodoItem } from '../types/deepseek'

// 目标：尽量让模型只输出“可解析的 JSON 数组”，避免夹杂解释文字或 Markdown 代码块。
export function buildTodoJsonPrompt(idea: string): { system: string; user: string } {
  const system =
    '你是一个待办拆解助手。你必须只返回 JSON 数组，不要返回任何额外解释或 Markdown 代码块。' +
    '每个元素必须是一个对象，包含：title(必填字符串), detail(可选字符串), done(可选布尔), createdAt(可选数字毫秒时间戳)。' +
    '如果 createdAt/done 缺失，由调用方在前端补齐。';

  const user =
    `用户目标：${idea}\n\n请把该目标拆成 3-6 个可执行待办条目（最多只输出 6 个元素）。` +
    '要求：\n' +
    '- title 要简短但可执行（动词+对象）\n' +
    '- detail 尽量给出下一步怎么做（1-2 句）\n' +
    '- done 默认为 false（如模型未给出则由前端补齐）\n' +
    '- 返回格式：只输出 JSON 数组，例如：' +
    '[{"title":"...","detail":"...","done":false,"createdAt":1710000000000}]';

  return { system, user }
}

export type ExpectedDeepSeekJsonShape = DeepSeekTodoItem[]

