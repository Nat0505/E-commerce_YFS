import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../controllers/context/AuthContext';
import { IconShield } from '@tabler/icons-react';

export default function ClientNav() {
  const { user, loading } = useAuth();
  const location = useLocation();

  // Definimos todos los enlaces para aplicarles la misma lógica de estilo
  const publicLinks = [
    { to: '/', label: 'Inicio' },
    { to: '/nosotros', label: 'Nosotros' },
  ];

  const userLinks = [
    { to: '/pedidos', label: 'Pedidos' },
    { to: '/mis-tarjetas', label: 'Tarjetas' },
    { to: '/perfil', label: 'Perfil' },
  ];

  const adminRoles = ['admin', 'almacen', 'logistica', 'despachador', 'repartidor'];
  const showAdmin = user && adminRoles.includes(user.rol);

  // Componente reutilizable para mantener la consistencia visual
  const NavItem = ({ to, label, isSpecial = false }: { to: string; label: string; isSpecial?: boolean }) => {
    const isActive = location.pathname === to;
    return (
      <li>
        <Link 
          to={to} 
          className={`
            relative py-1 flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] font-bold transition-all duration-300
            ${isActive 
              ? 'text-[#7C6E65]' 
              : isSpecial ? 'text-[#A6998F] hover:text-[#7C6E65]' : 'text-[#A6998F] hover:text-[#4A3F39]'
            }
          `}
        >
          {isSpecial && <IconShield size={14} stroke={1.5} />}
          <span>{label}</span>
          {isActive && (
            <span className="absolute -bottom-1 left-0 w-full h-[1px] bg-[#7C6E65] animate-fadeIn" />
          )}
        </Link>
      </li>
    );
  };

  return (
    <ul className="flex gap-8 items-center">
      {/* Enlaces Públicos */}
      {publicLinks.map((link) => (
        <NavItem key={link.to} to={link.to} label={link.label} />
      ))}

      {/* Enlace de Panel (si aplica) */}
      {showAdmin && (
        <NavItem to="/admin" label="Panel" isSpecial={true} />
      )}

      {/* Enlaces de Usuario (solo si está logueado) */}
      {!loading && user && (
        <>
          {/* Divisor sutil */}
          <div className="h-3 w-[1px] bg-[#E8E2DA] mx-2 hidden md:block"></div>
          
          {userLinks.map((link) => (
            <NavItem key={link.to} to={link.to} label={link.label} />
          ))}
        </>
      )}
    </ul>
  );
}