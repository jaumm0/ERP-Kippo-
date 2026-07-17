import { useEffect, useRef, useState } from 'react'
import { Settings as SettingsIcon, Building2, Palette, Globe, Database, Upload, Download, RotateCcw, Save } from 'lucide-react'
import PageHeader from '../components/ui/PageHeader.jsx'
import { Card, CardHeader, Button, Input, Select, Switch, Avatar } from '../components/ui/index.js'
import { settingsService } from '../services/settings.js'
import { useToast } from '../context/ToastContext.jsx'
import { useTheme } from '../context/ThemeContext.jsx'

const ufOptions = ['AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG','PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO']

export default function Settings() {
  const toast = useToast()
  const { theme, setTheme } = useTheme()
  const [settings, setSettings] = useState(null)
  const [saving, setSaving] = useState(false)
  const fileRef = useRef()
  const restoreRef = useRef()

  const load = async () => setSettings(await settingsService.get())
  useEffect(() => { load() }, [])

  if (!settings) return <div className="h-40 animate-pulse rounded-2xl bg-ink-100 dark:bg-ink-800" />

  const update = (patch) => setSettings({ ...settings, ...patch })
  const updateCompany = (patch) => update({ company: { ...settings.company, ...patch } })
  const updatePrefs = (patch) => update({ preferences: { ...settings.preferences, ...patch } })

  const onLogo = (e) => {
    const f = e.target.files?.[0]; if (!f) return
    const r = new FileReader(); r.onload = () => updateCompany({ logo: r.result }); r.readAsDataURL(f)
  }

  const save = async () => {
    setSaving(true)
    try {
      await settingsService.update(settings)
      if (settings.preferences.theme !== theme) setTheme(settings.preferences.theme)
      toast.success('Configurações salvas com sucesso.')
    } catch { toast.error('Erro ao salvar.') }
    finally { setSaving(false) }
  }

  const backup = async () => { await settingsService.backup(); toast.success('Backup gerado.') }
  const onRestore = (e) => {
    const f = e.target.files?.[0]; if (!f) return
    const r = new FileReader(); r.onload = () => {
      try { settingsService.restore(r.result); toast.success('Backup restaurado. Recarregando…'); setTimeout(() => location.reload(), 1000) }
      catch { toast.error('Arquivo de backup inválido.') }
    }; r.readAsText(f)
  }
  const resetDemo = () => { settingsService.resetDemo(); toast.success('Dados de demonstração restaurados.'); setTimeout(() => location.reload(), 800) }

  return (
    <div className="space-y-5">
      <PageHeader title="Configurações" subtitle="Dados da empresa, preferências e backup" icon={SettingsIcon}
        actions={<Button onClick={save} loading={saving}><Save className="h-4 w-4" /> Salvar</Button>} />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Empresa */}
        <Card>
          <CardHeader title="Dados da empresa" subtitle="Informações exibidas em relatórios e documentos" icon={Building2} />
          <div className="space-y-4 p-5">
            <div className="flex items-center gap-4">
              {settings.company.logo ? <img src={settings.company.logo} alt="logo" className="h-16 w-16 rounded-2xl object-cover" /> : <span className="grid h-16 w-16 place-items-center rounded-2xl bg-emerald-600 text-2xl font-extrabold text-white">K</span>}
              <div>
                <input type="file" accept="image/*" ref={fileRef} onChange={onLogo} className="hidden" />
                <Button variant="outline" size="sm" onClick={() => fileRef.current?.click()}><Upload className="h-4 w-4" /> Logo da empresa</Button>
                {settings.company.logo && <Button variant="ghost" size="sm" onClick={() => updateCompany({ logo: null })}>Remover</Button>}
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input label="Razão social" value={settings.company.name} onChange={(e) => updateCompany({ name: e.target.value })} className="sm:col-span-2" />
              <Input label="CNPJ" value={settings.company.doc} onChange={(e) => updateCompany({ doc: e.target.value })} />
              <Input label="Telefone" value={settings.company.phone} onChange={(e) => updateCompany({ phone: e.target.value })} />
              <Input label="E-mail" value={settings.company.email} onChange={(e) => updateCompany({ email: e.target.value })} className="sm:col-span-2" />
              <Input label="Endereço" value={settings.company.address} onChange={(e) => updateCompany({ address: e.target.value })} className="sm:col-span-2" />
              <Input label="Cidade" value={settings.company.city} onChange={(e) => updateCompany({ city: e.target.value })} />
              <Select label="Estado" value={settings.company.state} onChange={(e) => updateCompany({ state: e.target.value })}>{ufOptions.map((uf) => <option key={uf} value={uf}>{uf}</option>)}</Select>
              <Input label="CEP" value={settings.company.cep} onChange={(e) => updateCompany({ cep: e.target.value })} />
            </div>
          </div>
        </Card>

        <div className="space-y-5">
          {/* Aparência */}
          <Card>
            <CardHeader title="Aparência" subtitle="Tema e preferências visuais" icon={Palette} />
            <div className="space-y-4 p-5">
              <div>
                <label className="labelBase">Tema</label>
                <div className="grid grid-cols-2 gap-3">
                  {['light', 'dark'].map((t) => (
                    <button key={t} onClick={() => { setTheme(t); updatePrefs({ theme: t }) }} className={`flex items-center justify-center gap-2 rounded-xl border-2 p-3 text-sm font-medium transition ${settings.preferences.theme === t ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10' : 'border-ink-200 text-ink-500 dark:border-ink-700'}`}>
                      {t === 'light' ? '☀️ Claro' : '🌙 Escuro'}
                    </button>
                  ))}
                </div>
              </div>
              <Select label="Idioma" value={settings.preferences.language} onChange={(e) => updatePrefs({ language: e.target.value })}>
                <option value="pt-BR">Português (Brasil)</option>
                <option value="en-US">English (US)</option>
                <option value="es-ES">Español</option>
              </Select>
              <Select label="Moeda" value={settings.preferences.currency} onChange={(e) => updatePrefs({ currency: e.target.value })}>
                <option value="BRL">Real (R$)</option>
                <option value="USD">Dólar ($)</option>
                <option value="EUR">Euro (€)</option>
              </Select>
            </div>
          </Card>

          {/* Backup */}
          <Card>
            <CardHeader title="Backup & Dados" subtitle="Exporte, restaure ou reinicie os dados" icon={Database} />
            <div className="space-y-3 p-5">
              <p className="text-sm text-ink-500 dark:text-ink-400">Faça backup de todos os dados do sistema em um arquivo JSON, ou restaure a partir de um backup anterior.</p>
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" onClick={backup}><Download className="h-4 w-4" /> Exportar backup</Button>
                <input type="file" accept=".json" ref={restoreRef} onChange={onRestore} className="hidden" />
                <Button variant="outline" onClick={() => restoreRef.current?.click()}><Upload className="h-4 w-4" /> Restaurar</Button>
              </div>
              <div className="rounded-xl border border-amber-200/60 bg-amber-50/50 p-3 dark:border-amber-500/20 dark:bg-amber-500/5">
                <p className="text-xs font-medium text-amber-700 dark:text-amber-400">Zona de perigo</p>
                <p className="mt-0.5 text-xs text-ink-500 dark:text-ink-400">Restaurar os dados de demonstração apaga todas as alterações e recarrega o seed inicial.</p>
                <Button variant="danger" size="sm" className="mt-2" onClick={resetDemo}><RotateCcw className="h-4 w-4" /> Restaurar demonstração</Button>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}