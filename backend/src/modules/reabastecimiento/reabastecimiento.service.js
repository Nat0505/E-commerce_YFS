import * as repo from './reabastecimiento.repository.js';
import * as variantesRepo from '../variantes/variantes.repository.js';

export const registrarReabastecimiento = async (data, idUsuario) => {
  const { proveedor, lineas } = data;

  if (!proveedor?.nombre || !proveedor?.ruc || !proveedor?.correo)
    throw new Error('Datos del proveedor incompletos');
  if (!Array.isArray(lineas) || lineas.length === 0)
    throw new Error('Debe incluir al menos una línea de producto');

  for (const l of lineas) {
    if (!l.idVariante || !l.cantidad || l.cantidad <= 0)
      throw new Error('Cada línea debe tener idVariante y cantidad > 0');
    if (!l.precioUnitario || l.precioUnitario <= 0)
      throw new Error('El precio unitario debe ser mayor a 0');
  }

  // Reutilizar proveedor si ya existe por RUC, si no, crearlo
  let idProveedor = null;
  const existente = await repo.findProveedorByRuc(proveedor.ruc);
  if (existente) {
    idProveedor = existente.id;
  } else {
    idProveedor = await repo.createProveedor(proveedor);
  }

  // Crear cabecera
  const idReabastecimiento = await repo.createReabastecimiento(idProveedor, idUsuario);

  // Crear detalles e incrementar stock por cada línea
  for (const l of lineas) {
    await repo.createDetalle(idReabastecimiento, l.idVariante, l.cantidad, l.precioUnitario);
    await variantesRepo.incrementStock(l.idVariante, l.cantidad);
  }

  return idReabastecimiento;
};

export const listarReabastecimientos = async () => {
  const registros = await repo.findAll();
  // Para cada registro, traer sus detalles
  const resultado = await Promise.all(
    registros.map(async (r) => {
      const lineas = await repo.findDetallesByReabastecimiento(r.id);
      return { ...r, lineas };
    })
  );
  return resultado;
};
