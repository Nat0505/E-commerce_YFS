export type PromotionType = 'porcentaje' | 'precio_fijo';

export interface Promotion {
  id: number;
  nombre: string;
  tipo: PromotionType;
  valor: number;
  fechaInicio: string; // YYYY-MM-DD
  fechaFin: string;   // YYYY-MM-DD
  activo: boolean;
}

export interface PromotionProducto {
  id: number;
  idProducto: number;
  nombreProducto: string;
  precioVenta: number;
  imagen?: string;
  nombreCategoria?: string;
}

export interface PromotionWithProductos extends Promotion {
  productos: PromotionProducto[];
}
