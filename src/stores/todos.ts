import { defineStore } from 'pinia'

import { readJson, writeJson } from '../utils/storage'
import type { Todo } from '../types/todo'

const STORAGE_TODOS_KEY = 'todoai.todos.v1'

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null
}

function parseTodoItem(raw: unknown): Todo | null {
  if (!isRecord(raw)) return null
  const title = typeof raw.title === 'string' ? raw.title : ''
  if (!title.trim()) return null

  const detail = typeof raw.detail === 'string' ? raw.detail : undefined
  const done = typeof raw.done === 'boolean' ? raw.done : false
  const createdAt = typeof raw.createdAt === 'number' ? raw.createdAt : Date.now()

  return {
    title,
    detail,
    done,
    createdAt,
  }
}

function parseTodos(raw: unknown): Todo[] {
  if (!Array.isArray(raw)) return []
  const next: Todo[] = []
  for (const item of raw) {
    const t = parseTodoItem(item)
    if (t) next.push(t)
  }
  return next
}

export const useTodosStore = defineStore('todos', {
  state: () => ({
    todos: [] as Todo[],
  }),

  getters: {
    todoCount(state) {
      return state.todos.length
    },
  },

  actions: {
    load() {
      this.todos = readJson<Todo[]>(STORAGE_TODOS_KEY, [], parseTodos)
    },

    setTodos(next: Todo[]) {
      this.todos = next
      writeJson(STORAGE_TODOS_KEY, next)
    },

    toggleDone(idx: number, done: boolean) {
      const t = this.todos[idx]
      if (!t) return
      const next = [...this.todos]
      next[idx] = { ...t, done }
      this.setTodos(next)
    },

    updateTodo(idx: number, patch: Partial<Pick<Todo, 'title' | 'detail'>>) {
      const t = this.todos[idx]
      if (!t) return
      const title = patch.title?.trim()
      if (!title) return

      const next = [...this.todos]
      next[idx] = {
        ...t,
        title,
        detail: patch.detail?.trim() ? patch.detail.trim() : undefined,
      }
      this.setTodos(next)
    },

    removeTodo(idx: number) {
      const next = this.todos.filter((_, i) => i !== idx)
      this.setTodos(next)
    },
  },
})

