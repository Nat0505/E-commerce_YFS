import pool from '../../config/db.js';

export const findByUsuario = async (idUsuario) => {
  const [rows] = await pool.query(`
    SELECT 
      p.id, p.fecha, p.nombre, p.apellido, p.direccion, p.idZonaDelivery, z.distrito, z.costo as costoEnvio, z.dias_estimados as diasEstimados,
      p.costo_envio, p.proceso, p.idUsuario, u.nombre as nombreUsuario, u.apellidos as apellidosUsuario, p.idMetodoPago, m.metodo as metodoPago
    FROM pedidos p
    LEFT JOIN usuarios u ON p.idUsuario = u.id
    LEFT JOIN zonas_delivery z ON p.idZonaDelivery = z.id
    LEFT JOIN metodospago m ON p.idMetodoPago = m.id
    WHERE p.idUsuario = ?
    ORDER BY p.fecha DESC
  `, [idUsuario]);
  return rows;
};


export const findAll = async () => {
  const [rows] = await pool.query(`
    SELECT 
      p.id, p.fecha, p.nombre, p.apellido, p.direccion, p.idZonaDelivery, z.distrito, z.costo as costoEnvio, z.dias_estimados as diasEstimados,
      p.costo_envio, p.proceso, p.idUsuario, u.nombre as nombreUsuario, u.apellidos as apellidosUsuario, p.idMetodoPago, m.metodo as metodoPago
    FROM pedidos p
    LEFT JOIN usuarios u ON p.idUsuario = u.id
    LEFT JOIN zonas_delivery z ON p.idZonaDelivery = z.id
    LEFT JOIN metodospago m ON p.idMetodoPago = m.id
    ORDER BY p.fecha DESC
  `);
  return rows;
};

export const findById = async (id) => {
  const [rows] = await pool.query(`
    SELECT 
      p.id, p.fecha, p.nombre, p.apellido, p.direccion, p.idZonaDelivery, z.distrito, z.costo as costoEnvio, z.dias_estimados as diasEstimados,
      p.costo_envio, p.proceso, p.idUsuario, u.nombre as nombreUsuario, u.apellidos as apellidosUsuario, p.idMetodoPago, m.metodo as metodoPago
    FROM pedidos p
    LEFT JOIN usuarios u ON p.idUsuario = u.id
    LEFT JOIN zonas_delivery z ON p.idZonaDelivery = z.id
    LEFT JOIN metodospago m ON p.idMetodoPago = m.id
    WHERE p.id = ?
  `, [id]);
  return rows[0] || null;
};

export const create = async (pedido) => {
  const { fecha, nombre, apellido, direccion, idZonaDelivery, costoEnvio, proceso, idUsuario, idMetodoPago, idTarjetaSimulada } = pedido;

  const [result] = await pool.query(
    'INSERT INTO pedidos (fecha, nombre, apellido, direccion, idZonaDelivery, costo_envio, proceso, idUsuario, idMetodoPago, idTarjetaSimulada) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [fecha, nombre, apellido, direccion, idZonaDelivery, costoEnvio, proceso, idUsuario, idMetodoPago, idTarjetaSimulada]
  );

  return result.insertId;
};

export const updateProceso = async (id, proceso, idRepartidor = null) => {
  let query = 'UPDATE pedidos SET proceso = ?';
  let params = [proceso];
  
  if (idRepartidor !== null) {
    query += ', id_repartidor = ?';
    params.push(idRepartidor);
  }
  
  query += ' WHERE id = ?';
  params.push(id);
  
  const [result] = await pool.query(query, params);
  return result.affectedRows;
};
// ── HISTORIAL ALMACÉN ─────────────────────────────────────────
// Todos los pedidos que ya pasaron de 'solicitud_recibida'
// (son los que el almacén marcó como 'en_preparacion' o posterior)
export const findHistorialAlmacen = async () => {
  const [rows] = await pool.query(`
    SELECT 
      p.id, p.fecha, p.nombre, p.apellido, p.direccion,
      p.idZonaDelivery, z.distrito, z.costo as costoEnvio,
      p.costo_envio, p.proceso, p.idUsuario,
      u.nombre as nombreUsuario, u.apellidos as apellidosUsuario,
      p.idMetodoPago, m.metodo as metodoPago
    FROM pedidos p
    LEFT JOIN usuarios u ON p.idUsuario = u.id
    LEFT JOIN zonas_delivery z ON p.idZonaDelivery = z.id
    LEFT JOIN metodospago m ON p.idMetodoPago = m.id
    WHERE p.proceso IN ('en_preparacion','listo_para_recoger','en_camino','entregado')
    ORDER BY p.fecha DESC
  `);
  return rows;
};

// ── HISTORIAL DESPACHADOR ─────────────────────────────────────
// Pedidos que el despachador marcó como 'listo_para_recoger' o 'entregado'
export const findHistorialDespachador = async () => {
  const [rows] = await pool.query(`
    SELECT 
      p.id, p.fecha, p.nombre, p.apellido, p.direccion,
      p.idZonaDelivery, z.distrito, z.costo as costoEnvio,
      p.costo_envio, p.proceso, p.idUsuario,
      u.nombre as nombreUsuario, u.apellidos as apellidosUsuario,
      p.idMetodoPago, m.metodo as metodoPago
    FROM pedidos p
    LEFT JOIN usuarios u ON p.idUsuario = u.id
    LEFT JOIN zonas_delivery z ON p.idZonaDelivery = z.id
    LEFT JOIN metodospago m ON p.idMetodoPago = m.id
    WHERE p.proceso IN ('listo_para_recoger','entregado')
      AND p.idZonaDelivery IS NULL
    ORDER BY p.fecha DESC
  `);
  return rows;
};

// ── HISTORIAL REPARTIDOR ──────────────────────────────────────
// Pedidos que el repartidor marcó como 'entregado' (id_repartidor ya existe en BD)
export const findHistorialRepartidor = async (idRepartidor) => {
  const [rows] = await pool.query(`
    SELECT 
      p.id, p.fecha, p.nombre, p.apellido, p.direccion,
      p.idZonaDelivery, z.distrito, z.costo as costoEnvio,
      p.costo_envio, p.proceso, p.idUsuario,
      u.nombre as nombreUsuario, u.apellidos as apellidosUsuario,
      p.idMetodoPago, m.metodo as metodoPago
    FROM pedidos p
    LEFT JOIN usuarios u ON p.idUsuario = u.id
    LEFT JOIN zonas_delivery z ON p.idZonaDelivery = z.id
    LEFT JOIN metodospago m ON p.idMetodoPago = m.id
    WHERE p.proceso = 'entregado'
      AND p.id_repartidor = ?
    ORDER BY p.fecha DESC
  `, [idRepartidor]);
  return rows;
};
