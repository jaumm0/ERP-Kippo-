import { motion } from 'framer-motion'
import { Wrench } from 'lucide-react'

export default function Maintenance() {
  return (
    <div className="grid min-h-screen place-items-center bg-ink-50 p-6 dark:bg-ink-950">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="text-center">
        <motion.span
          animate={{ rotate: [0, -8, 8, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="mx-auto grid h-20 w-20 place-items-center rounded-3xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10"
        >
          <Wrench className="h-10 w-10" />
        </motion.span>
        <h1 className="mt-6 text-2xl font-bold text-ink-900 dark:text-ink-50">Em manutenção</h1>
        <p className="mt-2 max-w-sm text-sm text-ink-400">
          Estamos melhorando o Kippo ERP para você. Voltaremos em instantes. Obrigado pela paciência!
        </p>
      </motion.div>
    </div>
  )
}