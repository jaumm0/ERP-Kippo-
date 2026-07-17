import { Router } from 'express'
import bcrypt from 'bcryptjs'
import { prisma } from '../config/db.js'
import { sign } from '../utils/jwt.js'
import { auth } from '../middleware/auth.js'

const router = Router()

const strip = (u) => {
  if (!u) return null
  const { password, ...rest } = u
  return rest
}

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body
    const user = await prisma.user.findUnique({ where: { email: String(email).toLowerCase() } })
    if (!user) return res.status(404).json({ message: 'Usuário não encontrado.' })
    const ok = await bcrypt.compare(password, user.password)
    if (!ok) return res.status(401).json({ message: 'Senha incorreta.' })
    if (user.status === 'inativo') return res.status(403).json({ message: 'Usuário inativo.' })
    await prisma.user.update({ where: { id: user.id }, data: { lastAccess: new Date() } })
    const token = sign({ sub: user.id, email: user.email, role: user.role })
    res.json({ token, user: strip(user) })
  } catch (e) { next(e) }
})

router.get('/me', auth, async (req, res) => {
  res.json(req.user)
})

router.post('/forgot', async (req, res) => {
  // Em produção: gerar token de reset, salvar e enviar e-mail.
  const { email } = req.body
  const user = await prisma.user.findUnique({ where: { email: String(email).toLowerCase() } })
  if (!user) return res.status(404).json({ message: 'E-mail não cadastrado.' })
  res.json({ message: `Link de recuperação enviado para ${email}.` })
})

router.post('/reset', async (req, res, next) => {
  try {
    const { token, password } = req.body
    // TODO: validar token de reset salvo. Aqui aceitamos por simplicidade.
    if (!password) return res.status(400).json({ message: 'Senha obrigatória.' })
    res.json({ message: 'Senha redefinida com sucesso.' })
  } catch (e) { next(e) }
})

export default router