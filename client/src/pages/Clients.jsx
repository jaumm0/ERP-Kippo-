import { useEffect, useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Users, Plus, Search, Download, Pencil, Trash2, FileSpreadsheet, FileText, Filter } from 'lucide-react'
import PageHeader from '../components/ui/PageHeader.jsx'
import { Card, Button, Input, Select, Badge, DataTable, Pagination, Modal, ConfirmDialog, EmptyState, Dropdown, DropdownItem } from '../components/ui/index.js'
import { clientsService } from '../services/modules.js'
import { useToast } from '../context/ToastContext.jsx'
import { useCan } from '../hooks/useCan.js'
import { notificationsService } from '../services/notifications.js'
import { paginate, formatDoc, formatPhone, formatCEP, formatDate } from '../utils/format.js'
import { exportCSV, exportExcel, exportPDF } from '../utils/export.js'

const emptyForm = { name: '', doc: '', type: 'pf', phone: '', whatsapp: '', email: '', address: '', city: '', state: '', cep: '', notes: '' }
const ufOptions = ['AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG','PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO']

export default function Clients() {
  const toast = useToast()
  const { can } = useCan()
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('')
  const [stateFilter, setStateFilter] = useState('')
  const [page, setPage] = useState(1)
  const [perPage, setPerPage] = useState(10)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [toDelete, setToDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const { register, handleSubmit, reset, formState: { errors } } = useForm({ defaultValues: emptyForm })

  const load = async () => {
    setLoading(true)
    const data = await clientsService.list()
    setRows(data)
    setLoading(false)
  }
  useEffect(() => { load() }, [])

  const filtered = useMemo(() => {
    let r = [...rows]
    if (search) {
      const q = search.toLowerCase()
      r = r.filter((c) => c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q) || c.doc.includes(q) || c.city.toLowerCase().includes(q))
    }
    if (typeFilter) r = r.filter((c) => c.type === typeFilter)
    if (stateFilter) r = r.filter((c) => c.state === stateFilter)
    return r.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  }, [rows, search, typeFilter, stateFilter])

  const paged = paginate(filtered, { page, perPage })

  useEffect(() => { setPage(1) }, [search, typeFilter, stateFilter, perPage])

  const openCreate = () => { setEditing(null); reset(emptyForm); setModalOpen(true) }
  const openEdit = (c) => { setEditing(c); reset(c); setModalOpen(true) }

  const onSubmit = async (data) => {
    try {
      if (editing) {
        await clientsService.update(editing.id, data)
        toast.success('Cliente atualizado com sucesso.')
      } else {
        const c = await clientsService.create(data)
        await notificationsService.push({ type: 'client', title: 'Novo cliente cadastrado', message: `${c.name} foi adicionado.` })
        toast.success('Cliente cadastrado com sucesso.')
      }
      setModalOpen(false)
      load()
    } catch (e) {
      toast.error('Erro ao salvar cliente.')
    }
  }

  const confirmDelete = async () => {
    setDeleting(true)
    try {
      await clientsService.remove(toDelete.id)
      toast.success('Cliente excluído.')
      setToDelete(null)
      load()
    } finally {
      setDeleting(false)
    }
  }

  const columns = [
    { key: 'name', header: 'Nome', render: (c) => (
      <div>
        <p className="font-semibold text-ink-800 dark:text-ink-100">{c.name}</p>
        <p className="text-xs text-ink-400">{c.email}</p>
      </div>
    )},
    { key: 'doc', header: 'CPF/CNPJ', render: (c) => <span className="font-mono text-xs">{formatDoc(c.doc)}</span> },
    { key: 'city', header: 'Cidade', render: (c) => <span>{c.city}/{c.state}</span> },
    { key: 'phone', header: 'Telefone', render: (c) => <span className="text-xs">{formatPhone(c.phone)}</span> },
    { key: 'type', header: 'Tipo', render: (c) => <Badge tone={c.type === 'pj' ? 'blue' : 'teal'}>{c.type === 'pj' ? 'Pessoa Jurídica' : 'Pessoa Física'}</Badge> },
    { key: 'createdAt', header: 'Cadastro', render: (c) => <span className="text-xs text-ink-400">{formatDate(c.createdAt)}</span> },
    { key: 'actions', header: '', align: 'right', render: (c) => (
      <div className="flex justify-end gap-1">
        {can('clientes', 'edit') && (
          <button onClick={() => openEdit(c)} className="rounded-lg p-2 text-ink-400 hover:bg-ink-100 hover:text-emerald-600 dark:hover:bg-ink-800"><Pencil className="h-4 w-4" /></button>
        )}
        {can('clientes', 'delete') && (
          <button onClick={() => setToDelete(c)} className="rounded-lg p-2 text-ink-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10"><Trash2 className="h-4 w-4" /></button>
        )}
      </div>
    )},
  ]

  const exportColumns = [
    { label: 'Nome', value: (c) => c.name },
    { label: 'CPF/CNPJ', value: (c) => formatDoc(c.doc) },
    { label: 'Tipo', value: (c) => (c.type === 'pj' ? 'PJ' : 'PF') },
    { label: 'E-mail', value: (c) => c.email },
    { label: 'Telefone', value: (c) => formatPhone(c.phone) },
    { label: 'WhatsApp', value: (c) => formatPhone(c.whatsapp) },
    { label: 'Cidade', value: (c) => `${c.city}/${c.state}` },
    { label: 'CEP', value: (c) => formatCEP(c.cep) },
    { label: 'Endereço', value: (c) => c.address },
  ]

  return (
    <div className="space-y-5">
      <PageHeader title="Clientes" subtitle={`${filtered.length} cliente(s)`} icon={Users}
        actions={
          <>
            <Dropdown align="right" trigger={<Button variant="outline" size="sm"><Download className="h-4 w-4" /> Exportar</Button>}>
              <DropdownItem icon={FileSpreadsheet} onClick={() => exportExcel(filtered, exportColumns, 'clientes.xls')}>Excel</DropdownItem>
              <DropdownItem icon={FileText} onClick={() => exportPDF({ title: 'Relatório de Clientes', subtitle: 'Kippo ERP', columns: exportColumns, rows: filtered })}>PDF</DropdownItem>
              <DropdownItem icon={FileSpreadsheet} onClick={() => exportCSV(filtered, exportColumns, 'clientes.csv')}>CSV</DropdownItem>
            </Dropdown>
            {can('clientes', 'create') && <Button onClick={openCreate}><Plus className="h-4 w-4" /> Novo cliente</Button>}
          </>
        }
      />

      <Card>
        <div className="flex flex-col gap-3 border-b border-ink-100 p-4 dark:border-ink-800 sm:flex-row sm:items-center">
          <Input icon={Search} placeholder="Buscar por nome, e-mail, documento ou cidade…" value={search} onChange={(e) => setSearch(e.target.value)} containerClassName="sm:max-w-xs" />
          <div className="flex flex-wrap items-center gap-2">
            <Select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} placeholder="Todos os tipos" className="w-auto">
              <option value="pf">Pessoa Física</option>
              <option value="pj">Pessoa Jurídica</option>
            </Select>
            <Select value={stateFilter} onChange={(e) => setStateFilter(e.target.value)} placeholder="Todos os estados" className="w-auto">
              {ufOptions.map((uf) => <option key={uf} value={uf}>{uf}</option>)}
            </Select>
            {(typeFilter || stateFilter || search) && (
              <Button variant="ghost" size="sm" onClick={() => { setTypeFilter(''); setStateFilter(''); setSearch('') }}><Filter className="h-4 w-4" /> Limpar</Button>
            )}
          </div>
        </div>

        <DataTable columns={columns} rows={paged.data} loading={loading} emptyTitle="Nenhum cliente encontrado" emptyDescription="Cadastre seu primeiro cliente ou ajuste os filtros." />
        <Pagination page={paged.current} totalPages={paged.totalPages} perPage={perPage} total={paged.total} onPageChange={setPage} onPerPageChange={setPerPage} />
      </Card>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Editar cliente' : 'Novo cliente'} description="Preencha os dados do cliente." size="lg"
        footer={<><Button variant="outline" onClick={() => setModalOpen(false)}>Cancelar</Button><Button onClick={handleSubmit(onSubmit)}>{editing ? 'Salvar alterações' : 'Cadastrar'}</Button></>}>
        <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input label="Nome / Razão social *" error={errors.name?.message} {...register('name', { required: 'Obrigatório' })} />
          <Input label="CPF / CNPJ" {...register('doc')} />
          <Select label="Tipo" {...register('type')}>
            <option value="pf">Pessoa Física</option>
            <option value="pj">Pessoa Jurídica</option>
          </Select>
          <Input label="E-mail" type="email" {...register('email')} />
          <Input label="Telefone" {...register('phone')} />
          <Input label="WhatsApp" {...register('whatsapp')} />
          <Input label="Endereço" className="sm:col-span-2" {...register('address')} />
          <Input label="Cidade" {...register('city')} />
          <Select label="Estado" {...register('state')}><option value="">Selecione…</option>{ufOptions.map((uf) => <option key={uf} value={uf}>{uf}</option>)}</Select>
          <Input label="CEP" {...register('cep')} />
          <div className="sm:col-span-2">
            <label className="labelBase">Observações</label>
            <textarea {...register('notes')} rows={3} className="input-base" />
          </div>
        </form>
      </Modal>

      <ConfirmDialog open={!!toDelete} onClose={() => setToDelete(null)} onConfirm={confirmDelete} loading={deleting}
        message={`Excluir o cliente "${toDelete?.name}"? Esta ação não pode ser desfeita.`} />
    </div>
  )
}