import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../controllers/context/AuthContext';
import { 
  IconHome, IconDashboard, IconCreditCard, IconUsers, IconCategory, 
  IconShirt, IconResize, IconPackage, IconMapPin, IconDiscount, IconTruck, IconRefresh, IconChartBar,
  IconClipboardList
} from '@tabler/icons-react';

export default function AdminNav() {
  const { user } = useAuth();
  const location = useLocation();
  
  if (!user) return null;

  const links: { to: string; label: string; icon: React.ReactNode }[] = [];
  const { rol } = user;

  const isAdmin = rol === 'admin';
  const isAlmacen = rol === 'almacen';
  const isLogistica = rol === 'logistica';
  const isDespachador = rol === 'despachador';
  const isRepartidor = rol === 'repartidor';

  // Lógica de permisos (se mantiene intacta)
  if (isAdmin || isAlmacen || isLogistica || isDespachador || isRepartidor) {
    links.push(
      { to: '/', label: 'Principal', icon: <IconHome size={16} stroke={1.5} /> },
      { to: '/admin', label: 'Dashboard', icon: <IconDashboard size={16} stroke={1.5} /> }
    );
  }

  if (isAdmin) {
    links.push(
      { to: '/admin/metodos-pago', label: 'Pagos', icon: <IconCreditCard size={16} stroke={1.5} /> },
      { to: '/admin/usuarios', label: 'Usuarios', icon: <IconUsers size={16} stroke={1.5} /> }
    );
  }

  if (isAdmin || isAlmacen) {
    links.push(
      { to: '/admin/categorias', label: 'Categorías', icon: <IconCategory size={16} stroke={1.5} /> },
      { to: '/admin/productos', label: 'Productos', icon: <IconShirt size={16} stroke={1.5} /> },
      { to: '/admin/variantes', label: 'Variantes', icon: <IconResize size={16} stroke={1.5} /> }
    );
  }

  if (isAlmacen) {
    links.push(
      { to: '/admin/preparacion-pedidos', label: 'Preparación', icon: <IconPackage size={16} stroke={1.5} /> },
      { to: '/admin/historial-almacen', label: 'Historial', icon: <IconClipboardList size={16} stroke={1.5} /> }
    );
  }

  if (isLogistica) {
    links.push(
      { to: '/admin/pedidos', label: 'Pedidos', icon: <IconPackage size={16} stroke={1.5} /> },
      { to: '/admin/reabastecer-stock', label: 'Stock', icon: <IconRefresh size={16} stroke={1.5} /> },
            { to: '/admin/kardex', label: 'Kardex', icon: <IconChartBar size={16} stroke={1.5} /> }

    );
  }

  if (isAdmin) {
    links.push(
      { to: '/admin/zonas', label: 'Zonas', icon: <IconMapPin size={16} stroke={1.5} /> },
      { to: '/admin/promociones', label: 'Promociones', icon: <IconDiscount size={16} stroke={1.5} /> },
      { to: '/admin/reportes', label: 'Reportes', icon: <IconChartBar size={16} stroke={1.5} /> }
    );
  }

  if (isDespachador) {
    links.push(
      { to: '/admin/entrega-tienda', label: 'Tienda', icon: <IconHome size={16} stroke={1.5} /> },
      { to: '/admin/historial-despachador', label: 'Historial', icon: <IconClipboardList size={16} stroke={1.5} /> }
    );
  }

  if (isRepartidor) {
    links.push(
      { to: '/admin/entrega-domicilio', label: 'Domicilio', icon: <IconTruck size={16} stroke={1.5} /> },
      { to: '/admin/historial-repartidor', label: 'Historial', icon: <IconClipboardList size={16} stroke={1.5} /> }
    );
  }

  return (
    <nav className="py-2 border-b border-[#E8E2DA] bg-white/80 backdrop-blur-md sticky top-0 z-50 overflow-x-auto no-scrollbar">
      <ul className="flex gap-1 items-center px-4 max-w-7xl mx-auto">
        {links.map(link => {
          const isActive = location.pathname === link.to;
          return (
            <li key={link.to}>
              <Link 
                to={link.to}
                className={`
                  flex items-center gap-2 px-4 py-2 rounded-full transition-all duration-300
                  text-[11px] uppercase tracking-[0.15em] font-bold whitespace-nowrap
                  ${isActive 
                    ? 'bg-[#7C6E65] text-[#FDF8F3] shadow-sm' 
                    : 'text-[#A6998F] hover:text-[#4A3F39] hover:bg-[#FDF8F3]'
                  }
                `}
              >
                <span className={`${isActive ? 'text-[#FDF8F3]' : 'text-[#7C6E65]'} transition-colors`}>
                  {link.icon}
                </span>
                <span>{link.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}