import pool from '../../config/db.js';

// ── Proveedores ──────────────────────────────────────────────────────────────
export const findProveedorByRuc = async (ruc) => {
  const [rows] = await pool.query('SELECT * FROM proveedores WHERE ruc = ?', [ruc]);
  return rows[0] || null;
};

export const createProveedor = async ({ nombre, ruc, correo }) => {
  const [result] = await pool.query(
    'INSERT INTO proveedores (nombre, ruc, correo) VALUES (?, ?, ?)',
    [nombre, ruc, correo]
  );
  return result.insertId;
};

// ── Reabastecimientos ────────────────────────────────────────────────────────
export const createReabastecimiento = async (idProveedor, idUsuario) => {
  const [result] = await pool.query(
    'INSERT INTO reabastecimientos (id_proveedor, id_usuario) VALUES (?, ?)',
    [idProveedor, idUsuario ?? null]
  );
  return result.insertId;
};

export const createDetalle = async (idReabastecimiento, idVariante, cantidad, precioUnitario) => {
  await pool.query(
    'INSERT INTO detalle_reabastecimiento (id_reabastecimiento, id_variante, cantidad, precio_unitario) VALUES (?, ?, ?, ?)',
    [idReabastecimiento, idVariante, cantidad, precioUnitario]
  );
};

export const findAll = async () => {
  const [rows] = await pool.query(`
    SELECT
      r.id,
      r.fecha,
      p.nombre  AS nombreProveedor,
      p.ruc,
      p.correo,
      u.nombre  AS nombreUsuario,
      u.apellidos AS apellidosUsuario
    FROM reabastecimientos r
    JOIN proveedores p ON r.id_proveedor = p.id
    LEFT JOIN usuarios u ON r.id_usuario = u.id
    ORDER BY r.fecha DESC
  `);
  return rows;
};

export const findDetallesByReabastecimiento = async (idReabastecimiento) => {
  const [rows] = await pool.query(`
    SELECT
      dr.id,
      dr.cantidad,
      dr.precio_unitario AS precioUnitario,
      v.tamano,
      pr.nombre AS nombreProducto
    FROM detalle_reabastecimiento dr
    JOIN variantes_producto v  ON dr.id_variante = v.id
    JOIN productos pr           ON v.id_producto  = pr.id
    WHERE dr.id_reabastecimiento = ?
  `, [idReabastecimiento]);
  return rows;
};
