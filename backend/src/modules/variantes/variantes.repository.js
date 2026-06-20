import pool from '../../config/db.js';

export const findAll = async () => {
  const [rows] = await pool.query(`
    SELECT 
      v.id, 
      v.id_producto as idProducto,
      p.nombre as nombreProducto,
      p.precio_venta as precioVenta,
      v.tamano,
      v.stock,
      pp.id_promocion as idPromocion,
      v.activo 
    FROM variantes_producto v
    LEFT JOIN productos p ON v.id_producto = p.id
    LEFT JOIN promociones_productos pp ON v.id_producto = pp.id_producto
  `);
  return rows;
};

export const findById = async (id) => {
  const [rows] = await pool.query(`
    SELECT 
      v.id, 
      v.id_producto as idProducto,
      p.nombre as nombreProducto,
      p.precio_venta as precioVenta,
      v.tamano,
      v.stock,
      pp.id_promocion as idPromocion,
      v.activo 
    FROM variantes_producto v
    LEFT JOIN productos p ON v.id_producto = p.id
    LEFT JOIN promociones_productos pp ON v.id_producto = pp.id_producto
    WHERE v.id = ?
  `, [id]);
  return rows[0] || null;
};

export const findByProducto = async (idProducto) => {
  const [rows] = await pool.query(`
    SELECT 
      v.id, 
      v.id_producto as idProducto,
      p.nombre as nombreProducto,
      p.precio_venta as precioVenta,
      pp.id_promocion as idPromocion,
      CASE 
        WHEN pp.id_promocion IS NOT NULL THEN
          CASE 
            WHEN pro.tipo = 'porcentaje' THEN p.precio_venta * (1 - pro.valor / 100)
            WHEN pro.tipo = 'precio_fijo' THEN p.precio_venta - pro.valor
            ELSE p.precio_venta
          END
        ELSE p.precio_venta
      END as precioConPromo,
      v.tamano,
      v.stock,
      v.activo 
    FROM variantes_producto v
    LEFT JOIN productos p ON v.id_producto = p.id
    LEFT JOIN promociones_productos pp ON v.id_producto = pp.id_producto
    LEFT JOIN promociones pro ON pp.id_promocion = pro.id
    WHERE v.id_producto = ?
  `, [idProducto]);
  return rows;
};

export const create = async (variante) => {
  const { idProducto, tamano, stock } = variante;
  const [result] = await pool.query(
    'INSERT INTO variantes_producto (id_producto, tamano, stock, activo) VALUES (?, ?, ?, TRUE)',
    [idProducto, tamano, stock ?? 0]
  );
  return result.insertId;
};

export const update = async (id, variante) => {
  const { idProducto, tamano, stock } = variante;
  const [result] = await pool.query(
    'UPDATE variantes_producto SET id_producto = ?, tamano = ?, stock = ? WHERE id = ?',
    [idProducto, tamano, stock, id]
  );
  return result.affectedRows;
};

export const decrementStock = async (id, cantidad) => {
  const [result] = await pool.query(
    'UPDATE variantes_producto SET stock = GREATEST(0, stock - ?) WHERE id = ?',
    [cantidad, id]
  );
  return result.affectedRows;
};

export const updateActivo = async (id, activo) => {
  const [result] = await pool.query(
    'UPDATE variantes_producto SET activo = ? WHERE id = ?',
    [activo, id]
  );
  return result.affectedRows;
};

export const incrementStock = async (id, cantidad) => {
  const [result] = await pool.query(
    'UPDATE variantes_producto SET stock = stock + ? WHERE id = ?',
    [cantidad, id]
  );
  return result.affectedRows;
};
