import type { ReactNode } from 'react';
import { useState } from 'react';
import { useAuth } from '../../controllers/context/AuthContext';
import { useLocation, Link } from 'react-router-dom';
import { IconLogout, IconUserCircle, IconShoppingBag, IconLogin } from '@tabler/icons-react';
import { CartSidebar } from './CartSidebar';
import logo from '../../assets/Fashion.png'; 

interface HeaderProps {
  nav: ReactNode;
}

export default function Header({ nav }: HeaderProps) {
  const { user, logout, loading } = useAuth();
  const location = useLocation();
  const [cartOpen, setCartOpen] = useState(false);
  const [cartRefresh, setCartRefresh] = useState(0);

  (window as any).setCartRefresh = setCartRefresh;

  const isAdminPage = location.pathname.startsWith('/admin');

  return (
    <>
      <header className="bg-white/90 backdrop-blur-md sticky top-0 z-[40] border-b border-[#E8E2DA]">
        {/* Agregamos px-6 o px-8 para dar un colchón interno a los lados sin usar &nbsp; */}
        <div className="max-w-100x5 mx-auto px-15 py-4 flex items-center justify-between gap-4">
          {/* Logo Section */}
          <Link to="/" className="flex-shrink-0 transition-opacity hover:opacity-80">
            {/* Ajusta el tamaño aquí:
               - h-100 suele ser ideal para headers (150px)
               - h-14 o h-16 si lo quieres un poco más grande
            */}
            <img 
              src={logo} 
              alt="Aura Terra" 
              className="h-50 md:h-30 w-auto object-contain" 
            />
          </Link>

          {/* Central Navigation */}
          <nav className="hidden md:flex flex-1 justify-center font-sans">
            {nav}
          </nav>

          {/* Actions Section */}
          <div className="flex items-center gap-6"> 
            {!isAdminPage && (
              <button 
                onClick={() => setCartOpen(true)} 
                className="group flex items-center gap-2 p-2 text-[#A6998F] hover:text-[#7C6E65] transition-all cursor-pointer"
                aria-label="Abrir carrito"
              >
                <div className="relative">
                  <IconShoppingBag size={22} stroke={1.5} />
                  <span className="absolute -top-1 -right-1 w-2 h-2 bg-[#7C6E65] rounded-full scale-0 
                  group-hover:scale-100 transition-transform"></span>
                </div>
                <span className="hidden sm:block text-[14px] uppercase tracking-[0.1em] font-sans cursor-pointer">Carrito</span>
              </button>
            )}
            
            {/* Separador visual limpio */}
            <div className="h-4 w-[1px] bg-[#746964]"></div>
            
            {!loading && !user && (
              <Link 
                to="/auth/login"
                className="flex items-center gap-2 px-4 py-2 text-[#7C6E65] hover:bg-[#FDF8F3] rounded-full transition-all text-[14px] uppercase tracking-[0.2em] font-sans border border-[#E8E2DA]"
              >
                <IconLogin size={18} stroke={1.5} />
                <span className="hidden sm:block">Entrar</span>
              </Link>
            )}
            
            {!loading && user && (
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2.5 group cursor-default">
                  <div className="w-10 h-10 rounded-full bg-[#FDF8F3] border border-[#E8E2DA] flex items-center justify-center overflow-hidden">
                    <IconUserCircle size={20} stroke={1.2} className="text-[#7C6E65]" />
                  </div>
                  <div className="hidden lg:flex flex-col">
                    <span className="text-[20px] font-sans text-[#4A3F39] leading-none uppercase tracking-wider">{user.nombre}</span>
                    {user.rol !== 'cliente' && (
                      <span className="text-[10px] text-[#A6998F] uppercase tracking-widest mt-0.5 font-sans">
                        Modo {user.rol}
                      </span>
                    )}
                  </div>
                </div>
                <button 
                  className="p-2 text-[#A6998F] hover:text-brown transition-colors cursor-pointer" 
                  onClick={logout}
                  title="Cerrar sesión"
                >
                  <IconLogout size={18} stroke={1.5} />
                </button>&nbsp;&nbsp;
              </div>
            )}
          </div>
        </div>
      </header>
      
      <CartSidebar 
        open={cartOpen} 
        onClose={() => setCartOpen(false)} 
        refreshSignal={cartRefresh} 
      />
    </>
  );
}