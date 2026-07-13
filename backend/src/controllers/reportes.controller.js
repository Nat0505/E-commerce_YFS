import * as repo from '../models/reportes.model.js';

// Formatea un valor Date de MySQL a string legible en hora Lima (UTC-5)
const formatFecha = (v, soloFecha = false) => {
  if (!v) return '';
  const d = v instanceof Date ? v : new Date(v);
  if (isNaN(d.getTime())) return String(v);
  const opts = soloFecha
    ? { timeZone: 'America/Lima', year: 'numeric', month: '2-digit', day: '2-digit' }
    : { timeZone: 'America/Lima', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false };
  return new Intl.DateTimeFormat('es-PE', opts).format(d);
};

// Campos que son solo fecha (DATE) vs fecha+hora (DATETIME)
const CAMPOS_SOLO_FECHA = ['fecha', 'fecha_inicio', 'fecha_fin'];
const CAMPOS_FECHA_HORA = ['primerPedido', 'ultimoPedido'];

// Serializa un array de rows normalizando fechas para JSON o CSV
const serializarRows = (data) =>
  data.map(row => {
    const nuevo = {};
    for (const [k, v] of Object.entries(row)) {
      if (v instanceof Date) {
        const soloFecha = CAMPOS_SOLO_FECHA.includes(k);
        nuevo[k] = formatFecha(v, soloFecha);
      } else {
        nuevo[k] = v ?? '';
      }
    }
    return nuevo;
  });

// Convierte array de objetos a CSV
const toCSV = (data) => {
  if (!data.length) return '';
  const headers = Object.keys(data[0]).join(',');
  const rows = data.map(row =>
    Object.values(row).map(v => {
      const str = String(v ?? '');
      return str.includes(',') || str.includes('"') || str.includes('\n')
        ? `"${str.replace(/"/g, '""')}"` : str;
    }).join(',')
  );
  return [headers, ...rows].join('\n');
};

export const getResumen = async (req, res, next) => {
  try {
    res.json(await repo.resumenGeneral());
  } catch (e) { next(e); }
};

export const reporteVentas = async (req, res, next) => {
  try {
    const { inicio, fin, formato } = req.query;
    const fechaInicio = inicio || new Date(new Date().setDate(1)).toISOString().split('T')[0];
    const fechaFin    = fin    || new Date().toISOString().split('T')[0];
    const raw  = await repo.ventasPorPeriodo(fechaInicio, fechaFin);
    const data = serializarRows(raw);
    if (formato === 'csv') {
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename=reporte_ventas_${fechaInicio}_${fechaFin}.csv`);
      return res.send('\uFEFF' + toCSV(data));
    }
    res.json({ data, fechaInicio, fechaFin });
  } catch (e) { next(e); }
};

export const reporteProductos = async (req, res, next) => {
  try {
    const { inicio, fin, formato } = req.query;
    const fechaInicio = inicio || new Date(new Date().setDate(1)).toISOString().split('T')[0];
    const fechaFin    = fin    || new Date().toISOString().split('T')[0];
    const raw  = await repo.productosMasVendidos(fechaInicio, fechaFin);
    const data = serializarRows(raw);
    if (formato === 'csv') {
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename=reporte_productos_${fechaInicio}_${fechaFin}.csv`);
      return res.send('\uFEFF' + toCSV(data));
    }
    res.json({ data, fechaInicio, fechaFin });
  } catch (e) { next(e); }
};

export const reporteClientes = async (req, res, next) => {
  try {
    const { inicio, fin, formato } = req.query;
    const fechaInicio = inicio || new Date(new Date().setDate(1)).toISOString().split('T')[0];
    const fechaFin    = fin    || new Date().toISOString().split('T')[0];
    const raw  = await repo.clientesTop(fechaInicio, fechaFin);
    const data = serializarRows(raw);
    if (formato === 'csv') {
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename=reporte_clientes_${fechaInicio}_${fechaFin}.csv`);
      return res.send('\uFEFF' + toCSV(data));
    }
    res.json({ data, fechaInicio, fechaFin });
  } catch (e) { next(e); }
};

export const reporteStock = async (req, res, next) => {
  try {
    const { formato } = req.query;
    const raw  = await repo.stockActual();
    const data = serializarRows(raw);
    if (formato === 'csv') {
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename=reporte_stock.csv');
      return res.send('\uFEFF' + toCSV(data));
    }
    res.json({ data });
  } catch (e) { next(e); }
};
