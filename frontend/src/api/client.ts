import axios from 'axios'

export const api = axios.create({
  baseURL: '/api',
  timeout: 15000,
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('aipdooh_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (r) => r.data,
  (err) => {
    if (err?.response?.status === 401) {
      localStorage.removeItem('aipdooh_token')
      localStorage.removeItem('aipdooh_user')
      if (location.pathname !== '/login') location.href = '/login'
    }
    return Promise.reject(err)
  },
)

export function unwrap<T = any>(p: Promise<any>): Promise<T> {
  return p.then((r) => r?.data ?? r)
}
