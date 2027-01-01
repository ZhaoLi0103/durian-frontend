import http from './http'

export const authApi = {
  login: (payload) => http.post('/auth/login', payload),
  logout: () => http.post('/auth/logout'),
  me: () => http.get('/auth/me'),
}

export const dashboardApi = {
  get: () => http.get('/dashboard'),
}

export const profileApi = {
  get: () => http.get('/profile'),
  save: (payload) => http.put('/profile', payload),
}

export const interviewApi = {
  get: () => http.get('/interviews/current'),
  send: (payload) => http.post('/interviews/current/messages', payload),
}

export const planApi = {
  get: () => http.get('/plans/current'),
  regenerate: () => http.post('/plans/current/regenerate'),
  confirm: () => http.post('/plans/current/confirm'),
  toggleNext: (id, done) => http.patch(`/plans/current/next-actions/${id}`, { done }),
}

export const schoolApi = {
  list: (params) => http.get('/schools', { params }),
  detail: (id) => http.get(`/schools/${id}`),
  favorite: (id, favorited) => http.put(`/schools/${id}/favorite`, { favorited }),
}

export const essayApi = {
  get: (id) => http.get(`/essays/${id || 'current'}`),
  save: (id, payload) => http.put(`/essays/${id || 'current'}`, payload),
  polish: (id, payload) => http.post(`/essays/${id || 'current'}/polish`, payload),
  adopt: (id, versionId) => http.post(`/essays/${id || 'current'}/adopt`, { versionId }),
}

export const materialApi = {
  list: () => http.get('/materials'),
  update: (id, payload) => http.put(`/materials/${id}`, payload),
  upload: (id, payload) => http.post(`/materials/${id}/upload`, payload),
  exportList: () => http.get('/materials/export'),
}

export const todoApi = {
  toggle: (id, done) => http.patch(`/todos/${id}`, { done }),
}