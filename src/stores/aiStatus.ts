import { defineStore } from 'pinia'

export const useAiStatusStore = defineStore('aiStatus', {
  state: () => ({
    isGenerating: false,
    errorMessage: '' as string,
    requestId: '' as string,
  }),
  actions: {
    setGenerating(on: boolean) {
      this.isGenerating = on
    },
    setError(message: string) {
      this.errorMessage = message
    },
    setRequestId(id: string) {
      this.requestId = id
    },
  },
})

