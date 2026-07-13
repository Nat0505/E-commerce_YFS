import { useEffect, useState } from "react";
import { useDocumentTitle } from "../../controllers/hooks/useDocumentTitle";
import { useCatalog } from "../../controllers/hooks/useCatalog";
import { useVariant } from "../../controllers/hooks/useVariant";
import { usePromotions } from "../../controllers/hooks/usePromotions";
import { ProductModal } from "../components/ProductModal";
import { useCartHybrid } from "../../controllers/hooks/useCartHybrid";
import { useAuth } from "../../controllers/context/AuthContext";
import type { Producto } from "../../models/product";
import { IconShirt, IconShoppingBag, IconSearch, IconCheck } from '@tabler/icons-react';

type ProductCardHomeProps = {
  producto: Producto;
  onOpenModal: (prod: Producto, vars: any[]) => void;
};

const ProductCardHome = ({ producto, onOpenModal }: ProductCardHomeProps) => {
  const { variants, loading } = useVariant(producto.id);
  const { promotions } = usePromotions();
  const activeVariants = variants.filter(v => v.activo);

  const now = new Date();
  const promoForProduct = promotions.find(promo => {
    if (!promo.activo) return false;
    const start = new Date(promo.fechaInicio);
    const end = new Date(promo.fechaFin);
    if (now < start || now > end) return false;
    return promo.productos?.some(p => Number(p.idProducto) === Number(producto.id));
  });

  const precioBase = Number(producto.precioVenta);
  const precioConPromo = promoForProduct
    ? promoForProduct.tipo === 'porcentaje'
      ? precioBase * (1 - Number(promoForProduct.valor) / 100)
      : Number(promoForProduct.valor)
    : null;
  const hasPromo = !!promoForProduct;

  return (
    <div
      className="group bg-white overflow-hidden transition-all duration-500 cursor-pointer"
      onClick={() => onOpenModal(producto, variants)}
    >
      <div className="relative aspect-[4/5] bg-[#F9F6F2] overflow-hidden flex items-center justify-center">
        {producto.imagen ? (
          <img
            src={`/uploads/${producto.imagen}`}
            alt={producto.nombre}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <IconShirt className="w-16 h-16 text-[#E8E2DA] stroke-[1]" />
        )}
        
        {hasPromo && (
          <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full border border-[#E8E2DA]">
            <span className="text-[9px] uppercase tracking-[0.2em] font-bold text-[#7C6E65]">Oferta</span>
          </div>
        )}

        <div className="absolute inset-0 bg-[#4A3F39]/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      </div>

      <div className="py-4 space-y-1">
        <h3 className="text-[11px] uppercase tracking-[0.15em] font-bold text-[#4A3F39] line-clamp-1 group-hover:text-[#7C6E65] transition-colors">
          {producto.nombre}
        </h3>
        <div className="flex items-center gap-2">
          {hasPromo ? (
            <>
              <span className="text-sm font-light text-[#7C6E65]">S/. {precioConPromo!.toFixed(2)}</span>
              <span className="text-[10px] line-through text-[#A6998F]">S/. {precioBase.toFixed(2)}</span>
            </>
          ) : (
            <span className="text-sm font-light text-[#4A3F39]">S/. {precioBase.toFixed(2)}</span>
          )}
        </div>
        <p className="text-[9px] text-[#A6998F] uppercase tracking-widest">
          {loading ? "..." : `${activeVariants.length} Tallas disponibles`}
        </p>
      </div>
    </div>
  );
};

const Home = () => {
  useDocumentTitle("Bienvenido a Yanet Fashion");
  const { catalog, loading} = useCatalog();
  const { promotions } = usePromotions();
  const { user } = useAuth();
  const { addToCart } = useCartHybrid(!!user);

  const [modalOpen, setModalOpen] = useState(false);
  const [modalProduct, setModalProduct] = useState<Producto | null>(null);
  const [modalVariants, setModalVariants] = useState<any[]>([]);
  const [addMsg, setAddMsg] = useState<string | null>(null);

  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [priceFilter, setPriceFilter] = useState(0);
  const [maxPriceAll, setMaxPriceAll] = useState(0);
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [filterPromocion, setFilterPromocion] = useState(false);
  const [productosConPromocion, setProductosConPromocion] = useState<Set<number>>(new Set());

  useEffect(() => {
    const now = new Date();
    const conPromo = new Set<number>();
    for (const promo of promotions) {
      if (!promo.activo) continue;
      const start = new Date(promo.fechaInicio);
      const end = new Date(promo.fechaFin);
      if (now < start || now > end) continue;
      for (const p of promo.productos || []) conPromo.add(p.idProducto);
    }
    setProductosConPromocion(conPromo);
  }, [promotions]);

  useEffect(() => {
    let maxPrecio = 0;
    catalog.forEach(({ productos }) => {
      productos.forEach(p => {
        if (Number(p.precioVenta) > maxPrecio) maxPrecio = Number(p.precioVenta);
      });
    });
    setMaxPriceAll(maxPrecio || 100);
    setPriceFilter(maxPrecio || 100);
  }, [catalog]);

  if (loading) return <div className="min-h-screen flex items-center justify-center text-[10px] uppercase tracking-[0.3em] text-[#A6998F] animate-pulse">Cargando Colección...</div>;

  const categorias = catalog.map(({ categoria }) => categoria);
  let catalogFiltrado = selectedCategory ? catalog.filter(c => String(c.categoria.id) === selectedCategory) : catalog;

  catalogFiltrado = catalogFiltrado.map(({ categoria, productos }) => {
    let filtrados = productos.filter(p => {
      const match = p.nombre.toLowerCase().includes(searchTerm.toLowerCase());
      return match && Number(p.precioVenta) <= priceFilter && (!filterPromocion || productosConPromocion.has(p.id));
    });
    filtrados.sort((a, b) => sortOrder === 'asc' ? Number(a.precioVenta) - Number(b.precioVenta) : Number(b.precioVenta) - Number(a.precioVenta));
    return { categoria, productos: filtrados };
  });

  return (
    <div className="max-w-8xl mx-auto px-6 py-5">
      
      {/* Header Editorial */}
      <header className="mb-10 text-center space-y-8">
        <h1 className="text-[32px] tracking-[0.1em] font-sans italic text-[#746964]">BIENVENIDOS A YANET FASHION, MIRA NUESTRO CATÁLOGO</h1>
      </header>

      <div className="mb-12 flex flex-col gap-8 border-y border-[#E8E2DA] py-8">
        <div className="flex flex-wrap justify-center gap-6">
          <button 
            onClick={() => setSelectedCategory(null)}
            className={`text-[16px] uppercase tracking-[0.2em] font-sans transition: all cursor-pointer transition-all duration-100 ${selectedCategory === null ? 'text-[#7C6E65] underline underline-offset-8' : 'text-[#A6998F] hover:text-[#4A3F39]'}`}
          >
            Todas
          </button>
          {categorias.map(cat => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(String(cat.id))}
              className={`text-[16px] uppercase tracking-[0.2em] font-sans transition-all cursor-pointer transition-all duration-100 ${selectedCategory === String(cat.id) ? 'text-[#7C6E65] underline underline-offset-8' : 'text-[#A6998F] hover:text-[#4A3F39]'}`}
            >
              {cat.categoria}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-6 px-4">
          <div className="relative w-full max-w-xs group">
            <IconSearch className="absolute left-0 top-1/2 -translate-y-1/2 text-[#A6998F] 
            group-focus-within:text-[#7C6E65] transition-colors" size={16} />
            <input
              type="text"
              placeholder="BUSCAR PRENDA DE..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full bg-transparent border-b border-[#E8E2DA] pl-8 py-2 text-[14px] tracking-widest 
              uppercase focus:outline-none focus:border-[#7C6E65] transition-colors"
            />
          </div>

          <div className="flex flex-wrap items-center gap-8">
            <div className="flex items-center gap-4">
              <span className="font-sans text-[14px] uppercase tracking-widest text-[#A6998F]">Precio Máx:</span>
              <input
                type="range"
                min={0}
                max={Math.ceil(maxPriceAll)}
                value={priceFilter}
                onChange={e => setPriceFilter(Number(e.target.value))}
                className="w-24 h-1 bg-[#E8E2DA] appearance-none cursor-pointer accent-[#7C6E65]"
              />
              <span className="text-[14px] font-sans text-[#7C6E65]">S/. {priceFilter.toFixed(0)}</span>
            </div>
            &nbsp;&nbsp;
            <select
              value={sortOrder}
              onChange={e => setSortOrder(e.target.value as 'asc' | 'desc')}
              className="bg-transparent text-[14px] tracking-widest font-sans text-[#7C6E65] focus:outline-none cursor-pointer"
            >
              <option value="asc">PRECIO: MENOR A MAYOR</option>
              <option value="desc">PRECIO: MAYOR A MENOR</option>
            </select>
            &nbsp;&nbsp;
            <label className="flex items-center gap-2 cursor-pointer group">
              <div className={`w-4 h-4 rounded-sm border transition-all flex items-center justify-center ${filterPromocion ? 'bg-[#7C6E65] border-[#7C6E65]' : 'border-[#E8E2DA]'}`}>
                {filterPromocion && <IconCheck size={12} className="text-white" />}
              </div>
              <input type="checkbox" className="hidden" checked={filterPromocion} onChange={e => setFilterPromocion(e.target.checked)} />
              <span className="text-[14px] font-sans uppercase tracking-widest text-[#A6998F] group-hover:text-[#4A3F39]">Solo Ofertas</span>
            </label>
          </div>
        </div>
      </div>

      {/* Grid de Productos */}
      <div className="space-y-20">
        {catalogFiltrado.map(({ categoria, productos }) => (
          productos.length > 0 && (
            <section key={categoria.id}>
              <div className="flex items-baseline gap-4 mb-8">
                <h2 className="text-[14px] uppercase tracking-[0.3em] font-sans text-[#746964]">{categoria.categoria}</h2>
                <span className="text-[14px] text-[#A6998F] font-sans">({productos.length} piezas)</span>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-8 gap-y-12">
                {productos.map(p => (
                  <ProductCardHome key={p.id} producto={p} onOpenModal={(prod, vars) => { setModalProduct(prod); setModalVariants(vars); setModalOpen(true); }} />
                ))}
              </div>
            </section>
          )
        ))}
      </div>

      {/* Modales y Notificaciones */}
      {modalProduct && (
        <ProductModal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          producto={modalProduct}
          variantes={modalVariants}
          onAddToCart={async (data) => {
            await addToCart({ ...data, idProducto: data.producto.id, idVariante: data.variante.id, cantidad: 1, precioUnitario: Number(data.producto.precioVenta), tamano: data.variante.tamano });
            setAddMsg('PIEZA AÑADIDA A LA BOLSA');
            setModalOpen(false);
            if ((window as any).setCartRefresh) (window as any).setCartRefresh((v: number) => v + 1);
            setTimeout(() => setAddMsg(null), 2500);
          }}
        />
      )}

      {addMsg && (
        <div className="fixed bottom-12 left-1/2 -translate-x-1/2 bg-[#4A3F39] text-white px-8 py-4 rounded-full shadow-2xl z-[100] text-[10px] uppercase tracking-[0.3em] font-bold animate-slideUp flex items-center gap-3">
          <IconShoppingBag size={16} stroke={0.1} />
          {addMsg}
        </div>
      )}
    </div>
  );
};

export default Home;