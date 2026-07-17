import { Outlet } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ShieldCheck, BarChart3, Wallet, Users } from 'lucide-react'

const features = [
  { icon: Users, title: 'Clientes & CRM', desc: 'Cadastre, filtre e exporte seus clientes.' },
  { icon: BarChart3, title: 'Vendas & Orçamentos', desc: 'Pedidos automáticos com impostos e frete.' },
  { icon: Wallet, title: 'Financeiro integrado', desc: 'Fluxo de caixa, contas e relatórios.' },
  { icon: ShieldCheck, title: 'Permissões (RBAC)', desc: 'Controle fino por perfil e módulo.' },
]

export default function AuthLayout() {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Painel de marca */}
      <div className="relative hidden overflow-hidden bg-ink-950 lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-emerald-600/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -right-16 h-96 w-96 rounded-full bg-emerald-500/10 blur-3xl" />
        <div className="relative flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-emerald-600 text-xl font-extrabold text-white shadow-lg">K</span>
          <div>
            <p className="text-lg font-bold text-white">Kippo <span className="text-emerald-400">ERP</span></p>
            <p className="text-xs uppercase tracking-wider text-ink-400">Gestão integrada para PMEs</p>
          </div>
        </div>

        <div className="relative max-w-md">
          <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="text-3xl font-bold leading-tight text-white">
            Toda a gestão da sua empresa em <span className="text-emerald-400">um só lugar</span>.
          </motion.h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }} className="mt-3 text-ink-300">
            Clientes, produtos, vendas, orçamentos e finanças integrados — com a elegância de um SaaS comercial.
          </motion.p>
          <div className="mt-8 grid grid-cols-2 gap-4">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + i * 0.08 }}
                className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur"
              >
                <f.icon className="h-5 w-5 text-emerald-400" />
                <p className="mt-2 text-sm font-semibold text-white">{f.title}</p>
                <p className="text-xs text-ink-400">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>

        <p className="relative text-xs text-ink-500">© {new Date().getFullYear()} Kippo ERP. Todos os direitos reservados.</p>
      </div>

      {/* Formulário */}
      <div className="flex items-center justify-center bg-ink-50 p-6 dark:bg-ink-950 sm:p-10">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-600 text-lg font-extrabold text-white">K</span>
            <p className="text-lg font-bold text-ink-900 dark:text-ink-50">Kippo <span className="text-emerald-600">ERP</span></p>
          </div>
          <Outlet />
        </div>
      </div>
    </div>
  )
}