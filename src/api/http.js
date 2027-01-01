import axios from 'axios'
import { ElMessage } from 'element-plus'
import router from '@/router'
import { installMock } from '@/mock'

const http = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 15000,
})

if (import.meta.env.VITE_USE_MOCK !== 'false') {
  installMock(http)
}

http.interceptors.request.use((config) => {
  const token = localStorage.getItem('durian_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

http.interceptors.response.use(
  (response) => {
    const payload = response.data
    if (payload && typeof payload.code === 'number' && payload.code !== 0) {
      ElMessage.error(payload.message || '请求失败')
      return Promise.reject(payload)
    }
    return payload?.data ?? payload
  },
  (error) => {
    const status = error.response?.status
    if (status === 401) {
      localStorage.removeItem('durian_token')
      if (router.currentRoute.value.path !== '/login') {
        router.push('/login')
      }
    }
    ElMessage.error(error.response?.data?.message || error.message || '网络异常')
    return Promise.reject(error)
  },
)

export default http