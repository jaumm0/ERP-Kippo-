import { db } from './db.js'
import { USE_API, default as api } from '../lib/api.js'

const delay = (ms = 300) => new Promise((r) => setTimeout(r, ms))

// Em modo real, o JWT viria do back-end. No mock, geramos um token fake assinando com base64.
const fakeToken = (user) => {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))
  const body = btoa(JSON.stringify({ sub: user.id, email: user.email, role: user.role, iat: Date.now() }))
  const sig = btoa('kippo-mock-signature')
  return `${header}.${body}.${sig}`
}

const stripPassword = (u) => {
  if (!u) return null
  const { password, ...rest } = u
  return rest
}

export const authService = {
  async login({ email, password }) {
    if (USE_API) {
      const { data } = await api.post('/auth/login', { email, password })
      return data // { token, user }
    }
    await delay()
    const user = db.get('users').find((u) => u.email.toLowerCase() === String(email).toLowerCase())
    if (!user) throw { response: { data: { message: 'Usuário não encontrado.' } } }
    if (user.password !== password) throw { response: { data: { message: 'Senha incorreta.' } } }
    if (user.status === 'inativo') throw { response: { data: { message: 'Usuário inativo. Contate o administrador.' } } }
    const token = fakeToken(user)
    const safe = stripPassword(user)
    // atualiza último acesso
    const users = db.get('users')
    const idx = users.findIndex((u) => u.id === user.id)
    users[idx] = { ...users[idx], lastAccess: new Date().toISOString() }
    db.set('users', users)
    return { token, user: safe }
  },

  async me(token) {
    if (USE_API) {
      const { data } = await api.get('/auth/me')
      return data
    }
    await delay(80)
    const body = JSON.parse(atob(token.split('.')[1]))
    const user = db.get('users').find((u) => u.id === body.sub)
    return stripPassword(user)
  },

  async forgotPassword({ email }) {
    if (USE_API) {
      const { data } = await api.post('/auth/forgot', { email })
      return data
    }
    await delay()
    const user = db.get('users').find((u) => u.email.toLowerCase() === String(email).toLowerCase())
    if (!user) throw { response: { data: { message: 'E-mail não cadastrado.' } } }
    return { message: `Link de recuperação enviado para ${email}.` }
  },

  async resetPassword({ token, password }) {
    if (USE_API) {
      const { data } = await api.post('/auth/reset', { token, password })
      return data
    }
    await delay()
    // mock: aceita qualquer token
    return { message: 'Senha redefinida com sucesso.' }
  },
}