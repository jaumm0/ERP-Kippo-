import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Mail, Lock, Eye, EyeOff, LogIn } from 'lucide-react'
import Input from '../components/ui/Input.jsx'
import Button from '../components/ui/Button.jsx'
import Switch from '../components/ui/Switch.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import { isValidEmail } from '../utils/format.js'

const REMEMBER_KEY = 'kippo_remember_email'

export default function Login() {
  const { login } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const [showPass, setShowPass] = useState(false)
  const [remember, setRemember] = useState(() => !!localStorage.getItem(REMEMBER_KEY))
  const [submitting, setSubmitting] = useState(false)

  const { register, handleSubmit, formState: { errors }, setValue } = useForm({
    defaultValues: {
      email: localStorage.getItem(REMEMBER_KEY) || '',
      password: '',
    },
  })

  const onSubmit = async (data) => {
    setSubmitting(true)
    try {
      const user = await login({ ...data, remember })
      toast.success(`Bem-vindo(a), ${user.name.split(' ')[0]}!`)
      const from = location.state?.from?.pathname || '/app'
      navigate(from, { replace: true })
    } catch (e) {
      toast.error(e.response?.data?.message || 'Falha ao entrar. Verifique suas credenciais.')
    } finally {
      setSubmitting(false)
    }
  }

  const fillDemo = (role) => {
    const map = {
      admin: 'admin@kippo.com',
      gerente: 'gerente@kippo.com',
      vendedor: 'vendedor@kippo.com',
      financeiro: 'financeiro@kippo.com',
      estoque: 'estoque@kippo.com',
    }
    setValue('email', map[role])
    setValue('password', 'kippo123')
  }

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
      <h2 className="text-2xl font-bold tracking-tight text-ink-900 dark:text-ink-50">Acesse sua conta</h2>
      <p className="mt-1 text-sm text-ink-400">Entre com suas credenciais para continuar.</p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-4">
        <Input
          label="E-mail"
          type="email"
          icon={Mail}
          placeholder="voce@empresa.com"
          error={errors.email?.message}
          {...register('email', {
            required: 'Informe seu e-mail',
            validate: (v) => isValidEmail(v) || 'E-mail inválido',
          })}
        />
        <div>
          <Input
            label="Senha"
            type={showPass ? 'text' : 'password'}
            icon={Lock}
            placeholder="••••••••"
            error={errors.password?.message}
            {...register('password', { required: 'Informe sua senha', minLength: { value: 4, message: 'Senha muito curta' } })}
          />
          <button
            type="button"
            onClick={() => setShowPass((s) => !s)}
            className="mt-1.5 inline-flex items-center gap-1 text-xs text-ink-400 hover:text-emerald-600"
          >
            {showPass ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            {showPass ? 'Ocultar senha' : 'Mostrar senha'}
          </button>
        </div>

        <div className="flex items-center justify-between">
          <Switch checked={remember} onChange={setRemember} label="Lembrar usuário" />
          <Link to="/recuperar-senha" className="text-sm font-medium text-emerald-600 hover:underline">
            Esqueci minha senha
          </Link>
        </div>

        <Button type="submit" loading={submitting} className="w-full" size="lg">
          {!submitting && <LogIn className="h-4 w-4" />}
          Entrar
        </Button>
      </form>

      <div className="mt-6 rounded-2xl border border-dashed border-ink-200 p-4 dark:border-ink-800">
        <p className="text-xs font-semibold uppercase tracking-wider text-ink-400">Contas de demonstração</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {['admin', 'gerente', 'vendedor', 'financeiro', 'estoque'].map((r) => (
            <button
              key={r}
              onClick={() => fillDemo(r)}
              className="rounded-lg bg-ink-100 px-2.5 py-1 text-xs font-medium capitalize text-ink-600 transition hover:bg-emerald-100 hover:text-emerald-700 dark:bg-ink-800 dark:text-ink-300 dark:hover:bg-emerald-500/10"
            >
              {r}
            </button>
          ))}
        </div>
        <p className="mt-2 text-[11px] text-ink-400">Senha de todas as contas: <code className="rounded bg-ink-100 px-1 dark:bg-ink-800">kippo123</code></p>
      </div>
    </motion.div>
  )
}