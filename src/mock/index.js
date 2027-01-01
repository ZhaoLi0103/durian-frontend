import axios from 'axios'
import { dispatch } from './handlers'

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

export function installMock(target) {
  const instance = target || axios
  instance.interceptors.request.use((config) => {
    config.adapter = async (cfg) => {
      await delay(240)
      const { status, body } = dispatch(cfg)
      return {
        data: body,
        status,
        statusText: status === 200 ? 'OK' : 'ERROR',
        headers: { 'content-type': 'application/json' },
        config: cfg,
        request: {},
      }
    }
    return config
  })
}