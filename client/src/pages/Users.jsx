import { useEffect, useMemo, useState, useRef } from 'react'
import { UserCog, Plus, Search, Pencil, Trash2, Upload, ShieldCheck } from 'lucide-react'
import PageHeader from '../components/ui/PageHeader.jsx'
import { Card, Button, Input, Select, Badge, DataTable, Pagination, Modal, ConfirmDialog, Avatar } from '../components/ui/index.js'
import { usersService } from '../services/modules.js'
import { useToast } from '../context/ToastContext.jsx'
import { useCan } from '../hooks/useCan.js'
import { useAuth } from '../context/AuthContext.jsx'
import { ROLES, roleLabel, roleColor } from '../utils/permissions.js'
import { paginate, formatDateTime } from '../utils/format.js'

const emptyUser = { name: '', email: '', password: '', role: 'vendedor', status: 'ativo', phone: '', avatar: null }

export default function Users() {
  const toast = useToast()
  const { can } = useCan()
  const { user: current } = useAuth()
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('')
  const [page, setPage] = useState(1)
  const [perPage, setPerPage] = useState(10)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [toDelete, setToDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [form, setForm] = useState(emptyUser)
  const fileRef = useRef()

  const load = async () => { setLoading(true); setRows(await usersService.list()); setLoading(false) }
  useEffect(() => { load() }, [])

  const filtered = useMemo(() => {
    let r = [...rows]
    if (search) { const q = search.toLowerCase(); r = r.filter((u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)) }
    if (roleFilter) r = r.filter((u) => u.role === roleFilter)
    return r
  }, [rows, search, roleFilter])
  const paged = paginate(filtered, { page, perPage })
  useEffect(() => { setPage(1) }, [search, roleFilter, perPage])

  const openCreate = () => { setEditing(null); setForm(emptyUser); setModalOpen(true) }
  const openEdit = (u) => { setEditing(u); setForm({ ...u, password: '' }); setModalOpen(true) }

  const onAvatar = (e) => {
    const f = e.target.files?.[0]; if (!f) return
    const r = new FileReader(); r.onload = () => setForm((f2) => ({ ...f2, avatar: r.result })); r.readAsDataURL(f)
  }

  const submit = async () => {
    if (!form.name || !form.email) return toast.error('Preencha nome e e-mail.')
    if (!editing && !form.password) return toast.error('Defina uma senha.')
    const payload = { ...form }
    if (editing && !payload.password) delete payload.password
    try {
      if (editing) { await usersService.update(editing.id, payload); toast.success('Usuário atualizado.') }
      else { await usersService.create(payload); toast.success('Usuário criado.') }
      setModalOpen(false); load()
    } catch { toast.error('Erro ao salvar usuário.') }
  }

  const remove = async () => {
    if (toDelete.id === current.id) { toast.error('Você não pode excluir a si mesmo.'); setToDelete(null); return }
    setDeleting(true); try { await usersService.remove(toDelete.id); toast.success('Usuário excluído.'); setToDelete(null); load() } finally { setDeleting(false) }
  }

  const columns = [
    { key: 'name', header: 'Usuário', render: (u) => (
      <div className="flex items-center gap-3">
        <Avatar name={u.name} src={u.avatar} size={38} />
        <div><p className="font-semibold text-ink-800 dark:text-ink-100">{u.name}</p><p className="text-xs text-ink-400">{u.email}</p></div>
      </div>
    )},
    { key: 'role', header: 'Cargo', render: (u) => <Badge tone={roleColor(u.role)}>{roleLabel(u.role)}</Badge> },
    { key: 'status', header: 'Status', render: (u) => <Badge tone={u.status === 'ativo' ? 'emerald' : 'red'} dot>{u.status === 'ativo' ? 'Ativo' : 'Inativo'}</Badge> },
    { key: 'lastAccess', header: 'Último acesso', render: (u) => <span className="text-xs text-ink-400">{formatDateTime(u.lastAccess)}</span> },
    { key: 'actions', header: '', align: 'right', render: (u) => (
      <div className="flex justify-end gap-1">
        {can('usuarios', 'edit') && <button onClick={() => openEdit(u)} className="rounded-lg p-2 text-ink-400 hover:bg-ink-100 hover:text-emerald-600 dark:hover:bg-ink-800"><Pencil className="h-4 w-4" /></button>}
        {can('usuarios', 'delete') && <button onClick={() => setToDelete(u)} className="rounded-lg p-2 text-ink-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10"><Trash2 className="h-4 w-4" /></button>}
      </div>
    )},
  ]

  return (
    <div className="space-y-5">
      <PageHeader title="Usuários" subtitle={`${filtered.length} usuário(s)`} icon={UserCog}
        actions={can('usuarios', 'create') && <Button onClick={openCreate}><Plus className="h-4 w-4" /> Novo usuário</Button>} />

      <Card>
        <div className="flex flex-col gap-3 border-b border-ink-100 p-4 dark:border-ink-800 sm:flex-row sm:items-center">
          <Input icon={Search} placeholder="Buscar por nome ou e-mail…" value={search} onChange={(e) => setSearch(e.target.value)} containerClassName="sm:max-w-xs" />
          <Select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} placeholder="Todos os cargos" className="w-auto">
            {Object.entries(ROLES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </Select>
        </div>
        <DataTable columns={columns} rows={paged.data} loading={loading} emptyTitle="Nenhum usuário" />
        <Pagination page={paged.current} totalPages={paged.totalPages} perPage={perPage} total={paged.total} onPageChange={setPage} onPerPageChange={setPerPage} />
      </Card>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Editar usuário' : 'Novo usuário'} size="md"
        footer={<><Button variant="outline" onClick={() => setModalOpen(false)}>Cancelar</Button><Button onClick={submit}>{editing ? 'Salvar' : 'Criar'}</Button></>}>
        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <Avatar name={form.name || '?'} src={form.avatar} size={64} />
            <div>
              <input type="file" accept="image/*" ref={fileRef} onChange={onAvatar} className="hidden" />
              <Button type="button" variant="outline" size="sm" onClick={() => fileRef.current?.click()}><Upload className="h-4 w-4" /> Enviar foto</Button>
              <p className="mt-1 text-xs text-ink-400">JPG ou PNG, até 2MB.</p>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input label="Nome *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <Input label="E-mail *" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <Input label={editing ? 'Nova senha (deixe vazio p/ manter)' : 'Senha *'} type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            <Input label="Telefone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            <Select label="Cargo" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
              {Object.entries(ROLES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
            </Select>
            <Select label="Status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <option value="ativo">Ativo</option><option value="inativo">Inativo</option>
            </Select>
          </div>
          <div className="rounded-xl bg-emerald-50/50 p-3 dark:bg-emerald-500/5">
            <p className="flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400"><ShieldCheck className="h-3.5 w-3.5" /> {ROLES[form.role]?.label}</p>
            <p className="mt-0.5 text-xs text-ink-500 dark:text-ink-400">{ROLES[form.role]?.description}</p>
          </div>
        </div>
      </Modal>

      <ConfirmDialog open={!!toDelete} onClose={() => setToDelete(null)} onConfirm={remove} loading={deleting}
        message={`Excluir o usuário "${toDelete?.name}"?`} />
    </div>
  )
}