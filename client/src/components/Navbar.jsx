import { useNavigate } from 'react-router-dom'
import { Menu, Moon, Sun, LogOut, Settings, User as UserIcon } from 'lucide-react'
import { useTheme } from '../context/ThemeContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import GlobalSearch from './GlobalSearch.jsx'
import NotificationPanel from './NotificationPanel.jsx'
import Breadcrumb from './Breadcrumb.jsx'
import Dropdown, { DropdownItem } from './ui/Dropdown.jsx'
import Avatar from './ui/Avatar.jsx'
import { roleLabel } from '../utils/permissions.js'

export default function Navbar({ onOpenMobile }) {
  const { theme, toggle } = useTheme()
  const { user, logout } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    toast.info('Sessão encerrada.')
    navigate('/login')
  }

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-ink-100 bg-white/80 px-4 backdrop-blur-xl dark:border-ink-800 dark:bg-ink-900/80">
      <button onClick={onOpenMobile} className="grid h-10 w-10 place-items-center rounded-xl text-ink-500 hover:bg-ink-100 lg:hidden dark:hover:bg-ink-800">
        <Menu className="h-5 w-5" />
      </button>

      <div className="hidden md:block">
        <Breadcrumb />
      </div>

      <div className="ml-auto flex items-center gap-2">
        <div className="hidden w-64 sm:block md:w-80">
          <GlobalSearch />
        </div>

        <button
          onClick={toggle}
          className="grid h-10 w-10 place-items-center rounded-xl text-ink-500 hover:bg-ink-100 dark:text-ink-300 dark:hover:bg-ink-800"
          title="Alternar tema"
        >
          {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </button>

        <NotificationPanel />

        <Dropdown
          align="right"
          trigger={
            <button className="flex items-center gap-2 rounded-xl p-1 pr-2 hover:bg-ink-100 dark:hover:bg-ink-800">
              <Avatar name={user?.name} src={user?.avatar} size={34} />
              <div className="hidden text-left lg:block">
                <p className="text-sm font-semibold leading-tight text-ink-800 dark:text-ink-100">{user?.name}</p>
                <p className="text-xs leading-tight text-ink-400">{roleLabel(user?.role)}</p>
              </div>
            </button>
          }
        >
          <div className="px-3 py-2">
            <p className="text-sm font-semibold text-ink-800 dark:text-ink-100">{user?.name}</p>
            <p className="truncate text-xs text-ink-400">{user?.email}</p>
          </div>
          <div className="my-1 h-px bg-ink-100 dark:bg-ink-800" />
          <DropdownItem icon={UserIcon} onClick={() => navigate('/app/configuracoes')}>Meu perfil</DropdownItem>
          <DropdownItem icon={Settings} onClick={() => navigate('/app/configuracoes')}>Configurações</DropdownItem>
          <div className="my-1 h-px bg-ink-100 dark:bg-ink-800" />
          <DropdownItem icon={LogOut} danger onClick={handleLogout}>Sair</DropdownItem>
        </Dropdown>
      </div>
    </header>
  )
}