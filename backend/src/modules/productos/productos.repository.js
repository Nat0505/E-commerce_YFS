import pool from '../../config/db.js';

export const findAll = async () => {
  const [rows] = await pool.query(`
    SELECT 
      p.id, 
      p.nombre, 
      p.descripcion, 
      p.imagen,
      p.precio_venta as precioVenta,
      p.idCategoria,
      c.categoria as nombreCategoria,
      p.activo 
    FROM productos p
    LEFT JOIN categorias c ON p.idCategoria = c.id
    WHERE p.activo = TRUE
  `);

  return rows;
};

export const findById = async (id) => {
  const [rows] = await pool.query(`
    SELECT 
      p.id, 
      p.nombre, 
      p.descripcion, 
      p.imagen,
      p.precio_venta as precioVenta,
      p.idCategoria,
      c.categoria as nombreCategoria,
      p.activo 
    FROM productos p
    LEFT JOIN categorias c ON p.idCategoria = c.id
    WHERE p.id = ?
  `, [id]);

  return rows[0] || null;
};

export const findByCategoria = async (idCategoria) => {
  const [rows] = await pool.query(`
    SELECT 
      p.id, 
      p.nombre, 
      p.descripcion, 
      p.imagen,
      p.precio_venta as precioVenta,
      p.idCategoria,
      c.categoria as nombreCategoria,
      p.activo 
    FROM productos p
    LEFT JOIN categorias c ON p.idCategoria = c.id
    WHERE p.idCategoria = ?
    AND p.activo = TRUE
  `, [idCategoria]);

  return rows;
};

export const create = async (producto) => {
  const { nombre, descripcion, imagen, precioVenta, idCategoria } = producto;

  const [result] = await pool.query(
    `
    INSERT INTO productos 
    (nombre, descripcion, imagen, precio_venta, idCategoria, activo) 
    VALUES (?, ?, ?, ?, ?, TRUE)
    `,
    [nombre, descripcion, imagen, precioVenta, idCategoria]
  );

  return result.insertId;
};

export const update = async (id, producto) => {
  const { nombre, descripcion, imagen, precioVenta, idCategoria } = producto;

  let query = `
    UPDATE productos 
    SET nombre = ?, descripcion = ?, precio_venta = ?, idCategoria = ?
  `;

  let params = [nombre, descripcion, precioVenta, idCategoria];

  if (imagen !== undefined) {
    query += ', imagen = ?';
    params.push(imagen);
  }

  query += ' WHERE id = ?';
  params.push(id);

  const [result] = await pool.query(query, params);

  return result.affectedRows;
};

export const updateActivo = async (id, activo) => {
  const [result] = await pool.query(
    'UPDATE productos SET activo = ? WHERE id = ?',
    [activo, id]
  );

  return result.affectedRows;
};

export const eliminarProducto = async (id) => {

  // Eliminación lógica
  const [result] = await pool.query(
    'UPDATE productos SET activo = FALSE WHERE id = ?',
    [id]
  );

  return result.affectedRows;
};