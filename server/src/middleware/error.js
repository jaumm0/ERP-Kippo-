// Handler de erros centralizado.
export function errorHandler(err, _req, res, _next) {
  console.error('[erro]', err.message)
  if (err.code === 'P2002') return res.status(409).json({ message: 'Registro duplicado (campo único).' })
  res.status(err.status || 500).json({ message: err.message || 'Erro interno do servidor.' })
}

export const notFound = (_req, res) => res.status(404).json({ message: 'Rota não encontrada.' })