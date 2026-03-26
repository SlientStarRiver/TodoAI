import { defineStore } from 'pinia'

import { readJson, writeJson } from '../utils/storage'

export type DeepSeekMode = 'direct' | 'proxy'

const STORAGE_DEEPSEEK_KEY = 'todoai.deepseekKey.v1'
const STORAGE_MODE_KEY = 'todoai.settings.mode.v1'

function parseString(raw: unknown): string {
  return typeof raw === 'string' ? raw : ''
}

function parseMode(raw: unknown): DeepSeekMode {
  return raw === 'proxy' ? 'proxy' : 'direct'
}

export const useSettingsStore = defineStore('settings', {
  state: () => ({
    deepseekKey: '',
    mode: 'direct' as DeepSeekMode,
  }),

  getters: {
    hasKey(state) {
      return state.deepseekKey.trim().length > 0
    },
    keyStatusText(state) {
      return state.deepseekKey.trim().length > 0 ? '已设置' : '未设置'
    },
  },

  actions: {
    load() {
      this.deepseekKey = readJson<string>(STORAGE_DEEPSEEK_KEY, '', parseString)
      this.mode = readJson<DeepSeekMode>(STORAGE_MODE_KEY, 'direct', parseMode)
    },

    setKey(nextKey: string) {
      const v = nextKey.trim()
      this.deepseekKey = v
      writeJson(STORAGE_DEEPSEEK_KEY, v)
    },

    clearKey() {
      this.deepseekKey = ''
      try {
        localStorage.removeItem(STORAGE_DEEPSEEK_KEY)
      } catch {
        // ignore
      }
    },

    setMode(nextMode: DeepSeekMode) {
      this.mode = nextMode
      writeJson(STORAGE_MODE_KEY, nextMode)
    },
  },
})

