export type DeepSeekTodoItem = {
  title: string
  detail?: string
  done?: boolean
  createdAt?: number
}

export type DeepSeekTodosResponse = DeepSeekTodoItem[]

export type NormalizedTodo = {
  title: string
  detail?: string
  done: boolean
  createdAt: number
}

