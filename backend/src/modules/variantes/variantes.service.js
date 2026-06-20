import * as variantesRepository from './variantes.repository.js';
import * as productosRepository from '../productos/productos.repository.js';

export const listarVariantes = () => variantesRepository.findAll();
export const obtenerVariantePorId = (id) => variantesRepository.findById(id);
export const obtenerVariantesPorProducto = (idProducto) => variantesRepository.findByProducto(idProducto);

export const crearVariante = async (data) => {
  const producto = await productosRepository.findById(data.idProducto);
  if (!producto) throw new Error('El producto especificado no existe');

  if (data.stock !== undefined && (isNaN(data.stock) || parseInt(data.stock) < 0)) {
    throw new Error('El stock debe ser un número mayor o igual a 0');
  }

  const varianteData = {
    idProducto: data.idProducto,
    tamano: data.tamano,
    stock: data.stock !== undefined ? parseInt(data.stock) : 0,
  };

  const insertId = await variantesRepository.create(varianteData);
  return variantesRepository.findById(insertId);
};

export const actualizarVariante = async (id, data) => {
  const variante = await variantesRepository.findById(id);
  if (!variante) throw new Error('Variante no encontrada');

  if (data.idProducto) {
    const producto = await productosRepository.findById(data.idProducto);
    if (!producto) throw new Error('El producto especificado no existe');
  }

  if (data.stock !== undefined && (isNaN(data.stock) || parseInt(data.stock) < 0)) {
    throw new Error('El stock debe ser un número mayor o igual a 0');
  }

  const varianteData = {
    idProducto: data.idProducto || variante.idProducto,
    tamano: data.tamano || variante.tamano,
    stock: data.stock !== undefined ? parseInt(data.stock) : variante.stock,
  };

  await variantesRepository.update(id, varianteData);
  return { id: parseInt(id), ...varianteData, activo: variante.activo };
};

export const desactivarVariante = async (id) => {
  const variante = await variantesRepository.findById(id);
  if (!variante) throw new Error('Variante no encontrada');
  await variantesRepository.updateActivo(id, false);
  return { message: 'Variante desactivada correctamente' };
};

export const activarVariante = async (id) => {
  const variante = await variantesRepository.findById(id);
  if (!variante) throw new Error('Variante no encontrada');
  await variantesRepository.updateActivo(id, true);
  return { message: 'Variante activada correctamente' };
};

export const reabastecerStock = async (idVariante, cantidad) => {
  const variante = await variantesRepository.findById(idVariante);
  if (!variante) throw new Error('Variante no encontrada');
  if (!cantidad || parseInt(cantidad) <= 0) throw new Error('La cantidad debe ser mayor a 0');
  await variantesRepository.incrementStock(idVariante, parseInt(cantidad));
  return variantesRepository.findById(idVariante);
};
