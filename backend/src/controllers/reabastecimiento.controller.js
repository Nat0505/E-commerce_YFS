import * as service from '../services/reabastecimiento.service.js';

export const registrar = async (req, res, next) => {
  try {
    const idUsuario = req.usuario?.id ?? null;
    const id = await service.registrarReabastecimiento(req.body, idUsuario);
    res.status(201).json({ id, message: 'Stock reabastecido correctamente' });
  } catch (error) {
    if (error.message.includes('incompleto') || error.message.includes('debe') || error.message.includes('mayor')) {
      return res.status(400).json({ message: error.message });
    }
    next(error);
  }
};

export const listar = async (req, res, next) => {
  try {
    const registros = await service.listarReabastecimientos();
    res.json(registros);
  } catch (error) {
    next(error);
  }
};
