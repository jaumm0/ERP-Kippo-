import { verify } from '../utils/jwt.js'
import { prisma } from '../config/db.js'

// Middleware que valida o JWT e injeta req.user.
export async function auth(req, res, next) {
  const header = req.headers.authorization
  if (!header?.startsWith('Bearer ')) return res.status(401).json({ message: 'Token não fornecido.' })
  try {
    const decoded = verify(header.slice(7))
    const user = await prisma.user.findUnique({ where: { id: decoded.sub } })
    if (!user || user.status === 'inativo') return res.status(401).json({ message: 'Usuário inválido ou inativo.' })
    const { password, ...safe } = user
    req.user = safe
    next()
  } catch {
    return res.status(401).json({ message: 'Token inválido ou expirado.' })
  }
}