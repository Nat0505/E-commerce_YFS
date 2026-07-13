import { Link } from 'react-router-dom';
import { useAuth } from '../../../controllers/context/AuthContext';
import { 
  IconCreditCard, 
  IconUsers, 
  IconCategory, 
  IconShirt, 
  IconResize, 
  IconPackage, 
  IconMapPin, 
  IconDiscount,
  IconHome,
  IconChartBar,
  IconArrowRight
} from '@tabler/icons-react';

const Dashboard = () => {
  const { user } = useAuth();
  if (!user) return null;

  const isAdmin = user.rol === 'admin';
  const isAlmacen = user.rol === 'almacen';
  const isLogistica = user.rol === 'logistica';
  const isDespachador = user.rol === 'despachador';
  const isRepartidor = user.rol === 'repartidor';

  const cards: { to: string; label: string; description: string; icon: React.ReactNode }[] = [];

  // Lógica de permisos intacta
  if (isAdmin) {
    cards.push(
      { to: '/admin/metodos-pago', label: 'Métodos de pago', description: 'Gestiona los métodos de pago disponibles', icon: <IconCreditCard size={28} /> },
      { to: '/admin/usuarios', label: 'Usuarios', description: 'Administra usuarios del sistema', icon: <IconUsers size={28} /> },
      { to: '/admin/zonas', label: 'Zonas de entrega', description: 'Configura zonas y costos de envío', icon: <IconMapPin size={28} /> },
      { to: '/admin/promociones', label: 'Promociones', description: 'Crea y gestiona promociones', icon: <IconDiscount size={28} /> },
      { to: '/admin/reportes', label: 'Reportes', description: 'Descarga reportes de ventas, productos, clientes y stock', icon: <IconChartBar size={28} /> }
    );
  }

  if (isAlmacen) {
    cards.push(
      { to: '/admin/categorias', label: 'Categorías', description: 'Gestiona categorías de productos', icon: <IconCategory size={28} /> },
      { to: '/admin/productos', label: 'Productos', description: 'Administra el catálogo de productos', icon: <IconShirt size={28} /> },
      { to: '/admin/variantes', label: 'Variantes', description: 'Configura tallas y variantes', icon: <IconResize size={28} /> },
      { to: '/admin/preparacion-pedidos', label: 'Preparar Pedidos', description: 'Prepara y verifica pedidos para entrega', icon: <IconPackage size={28} /> },
      { to: '/admin/historial-almacen', label: 'Historial', description: 'Pedidos que ya pasaron por preparación', icon: <IconChartBar size={28} /> }
    );
  }

  if (isLogistica) {
    cards.push(
      { to: '/admin/pedidos', label: 'Pedidos', description: 'Gestiona y monitorea pedidos', icon: <IconPackage size={28} /> },
      { to: '/admin/reabastecer-stock', label: 'Reabastecer stock', description: 'Registra la entrada de productos de proveedores', icon: <IconPackage size={28} /> },
      { to: '/admin/kardex', label: 'Kardex', description: 'Consulta entradas y salidas de inventario con saldo acumulado', icon: <IconChartBar size={28} /> }

    );
  }

  if (isDespachador) {
    cards.push(
      { to: '/admin/entrega-tienda', label: 'Entrega en Tienda', description: 'Gestiona entregas de pedidos en tienda', icon: <IconHome size={28} /> },
      { to: '/admin/historial-despachador', label: 'Historial', description: 'Pedidos en tienda que ya gestionaste', icon: <IconChartBar size={28} /> }
    );
  }

  if (isRepartidor) {
    cards.push(
      { to: '/admin/entrega-domicilio', label: 'Entrega a Domicilio', description: 'Gestiona entregas de pedidos a domicilio', icon: <IconPackage size={28} /> },
      { to: '/admin/historial-repartidor', label: 'Historial', description: 'Pedidos a domicilio que ya entregaste', icon: <IconChartBar size={28} /> }
    );
  }

  return (
    <div className="min-h-screen bg-[#FDF7F0] p-8 md:p-12">
      {/* CABECERA ESTILO BOUTIQUE */}
      <header className="mb-12 border-b border-[#D1C7BD]/40 pb-8">
        <h2 className="text-5xl font-sans text-[#746964] uppercase tracking-[0.15em] mb-2">
          Panel de Control
        </h2>
        <p className="text-[#8D7E78] font-light tracking-widest text-sm italic">
          Bienvenido, <span className="font-semibold text-[#4A4441] not-italic">{user.nombre}</span>. a la gestión administrativa de Yanet Fashion.
        </p>
      </header>
      
      {/* GRID DE TARJETAS REDISEÑADO */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {cards.map(card => (
          <Link 
            key={card.to}
            to={card.to}
            className="group relative bg-[#FCF9F6] rounded-2xl p-8 border border-[#D1C7BD]/50 hover:border-[#746964] transition-all duration-500 flex flex-col justify-between shadow-sm hover:shadow-md"
          >
            <div>
              {/* Icono con fondo suave café */}
              <div className="bg-[#746964]/5 w-14 h-14 rounded-xl flex items-center justify-center text-[#746964] mb-6 group-hover:bg-[#746964] group-hover:text-white transition-all duration-300">
                {card.icon}
              </div>
              
              <h3 className="text-lg font-sans text-[#4A4441] uppercase tracking-[0.1em] mb-3 group-hover:text-[#746964] transition-colors">
                {card.label}
              </h3>
              
              <p className="text-[#8D7E78] text-sm font-light leading-relaxed mb-8 opacity-80">
                {card.description}
              </p>
            </div>

            {/* Link inferior minimalista */}
            <div className="flex items-center gap-2 text-[#746964] text-[12px] uppercase tracking-[0.2em] font-sans opacity-0 group-hover:opacity-100 transform translate-x-[-10px] group-hover:translate-x-0 transition-all duration-300">
              Acceder sección <IconArrowRight size={14} />
            </div>
            
            {/* Decoración sutil de fondo */}
            <div className="absolute top-4 right-4 text-[#D1C7BD]/20 opacity-0 group-hover:opacity-100 transition-opacity">
               <IconPackage size={40} stroke={1} />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default Dashboard;