import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Mail, ArrowLeft, MailCheck } from 'lucide-react'
import Input from '../components/ui/Input.jsx'
import Button from '../components/ui/Button.jsx'
import { useToast } from '../context/ToastContext.jsx'
import { authService } from '../services/auth.js'
import { isValidEmail } from '../utils/format.js'

export default function ForgotPassword() {
  const toast = useToast()
  const navigate = useNavigate()
  const [sent, setSent] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const { register, handleSubmit, formState: { errors }, getValues } = useForm()

  const onSubmit = async (data) => {
    setSubmitting(true)
    try {
      await authService.forgotPassword({ email: data.email })
      setSent(true)
      toast.success('Link de recuperação enviado!')
    } catch (e) {
      toast.error(e.response?.data?.message || 'Não foi possível enviar o link.')
    } finally {
      setSubmitting(false)
    }
  }

  if (sent) {
    return (
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="text-center">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10">
          <MailCheck className="h-8 w-8" />
        </span>
        <h2 className="mt-5 text-2xl font-bold text-ink-900 dark:text-ink-50">Verifique seu e-mail</h2>
        <p className="mt-2 text-sm text-ink-400">
          Enviamos um link de recuperação para <b className="text-ink-700 dark:text-ink-200">{getValues('email')}</b>.
          Siga as instruções para redefinir sua senha.
        </p>
        <Button onClick={() => navigate('/login')} className="mt-6 w-full" size="lg">
          <ArrowLeft className="h-4 w-4" /> Voltar para o login
        </Button>
      </motion.div>
    )
  }

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
      <Link to="/login" className="inline-flex items-center gap-1.5 text-sm text-ink-400 hover:text-emerald-600">
        <ArrowLeft className="h-4 w-4" /> Voltar
      </Link>
      <h2 className="mt-4 text-2xl font-bold tracking-tight text-ink-900 dark:text-ink-50">Recuperar senha</h2>
      <p className="mt-1 text-sm text-ink-400">Informe seu e-mail e enviaremos um link para redefinir sua senha.</p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-4">
        <Input
          label="E-mail cadastrado"
          type="email"
          icon={Mail}
          placeholder="voce@empresa.com"
          error={errors.email?.message}
          {...register('email', { required: 'Informe seu e-mail', validate: (v) => isValidEmail(v) || 'E-mail inválido' })}
        />
        <Button type="submit" loading={submitting} className="w-full" size="lg">
          Enviar link de recuperação
        </Button>
      </form>
    </motion.div>
  )
}