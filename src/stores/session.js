import { defineStore } from 'pinia'
import { authApi } from '@/api'

export const useSessionStore = defineStore('session', {
  state: () => ({
    user: null,
  }),
  actions: {
    async login(payload) {
      const data = await authApi.login(payload)
      localStorage.setItem('durian_token', data.token)
      this.user = data.user
      return data
    },
    async logout() {
      try {
        await authApi.logout()
      } finally {
        localStorage.removeItem('durian_token')
        this.user = null
      }
    },
    async fetchMe() {
      this.user = await authApi.me()
      return this.user
    },
  },
})
