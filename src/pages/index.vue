<template>
  <div class="page">
    <header class="topbar">
      <div class="topbar-inner">
        <div class="brand">
          <div class="logo" aria-hidden="true">T</div>
          <div class="brand-text">TodoAI</div>
        </div>

        <nav class="nav" aria-label="主导航">
          <router-link class="nav-link active" to="/">首页</router-link>
          <router-link class="nav-link" to="/settings">设置 Key</router-link>
        </nav>
      </div>
    </header>

    <div class="wrap">
      <div class="container">
        <section class="section">
          <h2 class="section-title">AI 生成待办</h2>
          <p class="sub">输入一句目标想法，生成可编辑的待办条目。</p>

          <div class="field">
            <label for="idea">你的想法/目标</label>
            <textarea
              id="idea"
              v-model="idea"
              placeholder="例如：我想在两周内完成一个 Vue3 待办应用的原型..."
            />
          </div>

          <div class="row">
            <div class="pill">Key 状态：<span>{{ keyStatusText }}</span></div>
            <button
              class="btn primary"
              type="button"
              :disabled="isGenerating || !idea.trim() || !hasKey"
              @click="onGenerate"
            >
              <span v-if="isGenerating" class="spinner" aria-hidden="true"></span>
              {{ isGenerating ? '生成中...' : '生成待办' }}
            </button>

            <button
              v-if="isGenerating"
              class="btn secondary"
              type="button"
              @click="onCancelGenerate"
            >
              终止生成
            </button>
          </div>

          <div class="hint">
            若你尚未设置 DeepSeek Key，请先到设置页填写后再生成。
          </div>

          <div v-if="aiStatusStore.errorMessage" class="error">
            {{ aiStatusStore.errorMessage }}
          </div>
        </section>

        <div class="divider" />

        <section class="section">
          <h2 class="section-title">待办列表</h2>
          <p class="sub">支持完成/撤销、编辑与删除。</p>

          <div id="todo-list" class="list">
            <div v-for="(t, idx) in todos" :key="t.createdAt + '-' + idx" class="todo-item">
              <div class="todo-left">
                <input type="checkbox" :checked="t.done" @change="toggleDone(idx, $event)" />
              </div>
              <div class="todo-main">
                <div class="todo-title" :style="{ 'text-decoration': t.done ? 'line-through' : 'none' }">
                  {{ t.title }}
                </div>
                <div v-if="t.detail" class="todo-detail">{{ t.detail }}</div>
                <div class="todo-meta">创建时间：{{ formatTime(t.createdAt) }}</div>
              </div>
              <div class="todo-actions">
                <button class="action-link" type="button" @click="openEdit(idx)">编辑</button>
                <button class="action-link danger" type="button" @click="removeTodo(idx)">删除</button>
              </div>
            </div>

            <div v-if="!todos.length" class="empty">
              <svg class="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"
                stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M8 7h8" />
                <path d="M8 11h5" />
                <path d="M9 20h6" />
                <path
                  d="M7 4h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" />
              </svg>
              <div class="empty-text">目前还没有待办。先输入一句想法并点击“生成待办”。</div>
            </div>
          </div>
        </section>
      </div>
    </div>

    <!-- Edit modal -->
    <div class="modal-overlay" :class="{ show: isEditOpen }" @click="onModalOverlayClick">
      <div class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-edit-title">
        <div class="modal-head">
          <div class="modal-title" id="modal-edit-title">编辑待办</div>
          <button class="icon-btn" type="button" aria-label="关闭" @click="closeEdit">×</button>
        </div>

        <div class="modal-body">
          <label for="edit-title">标题</label>
          <input id="edit-title" v-model="editTitle" type="text" placeholder="请输入标题" />

          <div class="field" style="margin-top: 12px;">
            <label for="edit-detail">详情</label>
            <textarea id="edit-detail" v-model="editDetail" style="min-height: 88px;" placeholder="补充说明..." />
          </div>
        </div>

        <div class="modal-foot">
          <button class="btn" type="button" @click="closeEdit">取消</button>
          <button class="btn primary" type="button" :disabled="!editTitle.trim()" @click="saveEdit">
            保存
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'

import type { Todo } from '../types/todo'
import { generateTodosByDeepSeek } from '../api/deepseek'
import { useAiStatusStore } from '../stores/aiStatus'
import { useSettingsStore } from '../stores/settings'
import { useTodosStore } from '../stores/todos'

const router = useRouter()

const idea = ref<string>('')
const isGenerating = ref(false)
let abortController: AbortController | null = null

const settingsStore = useSettingsStore()
const todosStore = useTodosStore()
const aiStatusStore = useAiStatusStore()

const todos = computed(() => todosStore.todos)
const hasKey = computed(() => settingsStore.hasKey)
const keyStatusText = computed(() => settingsStore.keyStatusText)

function formatTime(ms: number) {
  const d = new Date(ms)
  return d.toLocaleString().replace(/:\d{2}$/, '')
}

onMounted(() => {
  settingsStore.load()
  todosStore.load()
})

// --- 编辑弹窗状态 ---
const isEditOpen = ref(false)
const editingIndex = ref<number>(-1)
const editTitle = ref('')
const editDetail = ref('')

function openEdit(idx: number) {
  const t = todos.value[idx]
  if (!t) return
  editingIndex.value = idx
  editTitle.value = t.title
  editDetail.value = t.detail || ''
  isEditOpen.value = true
}

function closeEdit() {
  isEditOpen.value = false
  editingIndex.value = -1
  editTitle.value = ''
  editDetail.value = ''
}

function onModalOverlayClick(e: MouseEvent) {
  const target = e.target as HTMLElement
  if (target.classList.contains('modal-overlay')) closeEdit()
}

function saveEdit() {
  const idx = editingIndex.value
  if (idx < 0) return
  const title = editTitle.value.trim()
  if (!title) return

  todosStore.updateTodo(idx, {
    title,
    detail: editDetail.value.trim() ? editDetail.value.trim() : undefined,
  })
  closeEdit()
}

function toggleDone(idx: number, e: Event) {
  const target = e.target as HTMLInputElement
  todosStore.toggleDone(idx, target.checked)
}

function removeTodo(idx: number) {
  todosStore.removeTodo(idx)
}

async function onGenerate() {
  if (!idea.value.trim()) return
  if (!hasKey.value) {
    await router.push('/settings')
    return
  }

  isGenerating.value = true
  aiStatusStore.setGenerating(true)
  aiStatusStore.setError('')
  const requestId = `req_${Date.now()}_${Math.random().toString(16).slice(2)}`
  aiStatusStore.setRequestId(requestId)
  try {
    const base = idea.value.trim()
    abortController = new AbortController()
    const result = await generateTodosByDeepSeek({
      key: settingsStore.deepseekKey,
      idea: base,
      mode: settingsStore.mode,
      signal: abortController.signal,
    })
    if (result.length === 0) throw new Error('DeepSeek 返回空待办结果，请换个更明确的目标描述。')
    todosStore.setTodos(result)
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      aiStatusStore.setError('已取消生成')
      return
    }
    // 为了让你立刻看到页面效果：直连/解析失败则回退到本地 Demo。
    const msg = err instanceof Error ? err.message : 'DeepSeek 生成失败'
    aiStatusStore.setError(`DeepSeek 生成失败：${msg}（已回退本地 Demo）`)

    const base = idea.value.trim()
    const now = Date.now()
    const demo: Todo[] = Array.from({ length: 3 }).map((_, i) => ({
      title: `待办 ${i + 1}：${base.slice(0, 18)}${base.length > 18 ? '…' : ''}`,
      detail:
        i === 0 ? `把 ${base.slice(0, 26)}${base.length > 26 ? '…' : ''} 拆成可执行步骤。` : undefined,
      done: false,
      createdAt: now - i * 3600 * 1000,
    }))
    todosStore.setTodos(demo)
  } finally {
    isGenerating.value = false
    aiStatusStore.setGenerating(false)
    abortController = null
  }
}

function onCancelGenerate() {
  if (!isGenerating.value) return
  abortController?.abort()
}
</script>

<style>
  :root {
    --ds-primary: #1a1b2e;
    --ds-primary-600: #0f1027;
    --ds-bg: #f9f8f6;
    --ds-card: rgba(255, 255, 255, 0.65);
    --ds-text: #1a1b2e;
    --ds-muted: rgba(26, 27, 46, 0.62);
    --ds-border: #e5e5e5;
    --ds-success: #16a34a;
    --ds-danger: #d92d20;
    --ds-radius-sm: 12px;
    --ds-radius-md: 16px;
    --ds-radius-lg: 20px;
    --ds-shadow: 0 10px 30px rgba(26, 27, 46, 0.07);
    --ds-focus: 0 0 0 3px rgba(26, 27, 46, 0.14);
    --ds-transition: 0.3s ease-in-out;
    --ds-font: Inter, PingFang SC, "PingFang SC", "Microsoft YaHei", "Apple SD Gothic Neo",
      system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif;
  }

  * {
    box-sizing: border-box;
  }

  .page {
    font-family: var(--ds-font);
    background: var(--ds-bg);
    color: var(--ds-text);
    min-height: 100vh;
  }

  a,
  button,
  textarea,
  input,
  .todo-item,
  .modal,
  .icon-btn,
  .nav a,
  .action-link {
    transition: all var(--ds-transition);
  }

  .topbar {
    position: sticky;
    top: 0;
    z-index: 10;
    background: rgba(249, 248, 246, 0.86);
    backdrop-filter: blur(10px);
    border-bottom: 1px solid var(--ds-border);
  }

  .topbar-inner {
    max-width: 980px;
    margin: 0 auto;
    padding: 14px 16px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }

  .brand {
    display: flex;
    align-items: center;
    gap: 10px;
    font-weight: 700;
    letter-spacing: 0.2px;
  }

  .logo {
    width: 34px;
    height: 34px;
    border-radius: 12px;
    background: linear-gradient(135deg, rgba(26, 27, 46, 0.14), rgba(26, 27, 46, 0.02));
    border: 1px solid rgba(26, 27, 46, 0.18);
    display: grid;
    place-items: center;
    color: var(--ds-primary);
    font-size: 16px;
  }

  .brand-text {
    font-weight: 700;
  }

  .nav {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
  }

  .nav-link {
    font-size: 14px;
    color: var(--ds-muted);
    text-decoration: none;
    padding: 8px 10px;
    border-radius: 999px;
    border: 1px solid rgba(229, 229, 229, 0.8);
    background: rgba(255, 255, 255, 0.35);
    font-weight: 600;
  }

  .nav-link.active {
    color: #fff;
    background: var(--ds-primary);
    border: 1px solid rgba(26, 27, 46, 0.24);
  }

  .wrap {
    max-width: 1000px;
    margin: 0 auto;
    padding: 26px 20px 50px;
  }

  .container {
    background: var(--ds-card);
    border: 1px solid var(--ds-border);
    border-radius: var(--ds-radius-md);
    box-shadow: var(--ds-shadow);
    padding: 18px;
  }

  .section {
    padding: 6px 6px 14px;
  }

  .section-title {
    margin: 0;
    font-size: 20px;
    font-weight: 900;
    letter-spacing: 0.2px;
  }

  .divider {
    height: 1px;
    background: var(--ds-border);
    margin: 16px 0;
    opacity: 0.9;
  }

  .sub {
    margin: 6px 0 0;
    color: var(--ds-muted);
    font-size: 13px;
    line-height: 1.5;
  }

  .field {
    margin-top: 12px;
  }

  label {
    display: block;
    font-size: 13px;
    color: var(--ds-muted);
    margin-bottom: 8px;
    font-weight: 700;
  }

  textarea {
    width: 100%;
    min-height: 120px;
    resize: vertical;
    padding: 12px 12px;
    border-radius: var(--ds-radius-sm);
    border: 1px solid #e5e5e5;
    background: transparent;
    outline: none;
    font-size: 14px;
    line-height: 1.5;
    box-shadow: inset 0 1px 0 rgba(0, 0, 0, 0.02);
  }

  textarea:focus,
  input:focus {
    box-shadow: var(--ds-focus);
    border-color: rgba(26, 27, 46, 0.35);
  }

  .row {
    display: flex;
    gap: 10px;
    flex-wrap: wrap;
    align-items: center;
    margin-top: 12px;
  }

  .pill {
    font-size: 12px;
    color: var(--ds-muted);
    background: transparent;
    border: 1px solid var(--ds-border);
    padding: 7px 10px;
    border-radius: 999px;
    font-weight: 800;
  }

  .btn {
    border: 1px solid rgba(26, 27, 46, 0.14);
    background: var(--ds-primary);
    color: #fff;
    border-radius: 12px;
    padding: 10px 12px;
    font-weight: 800;
    cursor: pointer;
    font-size: 14px;
  }

  .btn.primary {
    background: var(--ds-primary);
    border-color: rgba(255, 255, 255, 0.08);
  }

  .btn.secondary {
    background: transparent;
    color: var(--ds-primary);
    border-color: rgba(26, 27, 46, 0.14);
  }

  .btn:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  .btn.danger {
    border-color: rgba(239, 68, 68, 0.25);
    background: rgba(239, 68, 68, 0.08);
    color: var(--ds-danger);
  }

  .btn:hover:not(:disabled) {
    transform: scale(1.02);
    box-shadow: 0 18px 42px rgba(26, 27, 46, 0.16);
  }

  .list {
    margin-top: 10px;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .todo-item {
    border: 1px solid var(--ds-border);
    border-radius: var(--ds-radius-sm);
    padding: 10px 10px;
    display: flex;
    gap: 10px;
    align-items: flex-start;
    background: rgba(255, 255, 255, 0.35);
  }

  .todo-left {
    padding-top: 2px;
  }

  .todo-item input[type="checkbox"] {
    width: 18px;
    height: 18px;
    accent-color: var(--ds-primary-600);
  }

  .todo-main {
    flex: 1;
    min-width: 0;
  }

  .todo-title {
    font-weight: 700;
    font-size: 15px;
    word-break: break-word;
  }

  .todo-detail {
    margin-top: 6px;
    color: var(--ds-muted);
    font-size: 13px;
    line-height: 1.5;
    word-break: break-word;
  }

  .todo-meta {
    margin-top: 6px;
    color: rgba(26, 27, 46, 0.45);
    font-size: 12px;
  }

  .todo-actions {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .action-link {
    font-size: 13px;
    color: var(--ds-primary);
    background: transparent;
    border: none;
    padding: 0;
    cursor: pointer;
    text-align: right;
    font-weight: 700;
  }

  .action-link.danger {
    color: var(--ds-danger);
  }

  .empty {
    padding: 16px 12px;
    border: 1px dashed rgba(229, 229, 229, 1);
    border-radius: var(--ds-radius-sm);
    color: rgba(26, 27, 46, 0.48);
    font-size: 13px;
    line-height: 1.6;
    margin-top: 10px;
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .empty-icon {
    width: 24px;
    height: 24px;
    flex: 0 0 auto;
    color: rgba(26, 27, 46, 0.38);
  }

  .empty-text {
    font-weight: 600;
  }

  /* Modal */
  .modal-overlay {
    position: fixed;
    inset: 0;
    background: rgba(15, 23, 42, 0.45);
    display: none;
    align-items: center;
    justify-content: center;
    padding: 16px;
  }

  .modal-overlay.show {
    display: flex;
  }

  .modal {
    width: 100%;
    max-width: 520px;
    border-radius: var(--ds-radius-lg);
    background: rgba(255, 255, 255, 0.95);
    border: 1px solid var(--ds-border);
    box-shadow: 0 16px 60px rgba(2, 6, 23, 0.35);
    padding: 14px;
  }

  .modal-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }

  .modal-title {
    font-weight: 800;
    font-size: 16px;
  }

  .icon-btn {
    width: 36px;
    height: 36px;
    border-radius: 12px;
    border: 1px solid var(--ds-border);
    background: #fff;
    cursor: pointer;
    font-size: 16px;
  }

  .modal-body {
    margin-top: 12px;
  }

  .modal-body input[type="text"],
  .modal-body input[type="password"],
  .modal-body input {
    width: 100%;
    padding: 12px 12px;
    border-radius: var(--ds-radius-sm);
    border: 1px solid var(--ds-border);
    outline: none;
    font-size: 14px;
    background: transparent;
  }

  .modal-foot {
    display: flex;
    gap: 10px;
    justify-content: flex-end;
    margin-top: 14px;
    flex-wrap: wrap;
  }

  .hint {
    margin-top: 10px;
    font-size: 12px;
    color: var(--ds-muted);
    line-height: 1.5;
  }

  .error {
    margin-top: 10px;
    padding: 10px 12px;
    border: 1px solid rgba(217, 45, 32, 0.25);
    background: rgba(217, 45, 32, 0.06);
    border-radius: 12px;
    color: var(--ds-danger);
    font-size: 12px;
    font-weight: 800;
  }

  .spinner {
    width: 14px;
    height: 14px;
    border-radius: 999px;
    border: 2px solid rgba(255, 255, 255, 0.5);
    border-top-color: rgba(255, 255, 255, 1);
    display: inline-block;
    animation: spin 0.8s linear infinite;
    vertical-align: -2px;
    margin-right: 6px;
  }

  @keyframes spin {
    from {
      transform: rotate(0deg);
    }
    to {
      transform: rotate(360deg);
    }
  }
</style>

