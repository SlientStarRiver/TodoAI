<template>
  <div class="page">
    <header class="topbar">
      <div class="topbar-inner">
        <div class="brand">
          <div class="logo" aria-hidden="true">T</div>
          <div class="brand-text">TodoAI</div>
        </div>

        <nav class="nav" aria-label="主导航">
          <router-link class="nav-link" to="/">首页</router-link>
          <router-link class="nav-link active" to="/settings">设置 Key</router-link>
        </nav>
      </div>
    </header>

    <div class="wrap">
      <div class="container">
        <section class="section">
          <h2 class="section-title">DeepSeek Key 设置</h2>
          <p class="sub">Key 仅保存在浏览器本地（localStorage）。</p>

          <div class="field">
            <label for="deepseek-key">DeepSeek Key</label>
            <input
              id="deepseek-key"
              v-model="key"
              type="password"
              placeholder="请输入 DeepSeek Key"
              autocomplete="off"
            />
          </div>

          <div class="field" style="margin-top: 12px;">
            <label for="mode">CORS 模式（预留）</label>
            <select id="mode" v-model="mode">
              <option value="direct">direct（前端直连）</option>
              <option value="proxy">proxy（同源代理后备）</option>
            </select>
          </div>

          <div class="row">
            <button class="btn primary" type="button" :disabled="!key.trim()" @click="save">
              保存
            </button>
            <button class="btn" type="button" @click="clear">
              清空
            </button>
          </div>

          <div class="hint">
            说明：当前版本只做本地 UI 与持久化骨架；后续接入真实 DeepSeek 请求时会使用该 Key 与模式。
          </div>
        </section>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'

import { useSettingsStore, type DeepSeekMode } from '../stores/settings'

const router = useRouter()
const settingsStore = useSettingsStore()

const key = ref<string>('')
const mode = ref<DeepSeekMode>('direct')

function load() {
  settingsStore.load()
  key.value = settingsStore.deepseekKey
  mode.value = settingsStore.mode
}

function save() {
  const nextKey = key.value.trim()
  if (!nextKey) return
  settingsStore.setKey(nextKey)
  settingsStore.setMode(mode.value)
  router.push('/')
}

function clear() {
  key.value = ''
  settingsStore.clearKey()
}

onMounted(load)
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
  select {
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

  input[type='password'],
  input[type='text'],
  select {
    width: 100%;
    padding: 12px 12px;
    border-radius: var(--ds-radius-sm);
    border: 1px solid #e5e5e5;
    background: transparent;
    outline: none;
    font-size: 14px;
    line-height: 1.5;
    box-shadow: inset 0 1px 0 rgba(0, 0, 0, 0.02);
  }

  input[type='password']:focus,
  input[type='text']:focus,
  select:focus {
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

  .btn:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  .btn:hover:not(:disabled) {
    transform: scale(1.02);
    box-shadow: 0 18px 42px rgba(26, 27, 46, 0.16);
  }

  .hint {
    margin-top: 10px;
    font-size: 12px;
    color: var(--ds-muted);
    line-height: 1.5;
    font-weight: 700;
  }
</style>

