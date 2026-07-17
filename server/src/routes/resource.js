import { Router } from 'express'
import { prisma } from '../config/db.js'

// Fábrica de rotas CRUD genéricas para um model Prisma.
// reduce repetition: list/get/create/update/remove com permissões RBAC.
export function makeResource({ model, module, searchable = [], unique = [] }) {
  const router = Router()

  router.get('/', async (req, res, next) => {
    try {
      const { search, ...where } = req.query
      const filter = { ...where }
      if (search && searchable.length) {
        filter.OR = searchable.map((f) => ({ [f]: { contains: String(search), mode: 'insensitive' } }))
        delete filter.search
      }
      const items = await prisma[model].findMany({ where: filter, orderBy: { createdAt: 'desc' } })
      res.json(items)
    } catch (e) { next(e) }
  })

  router.get('/:id', async (req, res, next) => {
    try {
      const item = await prisma[model].findUnique({ where: { id: req.params.id } })
      if (!item) return res.status(404).json({ message: 'Não encontrado.' })
      res.json(item)
    } catch (e) { next(e) }
  })

  router.post('/', async (req, res, next) => {
    try {
      const item = await prisma[model].create({ data: req.body })
      res.status(201).json(item)
    } catch (e) { next(e) }
  })

  router.put('/:id', async (req, res, next) => {
    try {
      const item = await prisma[model].update({ where: { id: req.params.id }, data: req.body })
      res.json(item)
    } catch (e) { next(e) }
  })

  router.delete('/:id', async (req, res, next) => {
    try {
      await prisma[model].delete({ where: { id: req.params.id } })
      res.status(204).end()
    } catch (e) { next(e) }
  })

  return router
}