import { Routes, Route, Navigate } from 'react-router-dom'
import AuthLayout from '../layouts/AuthLayout.jsx'
import AppLayout from '../layouts/AppLayout.jsx'
import ProtectedRoute from './ProtectedRoute.jsx'

import Login from '../pages/Login.jsx'
import ForgotPassword from '../pages/ForgotPassword.jsx'
import Dashboard from '../pages/Dashboard.jsx'
import Clients from '../pages/Clients.jsx'
import Products from '../pages/Products.jsx'
import Sales from '../pages/Sales.jsx'
import Budgets from '../pages/Budgets.jsx'
import Finance from '../pages/Finance.jsx'
import Users from '../pages/Users.jsx'
import Reports from '../pages/Reports.jsx'
import Notifications from '../pages/Notifications.jsx'
import Settings from '../pages/Settings.jsx'
import NotFound from '../pages/NotFound.jsx'
import Forbidden from '../pages/Forbidden.jsx'
import Maintenance from '../pages/Maintenance.jsx'

const guard = (element, module, action) => <ProtectedRoute module={module} action={action}>{element}</ProtectedRoute>

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<Login />} />
        <Route path="/recuperar-senha" element={<ForgotPassword />} />
      </Route>

      <Route
        path="/app"
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={guard(<Dashboard />, 'dashboard')} />
        <Route path="clientes" element={guard(<Clients />, 'clientes')} />
        <Route path="produtos" element={guard(<Products />, 'produtos')} />
        <Route path="vendas" element={guard(<Sales />, 'vendas')} />
        <Route path="orcamentos" element={guard(<Budgets />, 'orcamentos')} />
        <Route path="financeiro" element={guard(<Finance />, 'financeiro')} />
        <Route path="usuarios" element={guard(<Users />, 'usuarios')} />
        <Route path="relatorios" element={guard(<Reports />, 'relatorios')} />
        <Route path="notificacoes" element={guard(<Notifications />, 'dashboard')} />
        <Route path="configuracoes" element={guard(<Settings />, 'configuracoes')} />
      </Route>

      <Route path="/acesso-negado" element={<Forbidden />} />
      <Route path="/manutencao" element={<Maintenance />} />
      <Route path="/" element={<Navigate to="/app" replace />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}