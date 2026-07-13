import * as variantesService from '../services/variantes.service.js';

export const listarVariantes = async (req, res, next) => {
  try {
    res.json(await variantesService.listarVariantes());
  } catch (error) { next(error); }
};

export const obtenerVariantePorId = async (req, res, next) => {
  try {
    const variante = await variantesService.obtenerVariantePorId(req.params.id);
    if (!variante) return res.status(404).json({ message: 'Variante no encontrada' });
    res.json(variante);
  } catch (error) { next(error); }
};

export const obtenerVariantesPorProducto = async (req, res, next) => {
  try {
    res.json(await variantesService.obtenerVariantesPorProducto(req.params.idProducto));
  } catch (error) { next(error); }
};

export const crearVariante = async (req, res, next) => {
  try {
    const data = req.body;
    if (!data.idProducto || !data.tamano) {
      return res.status(400).json({ message: 'idProducto y tamano son requeridos' });
    }
    const nuevaVariante = await variantesService.crearVariante(data);
    res.status(201).json(nuevaVariante);
  } catch (error) {
    if (error.message.includes('producto') || error.message.includes('stock')) {
      return res.status(400).json({ message: error.message });
    }
    next(error);
  }
};

export const actualizarVariante = async (req, res, next) => {
  try {
    const varianteActualizada = await variantesService.actualizarVariante(req.params.id, req.body);
    res.json(varianteActualizada);
  } catch (error) {
    if (error.message.includes('no encontrada')) return res.status(404).json({ message: error.message });
    if (error.message.includes('producto') || error.message.includes('stock')) {
      return res.status(400).json({ message: error.message });
    }
    next(error);
  }
};

export const desactivarVariante = async (req, res, next) => {
  try {
    res.json(await variantesService.desactivarVariante(req.params.id));
  } catch (error) {
    if (error.message.includes('no encontrada')) return res.status(404).json({ message: error.message });
    next(error);
  }
};

export const activarVariante = async (req, res, next) => {
  try {
    res.json(await variantesService.activarVariante(req.params.id));
  } catch (error) {
    if (error.message.includes('no encontrada')) return res.status(404).json({ message: error.message });
    next(error);
  }
};

export const reabastecerStock = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { cantidad } = req.body;
    if (!cantidad) return res.status(400).json({ message: 'cantidad es requerida' });
    const variante = await variantesService.reabastecerStock(id, cantidad);
    res.json(variante);
  } catch (error) {
    if (error.message.includes('no encontrada') || error.message.includes('mayor')) {
      return res.status(400).json({ message: error.message });
    }
    next(error);
  }
};
