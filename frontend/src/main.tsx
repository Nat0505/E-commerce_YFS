import { AuthProvider } from './controllers/context/AuthContext';
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'

import './index.css'

import ClientLayout from './views/layouts/ClientLayout'
import { AuthLayout } from './views/layouts/AuthLayout'
import AdminLayout from './views/layouts/AdminLayout'

import NotFound from './views/pages/NotFound'

import Login from './views/pages/auth/Login'
import Register from './views/pages/auth/Register'


import Home from './views/pages/Home'
import About from './views/pages/About'
import Orders from './views/pages/Orders'
import MisTarjetas from './views/pages/MisTarjetas'
import { Profile } from './views/pages/Profile'
import Dashboard from './views/pages/admin/Dashboard'
import Category from './views/pages/admin/Category'
import User from './views/pages/admin/User'
import PreparacionPedidos from './views/pages/PreparacionPedidos'
import ReabastecerStock from './views/pages/ReabastecerStock'
import EntregaTienda from './views/pages/EntregaTienda'
import EntregaDomicilio from './views/pages/EntregaDomicilio'
import Product from './views/pages/admin/Product';
import Variant from './views/pages/admin/Variant';

import PedidosAdmin from './views/pages/admin/PedidosAdmin';
import Kardex from './views/pages/Kardex';
import HistorialAlmacen from './views/pages/HistorialAlmacen';
import HistorialDespachador from './views/pages/HistorialDespachador';
import HistorialRepartidor from './views/pages/HistorialRepartidor';


import MetodosPagoAdmin from './views/pages/admin/MetodosPagoAdmin';
import PromotionsAdmin from './views/pages/admin/PromotionsAdmin';
import ProtectedRoute from './views/components/ProtectedRoute';
import DeliveryZonesAdmin from './views/pages/admin/DeliveryZonesAdmin';
import Reportes from './views/pages/admin/Reportes';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<ClientLayout />}>
            <Route index element={<Home />} />
            <Route path='nosotros' element={<About />} />
            <Route element={<ProtectedRoute />}>
              <Route path='perfil' element={<Profile />} />
              <Route path='pedidos' element={<Orders />} />
              <Route path='mis-tarjetas' element={<MisTarjetas />} />
            </Route>
          </Route>

          <Route path="/auth" element={<AuthLayout />}>
            <Route path="login" element={<Login />} />
            <Route path="register" element={<Register />} />
          </Route>

          {/* Protegido: admin, almacen y logistica pueden acceder a /admin */}
          <Route path="/admin" element={<ProtectedRoute requiredRole={['admin', 'almacen', 'logistica', 'despachador', 'repartidor']} />}>
            <Route element={<AdminLayout />}>
              <Route index element={<Dashboard />} />
              <Route path="categorias" element={<Category />} />
              <Route path="usuarios" element={<User />} />
              <Route path="productos" element={<Product />} />
              <Route path="variantes" element={<Variant />} />
              <Route path="metodos-pago" element={<MetodosPagoAdmin />} />
              <Route path="promociones" element={<PromotionsAdmin />} />
              <Route path="reportes" element={<Reportes />} />
              <Route path="zonas" element={<DeliveryZonesAdmin />} />
              <Route path="pedidos" element={<PedidosAdmin />} />
              <Route path="preparacion-pedidos" element={<PreparacionPedidos />} />
              <Route path="reabastecer-stock" element={<ReabastecerStock />} />
              <Route path="kardex" element={<Kardex />} />

              <Route path="entrega-tienda" element={<EntregaTienda />} />
              <Route path="entrega-domicilio" element={<EntregaDomicilio />} />
              <Route path="historial-almacen" element={<HistorialAlmacen />} />
              <Route path="historial-despachador" element={<HistorialDespachador />} />
              <Route path="historial-repartidor" element={<HistorialRepartidor />} />
            </Route>
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  </StrictMode>,
)
