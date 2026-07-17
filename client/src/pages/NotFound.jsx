import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Compass, ArrowLeft } from 'lucide-react'
import Button from '../components/ui/Button.jsx'

export default function NotFound() {
  return (
    <div className="grid min-h-screen place-items-center bg-ink-50 p-6 dark:bg-ink-950">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="text-center">
        <span className="mx-auto grid h-20 w-20 place-items-center rounded-3xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10">
          <Compass className="h-10 w-10" />
        </span>
        <p className="mt-6 text-7xl font-extrabold tracking-tight text-ink-900 dark:text-ink-50">404</p>
        <h1 className="mt-2 text-xl font-bold text-ink-800 dark:text-ink-100">Página não encontrada</h1>
        <p className="mt-1 text-sm text-ink-400">A página que você procura não existe ou foi movida.</p>
        <Link to="/app">
          <Button className="mt-6">
            <ArrowLeft className="h-4 w-4" /> Voltar ao início
          </Button>
        </Link>
      </motion.div>
    </div>
  )
}