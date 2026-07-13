import { useEffect, useRef, useState } from 'react';
import { usePromotions } from '../../controllers/hooks/usePromotions';
import type { Producto } from '../../models/product';
import type { VarianteProducto } from '../../models/variant';
import { IconX, IconShoppingCart, IconRuler, IconDiscount, IconSparkles } from '@tabler/icons-react';

interface ProductModalProps {
  open: boolean;
  onClose: () => void;
  producto: Producto | null;
  variantes: VarianteProducto[];
  onAddToCart?: (data: { producto: Producto; variante: VarianteProducto; idPromocion?: number }) => void;
}

export function ProductModal({ open, onClose, producto, variantes, onAddToCart }: ProductModalProps) {
  const { promotions } = usePromotions();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [selectedVar, setSelectedVar] = useState<VarianteProducto | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const handleClose = () => onClose();
    dialog.addEventListener('close', handleClose);
    if (open && !dialog.open) { dialog.showModal(); }
    else if (!open && dialog.open) { dialog.close(); }
    return () => dialog.removeEventListener('close', handleClose);
  }, [open, onClose]);

  useEffect(() => {
    setSelectedVar(variantes.length > 0 ? variantes[0] : null);
  }, [producto, variantes]);

  if (!producto) return null;

  // Buscar promoción activa vigente para este producto
  const now = new Date();
  const promoForProduct = promotions.find(promo => {
    if (!promo.activo) return false;
    const start = new Date(promo.fechaInicio);
    const end = new Date(promo.fechaFin);
    if (now < start || now > end) return false;
    return promo.productos?.some(p => Number(p.idProducto) === Number(producto.id));
  });

  const precioVenta = Number(producto.precioVenta);
  const promoPrice = promoForProduct
    ? promoForProduct.tipo === 'porcentaje'
      ? precioVenta * (1 - Number(promoForProduct.valor) / 100)
      : Number(promoForProduct.valor)
    : null;

  return (
    <dialog ref={dialogRef} className="rounded-[2.5rem] shadow-2xl m-auto p-0 max-w-4xl w-full backdrop:bg-[#2C1E12]/30 border-0 overflow-hidden bg-[#FDFBF7]">
      <div className="bg-[#FDFBF7] text-[#4A3728]">
        
        {/* Cabecera Estetizada */}
        <div className="relative border-b border-[#E6D5B8]/60 p-6 md:p-8 bg-white flex justify-between items-center">
          <div>
            <h2 className="text-3xl font-sans text-[#8D775F] uppercase tracking-widest">{producto.nombre}</h2>
            <p className="text-[12px] text-[#A89276] uppercase tracking-[0.15em] font-sans mt-2">Detalle de Prenda</p>
          </div>
          <button
            type="button"
            className="p-2 text-[#A89276] hover:text-[#4A3728] bg-[#FDFBF7] border border-[#E6D5B8] rounded-full transition-colors"
            onClick={onClose}
            aria-label="Cerrar modal"
          >
            <IconX className="w-5 h-5" />
          </button>
        </div>

        <div className="flex flex-col md:flex-row">
          {/* Contenedor de Imagen */}
          <div className="md:w-2/5 bg-white p-8 border-r border-[#E6D5B8]/30 flex items-center justify-center min-h-[300px] md:min-h-[400px]">
            {producto.imagen ? (
              <img 
                src={`/uploads/${producto.imagen}`} 
                alt={producto.nombre}
                className="max-h-80 w-full object-contain mix-blend-multiply transition-transform hover:scale-105 duration-300" 
              />
            ) : (
              <div className="text-[#C0A080]/50 text-center">
                <IconSparkles className="w-12 h-12 mx-auto mb-2" stroke={1} />
                <p className="text-xs uppercase tracking-wider font-serif italic">Esencia Yanet Fashion</p>
              </div>
            )}
          </div>

          {/* Información del Producto */}
          <div className="md:w-3/5 p-8 md:p-10 flex flex-col justify-between space-y-6">
            
            {/* Descripción */}
            {producto.descripcion && (
              <div className="bg-white/60 rounded-2xl p-4 border border-[#E6D5B8]/40 shadow-inner">
                <p className="text-sm text-[#4A3728]/90 font-sans leading-relaxed italic">
                  "{producto.descripcion}"
                </p>
              </div>
            )}

            {/* Bloque de Precio y Promoción */}
            <div className="p-6 bg-[#FAF3E0]/40 rounded-2xl border border-[#E6D5B8] transition-all">
              {promoForProduct ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-[#8D775F] font-bold">
                    <IconDiscount className="w-4 h-4" stroke={1.5} />
                    <span className="text-[10px] uppercase tracking-widest">Beneficio Exclusivo</span>
                  </div>
                  <div className="flex items-baseline gap-3">
                    <span className="line-through text-[#A89276] text-sm font-mono">S/. {precioVenta.toFixed(2)}</span>
                    <span className="text-4xl font-serif font-bold text-[#4A3728]">S/. {promoPrice!.toFixed(2)}</span>
                  </div>
                  <div className="inline-flex items-center gap-1.5 bg-[#FAF3E0] text-[#8D775F] px-3.5 py-1.5 rounded-full font-serif text-xs italic border border-[#E6D5B8]">
                    <IconSparkles className="w-3 h-3" /> {promoForProduct.nombre}
                  </div>
                </div>
              ) : (
                <div>
                  <span className="text-[#A89276] text-[12px] uppercase tracking-widest block mb-1 font-sans">Valor de Prenda</span>
                  <span className="text-4xl font-sans text-[#8D775F]">S/. {precioVenta.toFixed(2)}</span>
                </div>
              )}  
            </div>

            {/* Tallas */}
            <div className="space-y-3">
              <label className="flex items-center gap-2 text-xs uppercase tracking-widest font-sans text-[#A89276]">
                <IconRuler className="w-4 h-4 text-[#8D775F]" stroke={1} />
                Selecciona tu medida:
              </label>
              <div className="grid grid-cols-4 gap-3">
                {variantes.map((v) => (
                  <button 
                    key={v.id} 
                    type="button" 
                    onClick={() => setSelectedVar(v)}
                    disabled={!v.activo}
                    className={`py-3 rounded-xl font-sans transition-all border text-sm relative ${
                      selectedVar?.id === v.id
                        ? 'bg-[#4A3728] text-[#FDFBF7] border-[#4A3728] shadow-md scale-[1.03]'
                        : v.activo
                        ? 'bg-white text-[#4A3728] border-[#E6D5B8] hover:border-[#8D775F] hover:text-[#8D775F]'
                        : 'bg-[#FAF3E0]/30 text-[#A89276]/40 border-[#E6D5B8]/20 cursor-not-allowed line-through'
                    }`}
                  >
                    {v.tamano}
                    {!v.activo && <div className="text-[8px] font-sans tracking-tighter mt-0.5 uppercase opacity-60">Agotado</div>}
                  </button>
                ))}
              </div>
            </div>

            {/* Panel de Botones Finales */}
            <div className="flex gap-4 pt-4 border-t border-[#E6D5B8]/40">
              <button 
                type="button" 
                onClick={onClose}
                className="w-1/3 py-4 bg-white text-[#A89276] hover:text-[#4A3728] rounded-xl border border-[#E6D5B8] transition-colors text-xs uppercase tracking-widest font-bold"
              >
                Volver
              </button>
              <button 
                type="button"
                className="w-2/3 py-4 bg-[#8D775F] hover:bg-[#4A3728] text-[#FDFBF7] rounded-xl font-sans uppercase tracking-[0.2em] text-xs transition-all shadow-md disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                disabled={!selectedVar || !selectedVar.activo}
                onClick={() => {
                  if (selectedVar && producto) {
                    onAddToCart?.({ producto, variante: selectedVar, idPromocion: promoForProduct?.id });
                  }
                }}
              >
                <IconShoppingCart className="w-4 h-4" stroke={1.5} />
                Añadir al carrito
              </button>
            </div>

          </div>
        </div>

      </div>
    </dialog>
  );
}