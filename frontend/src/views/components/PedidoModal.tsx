import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../controllers/context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useTarjetasSimuladas } from '../../controllers/hooks/useTarjetasSimuladas';
import type { OrderPayload } from '../../models/order';
import type { MetodoPago } from '../../models/metodo-pago';
import type { DeliveryZone } from '../../models/deliveryZone';
import { IconX, IconMapPin, IconHome, IconCreditCard, IconReceipt, IconDiscount, IconTruck, IconCash, IconShoppingCart, IconArrowRight } from '@tabler/icons-react';

interface PedidoModalProps {
  open: boolean;
  onClose: () => void;
  metodosPago: MetodoPago[];
  zonas: DeliveryZone[];
  onSubmit: (data: OrderPayload) => void;
  nombre: string;
  apellido: string;
  resumen: { total: number; subtotal: number; descuentos: number; };
}

export function PedidoModal({ open, onClose, metodosPago, zonas, onSubmit, nombre, apellido, resumen }: PedidoModalProps) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const loginDialogRef = useRef<HTMLDialogElement>(null);
  const [tipoEntrega, setTipoEntrega] = useState<'local' | 'domicilio'>('local');
  const [idZonaDelivery, setIdZonaDelivery] = useState<number | null>(null);
  const [direccion, setDireccion] = useState('');
  const [idMetodoPago, setIdMetodoPago] = useState<number | null>(null);
  const [datosTarjeta, setDatosTarjeta] = useState({ numero: '', nombreTitular: '', expiracion: '', cvv: '' });
  const [errorTarjeta, setErrorTarjeta] = useState<string | null>(null);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const { tarjetas } = useTarjetasSimuladas();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    
    const handleClose = () => onClose();
    dialog.addEventListener('close', handleClose);
    
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
    
    return () => dialog.removeEventListener('close', handleClose);
  }, [open, onClose]);

  useEffect(() => {
    const dialog = loginDialogRef.current;
    if (!dialog) return;
    showLoginModal ? dialog.showModal() : dialog.close();
  }, [showLoginModal]);

  const zonaSeleccionada = zonas.find(z => z.id === idZonaDelivery);
  const metodoPagoSeleccionado = metodosPago.find(m => m.id === idMetodoPago);
  const esTarjeta = metodoPagoSeleccionado?.metodo?.toLowerCase().includes('tarjeta') ?? false;
  const costoEnvio = tipoEntrega === 'domicilio' && zonaSeleccionada ? Number(zonaSeleccionada.costo) : 0;
  const precioFinal = resumen.total + costoEnvio;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorTarjeta(null);

    if (!user) {
      setShowLoginModal(true);
      return;
    }
    if (!idMetodoPago) return;

    let idTarjetaSimulada: number | undefined;
    if (esTarjeta) {
      const numeroLimpio = datosTarjeta.numero.replace(/\s+/g, '');
      const match = tarjetas.find(t =>
        t.numeroTarjeta.replace(/\s+/g, '') === numeroLimpio &&
        t.nombreTitular.toLowerCase().trim() === datosTarjeta.nombreTitular.toLowerCase().trim() &&
        t.fechaExpiracion === datosTarjeta.expiracion &&
        t.cvv === datosTarjeta.cvv
      );
      if (!match) {
        setErrorTarjeta('No se encontró una tarjeta registrada con esos datos. Verifica el número, titular, expiración y CVV.');
        return;
      }
      idTarjetaSimulada = match.id;
    }
    onSubmit({
      nombre,
      apellido,
      direccion: tipoEntrega === 'domicilio' ? direccion : 'Av. Aviación 5095, Galería Nuevo Polvos Rosados - Tienda 78 y 79 (frente a la estación Cabitos)',
      idZonaDelivery: tipoEntrega === 'domicilio' ? idZonaDelivery : null,
      idMetodoPago,
      datosTarjeta: esTarjeta ? datosTarjeta : undefined,
      idTarjetaSimulada,
    });
  };

  return (
    <>
      {/* Modal Principal de Compra */}
      <dialog ref={dialogRef} className="rounded-[2.5rem] shadow-2xl m-auto p-0 max-w-lg w-full backdrop:bg-[#2C1E12]/30 border-0 overflow-hidden bg-[#FDFBF7]">
        <div className="bg-[#FDFBF7] text-[#4A3728] font-sans">
          
          {/* Header Minimalista Aura Terra */}
          <div className="relative border-b border-[#E6D5B8]/60 p-6 bg-white flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#FAF3E0] flex items-center justify-center text-[#8D775F]">
                <IconShoppingCart size={20} stroke={1.5} />
              </div>
              <div>
                <h2 className="text-[20px] font-sans text-[#8D775F] uppercase tracking-widest">Tu Orden</h2>
                <p className="text-[14px] text-[#A89276] uppercase tracking-[0.15em] font-sans mt-0.5">Finalizar Compra</p>
              </div>
            </div>
            <button
              type="button"
              className="p-2 text-[#A89276] hover:text-[#4A3728] bg-[#FDFBF7] border border-[#E6D5B8] rounded-full transition-colors cursor-pointer"
              onClick={onClose}
            >
              <IconX className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-5 max-h-[75vh] overflow-y-auto">
            
            {/* Sección Tipo de Entrega */}
            <div className="space-y-2">
              <label className="flex items-center gap-1.5 text-[14px] uppercase tracking-widest font-sans text-[#A89276] ml-1">
                <IconTruck className="w-4 h-4 text-[#8D775F]" stroke={1.5} />
                Método de Entrega
              </label>
              <select 
                value={tipoEntrega} 
                onChange={e => setTipoEntrega(e.target.value as 'local' | 'domicilio')} 
                className="w-full px-5 py-3 bg-white border border-[#E6D5B8] rounded-xl focus:ring-1 focus:ring-[#8D775F] 
                outline-none text-sm text-[#4A3728] font-sans transition-all appearance-none cursor-pointer"
              >
                <option value="local">Recojo en (Callao)</option>
                <option value="domicilio">Envío Premium a domicilio</option>
              </select>
            </div>

            {/* Campos Dinámicos de Delivery */}
            {tipoEntrega === 'domicilio' && (
              <div className="bg-[#FAF3E0]/40 border border-[#E6D5B8]/60 rounded-2xl p-5 space-y-4 animate-fadeIn">
                <div className="space-y-2">
                  <label className="flex items-center gap-1.5 text-[14px] uppercase tracking-widest font-sans text-[#A89276] ml-1">
                    <IconMapPin className="w-3.5 h-3.5 text-[#8D775F]" stroke={1.5} />
                    Distrito de Destino
                  </label>
                  <select 
                    value={idZonaDelivery ?? ''} 
                    onChange={e => setIdZonaDelivery(Number(e.target.value))} 
                    className="w-full px-4 py-3 bg-white border border-[#E6D5B8] rounded-xl focus:ring-1 focus:ring-[#8D775F] 
                    outline-none font-sans text-xs text-[#4A3728] font-sans transition-all"
                    required
                  >
                    <option value="">Selecciona tu localidad</option>
                    {zonas.map(z => (
                      <option key={z.id} value={z.id}>
                        {z.distrito} (+ S/. {Number(z.costo).toFixed(2)})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="flex items-center gap-1.5 text-[14px] uppercase tracking-widest font-sans text-[#A89276] ml-1">
                    <IconHome className="w-3.5 h-3.5 text-[#8D775F]" stroke={1.5} />
                    Dirección Exacta
                  </label>
                  <input 
                    type="text" 
                    className="w-full px-4 py-3 bg-white border border-[#E6D5B8] rounded-xl focus:ring-1 focus:ring-[#8D775F] 
                    outline-none text-xs text-[#4A3728] transition-all placeholder-[#A89276]/40" 
                    value={direccion} 
                    onChange={e => setDireccion(e.target.value)} 
                    required 
                    placeholder="Calle, Residencial, Nro de Dpto o Referencias..."
                  />
                </div>
              </div>
            )}

            {/* Selección de Método de Pago */}
            <div className="space-y-2">
              <label className="flex items-center gap-1.5 text-[14px] uppercase tracking-widest font-sanstext-[#A89276] ml-1">
                <IconCash className="w-4 h-4 text-[#8D775F]" stroke={1.5} />
                Forma de Pago
              </label>
              <select
                value={idMetodoPago !== null ? String(idMetodoPago) : ''}
                onChange={e => {
                  const val = e.target.value;
                  setIdMetodoPago(val === '' ? null : Number(val));
                }}
                className="w-full px-4 py-3 bg-white border border-[#E6D5B8] rounded-xl focus:ring-1 focus:ring-[#8D775F] 
                outline-none text-sm text-[#4A3728] font-sans transition-all appearance-none cursor-pointer"
                required
              >
                <option value="">Selecciona una opción</option>
                {metodosPago.map(m => (
                  <option key={m.id} value={String(m.id)}>{m.metodo}</option>
                ))}
              </select>
            </div>

            {/* Pasarela Simulada de Tarjeta */}
            {esTarjeta && (
              <div className="bg-white border border-[#E6D5B8] rounded-2xl p-4 space-y-4 shadow-sm animate-fadeIn">
                <div className="flex items-center gap-2 border-b border-[#E6D5B8]/40 pb-2">
                  <IconCreditCard className="w-4 h-4 text-[#8D775F]" stroke={1.5} />
                  <span className="text-[14px] uppercase tracking-widest font-sans text-[#4A3728]">Información de Pago Encriptada</span>
                </div>
                
                {errorTarjeta && (
                  <div className="text-xs font-serif bg-orange-50/50 border border-orange-100 text-[#8D775F] p-3 rounded-xl flex items-center gap-2 animate-slideIn">
                    <IconX className="w-4 h-4 text-orange-400" />
                    <span>{errorTarjeta}</span>
                  </div>
                )}

                <div className="space-y-3">
                  <div>
                    <label className="block mb-1 text-[12px] uppercase tracking-widest font-sans text-[#A89276]">Número de Tarjeta</label>
                    <input 
                      type="text" 
                      className="w-full px-3 py-2.5 bg-[#FDFBF7] border border-[#E6D5B8] rounded-xl focus:ring-1 focus:ring-[#8D775F] outline-none text-xs font-mono tracking-widest text-[#4A3728]" 
                      value={datosTarjeta.numero} 
                      onChange={e => setDatosTarjeta({ ...datosTarjeta, numero: e.target.value })} 
                      placeholder="0000 0000 0000 0000"
                      maxLength={16}
                      required 
                    />
                  </div>

                  <div>
                    <label className="block mb-1 text-[12px] uppercase tracking-widest font-sans text-[#A89276]">Tarjetahabiente (Titular)</label>
                    <input 
                      type="text" 
                      className="w-full px-3 py-2.5 bg-[#FDFBF7] border border-[#E6D5B8] rounded-xl focus:ring-1 focus:ring-[#8D775F] outline-none text-xs uppercase tracking-wider text-[#4A3728]" 
                      value={datosTarjeta.nombreTitular} 
                      onChange={e => setDatosTarjeta({ ...datosTarjeta, nombreTitular: e.target.value })} 
                      placeholder="Como figura en el plástico"
                      required 
                    />
                  </div>

                  <div className="flex gap-3">
                    <div className="flex-1">
                      <label className="block mb-1 text-[14px] uppercase tracking-widest font-sans text-[#A89276]">Expiración</label>
                      <input 
                        type="text" 
                        className="w-full px-3 py-2.5 bg-[#FDFBF7] border border-[#E6D5B8] rounded-xl focus:ring-1 focus:ring-[#8D775F] outline-none text-xs font-mono text-center text-[#4A3728]" 
                        placeholder="MM/AA" 
                        value={datosTarjeta.expiracion} 
                        onChange={e => setDatosTarjeta({ ...datosTarjeta, expiracion: e.target.value })} 
                        maxLength={5}
                        required 
                      />
                    </div>
                    <div className="flex-1">
                      <label className="block mb-1 text-[14px] uppercase tracking-widest font-sans text-[#A89276]">Código CVV</label>
                      <input 
                        type="text" 
                        className="w-full px-3 py-2.5 bg-[#FDFBF7] border border-[#E6D5B8] rounded-xl focus:ring-1 focus:ring-[#8D775F] outline-none text-xs font-mono text-center text-[#4A3728]" 
                        value={datosTarjeta.cvv} 
                        onChange={e => setDatosTarjeta({ ...datosTarjeta, cvv: e.target.value })} 
                        placeholder="123"
                        maxLength={3}
                        required 
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Resumen Final de Costos */}
            <div className="bg-white border border-[#E6D5B8]/60 rounded-2xl p-4 space-y-2 shadow-inner">
              <div className="flex justify-between text-xs text-[#A89276]">
                <span className="flex items-center gap-1 font-sans">
                  <IconReceipt className="w-3.5 h-3.5" stroke={1.5} />
                  SUBTOTAL DE PRENDAS:
                </span>
                <span className="font-mono">S/. {resumen.subtotal.toFixed(2)}</span>
              </div>
              
              {Number(resumen.descuentos) > 0 && (
                <div className="flex justify-between text-xs text-[#8D775F] italic font-sans">
                  <span className="flex items-center gap-1">
                    <IconDiscount className="w-3.5 h-3.5" stroke={1.5} />
                    Descuento aplicado:
                  </span>
                  <span className="font-mono">-S/. {resumen.descuentos.toFixed(2)}</span>
                </div>
              )}
              
              <div className="flex justify-between text-xs text-[#A89276]">
                <span className="flex items-center gap-1 font-sans">
                  <IconTruck className="w-3.5 h-3.5" stroke={1.5} />
                  LOGÍSTICA DE ENVÍO:
                </span>
                <span className="font-sans italic">{costoEnvio === 0 ? 'Cortesía' : `S/. ${costoEnvio.toFixed(2)}`}</span>
              </div>
              
              <div className="flex justify-between font-serif text-lg pt-3 mt-2 border-t border-[#E6D5B8]/40 text-[#4A3728]">
                <span className="uppercase tracking-widest text-sm font-sans font-SANS text-[#A89276]">TOTAL NETO:</span>
                <span className="font-sans">S/. {precioFinal.toFixed(2)}</span>
              </div>
            </div>

            {/* Acciones del Formulario */}
            <div className="flex gap-3 pt-2">
              <button 
                type="button" 
                className="w-1/3 py-3.5 bg-white text-[#A89276] hover:text-[#4A3728] rounded-xl border border-[#E6D5B8] 
                transition-colors text-xs uppercase tracking-widest font-sans cursor-pointer" 
                onClick={onClose}
              >
                Atrás
              </button>
              <button 
                type="submit" 
                className="w-2/3 py-3.5 bg-[#4A3728] hover:bg-[#8D775F] text-[#FDFBF7] rounded-xl font-sans uppercase tracking-[0.2em] 
                text-xs transition-all shadow-md flex items-center justify-center gap-2 group cursor-pointer"
              >
                Confirmar Pedido
                <IconArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </form>
        </div>
      </dialog>

      {/* Modal Secundario de Forzar Autenticación */}
      <dialog ref={loginDialogRef} className="rounded-[2.5rem] shadow-2xl m-auto p-0 max-w-sm w-full backdrop:bg-[#2C1E12]/30 border-0 overflow-hidden bg-[#FDFBF7]">
        <div className="bg-[#FDFBF7] text-[#4A3728] font-sans text-center">
          <div className="bg-white p-6 border-b border-[#E6D5B8]/40">
            <h3 className="text-lg font-serif uppercase tracking-widest text-[#8D775F]">Identificación requerida</h3>
          </div>
          <div className="p-6 md:p-8 space-y-6">
            <p className="text-sm text-[#A89276] font-serif italic leading-relaxed">
              Para resguardar la seguridad de tus transacciones y registrar tu orden, necesitas acceder a tu cuenta Aura Terra.
            </p>
            <div className="flex gap-3">
              <button 
                type="button"
                className="w-1/2 py-3 bg-white text-[#A89276] rounded-xl border border-[#E6D5B8] text-xs uppercase tracking-widest font-bold transition-colors" 
                onClick={() => setShowLoginModal(false)}
              >
                Cancelar
              </button>
              <button 
                type="button"
                className="w-1/2 py-3 bg-[#4A3728] hover:bg-[#8D775F] text-[#FDFBF7] rounded-xl text-xs font-serif uppercase tracking-widest font-bold transition-colors shadow-md" 
                onClick={() => navigate('/auth/login')}
              >
                Ingresar
              </button>
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}