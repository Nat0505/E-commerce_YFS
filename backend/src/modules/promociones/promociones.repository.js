import pool from '../../config/db.js';

export const deleteById = async (id) => {
  await pool.query('DELETE FROM promociones_productos WHERE id_promocion = ?', [id]);
  const [result] = await pool.query('DELETE FROM promociones WHERE id = ?', [id]);
  return result.affectedRows;
};

export const findAll = async () => {
  const [rows] = await pool.query(`
    SELECT 
      id, 
      nombre, 
      tipo, 
      valor, 
      fecha_inicio as fechaInicio,
      fecha_fin as fechaFin,
      activo 
    FROM promociones
  `);
  return rows;
};

export const findById = async (id) => {
  const [rows] = await pool.query(`
    SELECT 
      id, 
      nombre, 
      tipo, 
      valor, 
      fecha_inicio as fechaInicio,
      fecha_fin as fechaFin,
      activo 
    FROM promociones 
    WHERE id = ?
  `, [id]);
  return rows[0] || null;
};

export const findVigentes = async () => {
  const [rows] = await pool.query(`
    SELECT 
      id, 
      nombre, 
      tipo, 
      valor, 
      fecha_inicio as fechaInicio,
      fecha_fin as fechaFin,
      activo 
    FROM promociones 
    WHERE activo = TRUE 
    AND fecha_inicio <= CURDATE() 
    AND fecha_fin >= CURDATE()
  `);
  return rows;
};

export const create = async (promocion) => {
  const { nombre, tipo, valor, fechaInicio, fechaFin } = promocion;

  const [result] = await pool.query(
    'INSERT INTO promociones (nombre, tipo, valor, fecha_inicio, fecha_fin, activo) VALUES (?, ?, ?, ?, ?, TRUE)',
    [nombre, tipo, valor, fechaInicio, fechaFin]
  );

  return result.insertId;
};

export const update = async (id, promocion) => {
  const { nombre, tipo, valor, fechaInicio, fechaFin } = promocion;
  
  const [result] = await pool.query(
    'UPDATE promociones SET nombre = ?, tipo = ?, valor = ?, fecha_inicio = ?, fecha_fin = ? WHERE id = ?',
    [nombre, tipo, valor, fechaInicio, fechaFin, id]
  );
  
  return result.affectedRows;
};

export const updateActivo = async (id, activo) => {
  const [result] = await pool.query(
    'UPDATE promociones SET activo = ? WHERE id = ?',
    [activo, id]
  );
  return result.affectedRows;
};

// Gestión de productos asociados a la promoción
export const findProductosByPromocion = async (idPromocion) => {
  const [rows] = await pool.query(`
    SELECT 
      pp.id,
      pp.id_producto as idProducto,
      p.nombre as nombreProducto,
      p.precio_venta as precioVenta,
      p.imagen,
      c.categoria as nombreCategoria
    FROM promociones_productos pp
    JOIN productos p ON pp.id_producto = p.id
    LEFT JOIN categorias c ON p.idCategoria = c.id
    WHERE pp.id_promocion = ?
  `, [idPromocion]);
  return rows;
};

export const addProductoToPromocion = async (idPromocion, idProducto) => {
  const [result] = await pool.query(
    'INSERT INTO promociones_productos (id_promocion, id_producto) VALUES (?, ?)',
    [idPromocion, idProducto]
  );
  return result.insertId;
};

export const removeProductoFromPromocion = async (idPromocion, idProducto) => {
  const [result] = await pool.query(
    'DELETE FROM promociones_productos WHERE id_promocion = ? AND id_producto = ?',
    [idPromocion, idProducto]
  );
  return result.affectedRows;
};

export const clearProductosFromPromocion = async (idPromocion) => {
  const [result] = await pool.query(
    'DELETE FROM promociones_productos WHERE id_promocion = ?',
    [idPromocion]
  );
  return result.affectedRows;
};
