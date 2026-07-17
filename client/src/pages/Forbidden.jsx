import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ShieldX, ArrowLeft } from 'lucide-react'
import Button from '../components/ui/Button.jsx'

export default function Forbidden() {
  return (
    <div className="grid min-h-[60vh] place-items-center p-6">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="text-center">
        <span className="mx-auto grid h-20 w-20 place-items-center rounded-3xl bg-red-50 text-red-600 dark:bg-red-500/10">
          <ShieldX className="h-10 w-10" />
        </span>
        <p className="mt-6 text-5xl font-extrabold tracking-tight text-ink-900 dark:text-ink-50">403</p>
        <h1 className="mt-2 text-xl font-bold text-ink-800 dark:text-ink-100">Acesso negado</h1>
        <p className="mt-1 max-w-sm text-sm text-ink-400">
          Seu perfil não tem permissão para acessar este módulo. Contate um administrador caso precise de acesso.
        </p>
        <Link to="/app">
          <Button className="mt-6">
            <ArrowLeft className="h-4 w-4" /> Voltar ao Dashboard
          </Button>
        </Link>
      </motion.div>
    </div>
  )
}