import express from 'express'
import cors from 'cors'
import morgan from 'morgan'
import { env } from './config/env.js'
import { errorHandler, notFound } from './middleware/error.js'
import authRouter from './routes/auth.js'
import {
  clientsRouter, productsRouter, usersRouter, salesRouter, budgetsRouter,
  financeRouter, notificationsRouter, settingsRouter, reportsRouter,
} from './routes/modules.js'

const app = express()

app.use(cors({ origin: env.clientOrigin, credentials: true }))
app.use(express.json({ limit: '5mb' }))
app.use(morgan('dev'))

app.get('/api/health', (_req, res) => res.json({ status: 'ok', service: 'kippo-erp', time: new Date().toISOString() }))

app.use('/api/auth', authRouter)
app.use('/api/clients', clientsRouter)
app.use('/api/products', productsRouter)
app.use('/api/users', usersRouter)
app.use('/api/sales', salesRouter)
app.use('/api/budgets', budgetsRouter)
app.use('/api/finance', financeRouter)
app.use('/api/notifications', notificationsRouter)
app.use('/api/settings', settingsRouter)
app.use('/api/reports', reportsRouter)

app.use(notFound)
app.use(errorHandler)

app.listen(env.port, () => {
  console.log(`🟢 Kippo ERP API rodando em http://localhost:${env.port}`)
})