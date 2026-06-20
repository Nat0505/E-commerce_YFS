import pool from '../../config/db.js';

/**
 * Llama al Stored Procedure sp_kardex y retorna los movimientos con saldo acumulado.
 */
export const getKardex = async (req, res) => {
  try {
    const { idVariante = null, fechaInicio = null, fechaFin = null } = req.query;
    const idVar = idVariante ? parseInt(idVariante, 10) : null;

    const [rows] = await pool.query(
      'CALL sp_kardex(?, ?, ?)',
      [idVar, fechaInicio || null, fechaFin || null]
    );

    // MySQL CALL devuelve [resultSet[], OkPacket] — tomamos el primer elemento
    // y eliminamos la columna auxiliar _v que usa el SP para el saldo corrido
    const movimientos = rows[0].map(({ _v, ...rest }) => rest);

    res.json({ ok: true, data: movimientos });
  } catch (error) {
    console.error('[kardex.controller] getKardex:', error);
    res.status(500).json({ ok: false, message: 'Error al obtener el kardex' });
  }
};

/**
 * GET /api/kardex/variantes
 * Devuelve todas las variantes activas para poblar el selector de filtro.
 */
export const getVariantesParaFiltro = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT
        vp.id,
        CONCAT(p.nombre, ' — ', vp.tamano) AS label,
        p.nombre  AS producto,
        vp.tamano,
        vp.stock
      FROM variantes_producto vp
      JOIN productos p ON vp.id_producto = p.id
      WHERE vp.activo = TRUE AND p.activo = TRUE
      ORDER BY p.nombre, vp.tamano
    `);
    res.json({ ok: true, data: rows });
  } catch (error) {
    console.error('[kardex.controller] getVariantesParaFiltro:', error);
    res.status(500).json({ ok: false, message: 'Error al obtener variantes' });
  }
};
