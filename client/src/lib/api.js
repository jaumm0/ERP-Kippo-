import axios from 'axios'

// Quando VITE_USE_API=true, as chamadas vão para o back-end Express (proxy /api).
export const USE_API = import.meta.env.VITE_USE_API === 'true'

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
})

// Interceptor: anexa JWT do AuthContext (salvo em localStorage separado).
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('kippo_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('kippo_token')
      localStorage.removeItem('kippo_user')
      if (location.pathname.startsWith('/app')) location.href = '/login'
    }
    return Promise.reject(error)
  },
)

export default api