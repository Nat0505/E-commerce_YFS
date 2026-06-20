import * as promocionesRepository from './promociones.repository.js';
import * as productosRepository from '../productos/productos.repository.js';

export const eliminarPromocion = async (id) => {
  const promocion = await promocionesRepository.findById(id);
  if (!promocion) {
    throw new Error('Promoción no encontrada');
  }
  await promocionesRepository.deleteById(id);
  return { message: 'Promoción eliminada correctamente' };
};

export const listarPromociones = async () => {
  const promos = await promocionesRepository.findAll();
  const promosWithProductos = await Promise.all(
    promos.map(async (promo) => {
      const productos = await promocionesRepository.findProductosByPromocion(promo.id);
      return { ...promo, productos };
    })
  );
  return promosWithProductos;
};

export const listarPromocionesVigentes = () => {
  return promocionesRepository.findVigentes();
};

export const obtenerPromocionPorId = (id) => {
  return promocionesRepository.findById(id);
};

export const crearPromocion = async (data) => {
  if (!['porcentaje', 'precio_fijo'].includes(data.tipo)) {
    throw new Error('El tipo debe ser "porcentaje" o "precio_fijo"');
  }

  const valor = parseFloat(data.valor);
  if (valor <= 0) {
    throw new Error('El valor debe ser mayor a 0');
  }

  if (data.tipo === 'porcentaje' && valor > 100) {
    throw new Error('El porcentaje no puede ser mayor a 100');
  }

  const fechaInicio = new Date(data.fechaInicio);
  const fechaFin = new Date(data.fechaFin);

  if (fechaFin < fechaInicio) {
    throw new Error('La fecha de fin debe ser posterior a la fecha de inicio');
  }

  const promocionData = {
    nombre: data.nombre,
    tipo: data.tipo,
    valor: valor,
    fechaInicio: data.fechaInicio,
    fechaFin: data.fechaFin
  };

  const insertId = await promocionesRepository.create(promocionData);
  
  // Si se proporcionaron productos, asociarlos
  if (data.productos && Array.isArray(data.productos) && data.productos.length > 0) {
    for (const idProducto of data.productos) {
      await promocionesRepository.addProductoToPromocion(insertId, idProducto);
    }
  }

  return {
    id: insertId,
    ...promocionData,
    activo: true
  };
};

export const actualizarPromocion = async (id, data) => {
  const promocion = await promocionesRepository.findById(id);
  
  if (!promocion) {
    throw new Error('Promoción no encontrada');
  }

  if (data.tipo && !['porcentaje', 'precio_fijo'].includes(data.tipo)) {
    throw new Error('El tipo debe ser "porcentaje" o "precio_fijo"');
  }

  if (data.valor) {
    const valor = parseFloat(data.valor);
    if (valor <= 0) {
      throw new Error('El valor debe ser mayor a 0');
    }
    if ((data.tipo || promocion.tipo) === 'porcentaje' && valor > 100) {
      throw new Error('El porcentaje no puede ser mayor a 100');
    }
  }

  if (data.fechaInicio && data.fechaFin) {
    const fechaInicio = new Date(data.fechaInicio);
    const fechaFin = new Date(data.fechaFin);
    if (fechaFin < fechaInicio) {
      throw new Error('La fecha de fin debe ser posterior a la fecha de inicio');
    }
  }

  const promocionData = {
    nombre: data.nombre || promocion.nombre,
    tipo: data.tipo || promocion.tipo,
    valor: data.valor ? parseFloat(data.valor) : promocion.valor,
    fechaInicio: data.fechaInicio || promocion.fechaInicio,
    fechaFin: data.fechaFin || promocion.fechaFin
  };

  await promocionesRepository.update(id, promocionData);

  return {
    id: parseInt(id),
    ...promocionData,
    activo: promocion.activo
  };
};

export const desactivarPromocion = async (id) => {
  const promocion = await promocionesRepository.findById(id);
  
  if (!promocion) {
    throw new Error('Promoción no encontrada');
  }

  await promocionesRepository.clearProductosFromPromocion(id);
  await promocionesRepository.updateActivo(id, false);
  return { message: 'Promoción desactivada correctamente y productos limpiados' };
};

export const activarPromocion = async (id) => {
  const promocion = await promocionesRepository.findById(id);
  
  if (!promocion) {
    throw new Error('Promoción no encontrada');
  }

  await promocionesRepository.updateActivo(id, true);
  return { message: 'Promoción activada correctamente' };
};

// Gestión de productos en promociones
export const obtenerProductosDePromocion = async (id) => {
  const promocion = await promocionesRepository.findById(id);
  
  if (!promocion) {
    throw new Error('Promoción no encontrada');
  }

  return promocionesRepository.findProductosByPromocion(id);
};

export const agregarProductoAPromocion = async (idPromocion, idProducto) => {
  const promocion = await promocionesRepository.findById(idPromocion);
  if (!promocion) {
    throw new Error('Promoción no encontrada');
  }

  const producto = await productosRepository.findById(idProducto);
  if (!producto) {
    throw new Error('Producto no encontrado');
  }

  try {
    await promocionesRepository.addProductoToPromocion(idPromocion, idProducto);
    return { message: 'Producto agregado a la promoción correctamente' };
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      throw new Error('Este producto ya está asociado a la promoción');
    }
    throw error;
  }
};

export const quitarProductoDePromocion = async (idPromocion, idProducto) => {
  const promocion = await promocionesRepository.findById(idPromocion);
  if (!promocion) {
    throw new Error('Promoción no encontrada');
  }

  const affectedRows = await promocionesRepository.removeProductoFromPromocion(idPromocion, idProducto);
  
  if (affectedRows === 0) {
    throw new Error('El producto no está asociado a esta promoción');
  }

  return { message: 'Producto removido de la promoción correctamente' };
};

export const calcularPrecioConPromocion = (precioOriginal, promocion) => {
  if (promocion.tipo === 'porcentaje') {
    const descuento = (precioOriginal * promocion.valor) / 100;
    return precioOriginal - descuento;
  } else if (promocion.tipo === 'precio_fijo') {
    return promocion.valor;
  }
  return precioOriginal;
};
