import { useCartHybrid } from '../../controllers/hooks/useCartHybrid';
import { useEffect, useState, useRef } from 'react';
import { usePedidoModal } from './usePedidoModal';
import { useAuth } from '../../controllers/context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { IconX, IconShoppingCart, IconTrash, IconMinus, IconPlus, IconShoppingBag } from '@tabler/icons-react';

interface CartSidebarProps {
  open: boolean;
  onClose: () => void;
  refreshSignal?: number;
}

export function CartSidebar({ open, onClose, refreshSignal }: CartSidebarProps) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const loginDialogRef = useRef<HTMLDialogElement>(null);
  const [showLoginModal, setShowLoginModal] = useState(false);

  const { items, resumen, removeFromCart, clearCart, fetchCart, updateQuantity, loading } =
    useCartHybrid(!!user, refreshSignal);
  const { handleOpen, modal } = usePedidoModal(resumen || { total: 0, subtotal: 0, descuentos: 0 }, clearCart);

  useEffect(() => {
    if (open && refreshSignal !== undefined && user) {
      fetchCart();
    }
  }, [refreshSignal, open, user, fetchCart]);

  useEffect(() => {
    const dialog = loginDialogRef.current;
    if (!dialog) return;
    showLoginModal ? dialog.showModal() : dialog.close();
  }, [showLoginModal]);

  if (!open) return null;

  return (
    <>
      {/* Overlay con desenfoque suave */}
      <div 
        className="fixed inset-0 bg-[#4A3F39]/40 backdrop-blur-sm z-40 transition-opacity"
        onClick={onClose}
      />
      
      <aside className="fixed top-0 right-0 w-full max-w-[500px] h-full bg-[#FDF8F3] shadow-[-10px_0_30px_rgba(0,0,0,0.05)] z-50 flex flex-col animate-slideInRight font-sans text-[#4A3F39]">
        
        {/* Header Elegante */}
        <div className="flex justify-between items-center px-6 py-6 border-b border-[#E8E2DA] bg-white">
          <div className="flex items-center gap-3">
            <IconShoppingBag className="w-5 h-5 text-[#746964]" stroke={1.5} />
            <h2 className="text-sm uppercase tracking-[0.2em] font-sans text-[#746964]">Tu Selección</h2>
          </div>
          <button className="p-2 hover:bg-[#FDF8F3] rounded-full transition-all text-[#746964] cursor-pointer" onClick={onClose}>
            <IconX size={20} stroke={1.5} />
          </button>
        </div>

        {/* Lista de Productos */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {items.length === 0 ? (
            <div className="text-center py-20 space-y-4">
              <IconShoppingBag className="w-12 h-12 text-[#E8E2DA] mx-auto" stroke={1} />
              <p className="text-[#A6998F] text-xs uppercase tracking-widest font-sans italic">El carrito está vacío</p>
            </div>
          ) : (
            <ul className="space-y-4">
              {items.map(item => {
                const hasDiscount = Number(item.precioConDescuento) < Number(item.precioUnitario);
                const totalItem = Number(item.precioConDescuento) * item.cantidad;
                const totalOriginal = Number(item.precioUnitario) * item.cantidad;
                
                return (
                  <li key={item.id} className="group relative bg-white rounded-2xl p-3 border border-[#E8E2DA] transition-all hover:border-[#7C6E65]/30">
                    <div className="flex gap-4 items-center">
                      {item.imagenProducto && (
                        <div className="h-20 w-20 shrink-0 bg-[#FDF8F3] rounded-xl overflow-hidden border border-[#FDF8F3]">
                          <img src={`/uploads/${item.imagenProducto}`} alt={item.nombreProducto} className="h-full w-full object-cover mix-blend-multiply" />
                        </div>
                      )}
                      
                      <div className="flex-1 min-w-0 pr-6">
                        <h4 className="font-bold text-xs uppercase tracking-wider line-clamp-1">{item.nombreProducto}</h4>
                        <p className="text-[10px] text-[#A6998F] uppercase tracking-widest mt-0.5">Talla: {item.tamano}</p>

                        <div className="flex items-center gap-3 mt-3">
                          <div className="flex items-center border border-[#E8E2DA] rounded-lg bg-white overflow-hidden">
                            <button
                              className="px-2 py-1 hover:bg-[#FDF8F3] disabled:opacity-30 transition-colors"
                              disabled={loading || item.cantidad <= 1}
                              onClick={() => updateQuantity(item.idVariante, item.cantidad - 1)}
                            >
                              <IconMinus size={12} />
                            </button>
                            <span className="w-8 text-center text-[11px] font-bold border-x border-[#E8E2DA]">{item.cantidad}</span>
                            <button
                              className="px-2 py-1 hover:bg-[#FDF8F3] disabled:opacity-30 transition-colors"
                              disabled={loading}
                              onClick={() => updateQuantity(item.idVariante, item.cantidad + 1)}
                            >
                              <IconPlus size={12} />
                            </button>
                          </div>
                          
                          <div className="flex flex-col items-end flex-1">
                            {hasDiscount && (
                              <span className="line-through text-[#A6998F] text-[9px]">S/. {totalOriginal.toFixed(2)}</span>
                            )}
                            <span className="text-xs font-bold text-[#7C6E65]">S/. {totalItem.toFixed(2)}</span>
                          </div>
                        </div>
                      </div>

                      <button 
                        className="absolute top-2 right-2 p-1.5 opacity-0 group-hover:opacity-100 text-[#A6998F] hover:text-red-400 transition-all" 
                        onClick={() => removeFromCart(item.idVariante)} 
                      >
                        <IconTrash size={14} stroke={1.5} />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Resumen de Pago */}
        <div className="bg-white border-t border-[#E8E2DA] p-6 space-y-6">
          {resumen && (
            <div className="space-y-3">
              <div className="flex justify-between text-[14px] uppercase tracking-widest text-[#A6998F]">
                <span>Subtotal</span>
                <span className="font-sans text-[#4A3F39]">S/. {Number(resumen.subtotal).toFixed(2)}</span>
              </div>
              {Number(resumen.descuentos) > 0 && (
                <div className="flex justify-between text-[14px] uppercase tracking-widest text-green-600">
                  <span>Descuentos Especiales</span>
                  <span className="font-sans">-S/. {Number(resumen.descuentos).toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between items-baseline pt-4 border-t border-[#FDF8F3]">
                <span className="text-[14px] uppercase tracking-[0.1em] font-sans text-[#7C6E65]">Total Estimado</span>
                <span className="text-2xl font-light italic">S/. {Number(resumen.total).toFixed(2)}</span>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <button 
              className="py-4 text-[104x] uppercase tracking-[0.1em] font-sans text-[#A6998F] hover:text-[#7C6E65] 
              transition-colors border border-[#E8E2DA] rounded-2xl cursor-pointer" 
              onClick={clearCart}
            >
              Vaciar
            </button>
            <button
              className="py-4 bg-[#7C6E65] text-[#FDF8F3] rounded-2xl text-[14px] uppercase tracking-[0.1em] 
              font-sans shadow-lg hover:bg-[#5F544D] transition-all disabled:opacity-50 cursor-pointer"
              disabled={items.length === 0}
              onClick={() => user ? handleOpen() : setShowLoginModal(true)}
            >
              Procesar
            </button>
          </div>
        </div>
      </aside>

      {modal}

      {/* Modal de Login Estilizado */}
      <dialog ref={loginDialogRef} className="rounded-[32px] shadow-2xl m-auto p-0 max-w-sm w-full backdrop:bg-[#4A3F39]/60 overflow-hidden animate-fadeIn">
        <div className="bg-white p-8 text-center space-y-6">
          <div className="w-16 h-16 bg-[#FDF8F3] rounded-full flex items-center justify-center mx-auto border border-[#E8E2DA]">
            <IconShoppingCart className="w-8 h-8 text-[#7C6E65]" stroke={1} />
          </div>
          <div className="space-y-2">
            <h3 className="text-xl font-light italic">Casi listo...</h3>
            <p className="text-sm text-[#A6998F] leading-relaxed">
              Para asegurar que tu pedido llegue a las manos correctas, por favor inicia sesión.
            </p>
          </div>
          <div className="flex flex-col gap-3">
            <button 
              className="w-full py-4 bg-[#7C6E65] text-[#FDF8F3] rounded-2xl text-[10px] uppercase tracking-[0.2em] font-bold shadow-md" 
              onClick={() => navigate('/auth/login')}
            >
              Iniciar sesión
            </button>
            <button 
              className="w-full py-4 text-[10px] uppercase tracking-[0.2em] font-bold text-[#A6998F]" 
              onClick={() => setShowLoginModal(false)}
            >
              Tal vez luego
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}