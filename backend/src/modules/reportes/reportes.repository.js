import pool from '../../config/db.js';

// Reporte 1: Ventas por período (agrupadas por día)
export const ventasPorPeriodo = async (fechaInicio, fechaFin) => {
  const [rows] = await pool.query(`
    SELECT 
      DATE(p.fecha) as fecha,
      COUNT(DISTINCT p.id) as totalPedidos,
      SUM(d.subtotal) as subtotalVentas,
      SUM(
        CASE WHEN d.precio_promocion IS NOT NULL 
          THEN (d.precio_unitario - d.precio_promocion) * d.cantidad 
          ELSE 0 
        END
      ) as totalDescuentos,
      SUM(p.costo_envio) as totalEnvios,
      SUM(d.subtotal) - SUM(
        CASE WHEN d.precio_promocion IS NOT NULL 
          THEN (d.precio_unitario - d.precio_promocion) * d.cantidad 
          ELSE 0 
        END
      ) + SUM(p.costo_envio) as totalNeto
    FROM pedidos p
    JOIN detalle_pedido d ON d.idPedido = p.id
    WHERE DATE(p.fecha) BETWEEN ? AND ?
    GROUP BY DATE(p.fecha)
    ORDER BY DATE(p.fecha) ASC
  `, [fechaInicio, fechaFin]);
  return rows;
};

// Reporte 2: Productos más vendidos
export const productosMasVendidos = async (fechaInicio, fechaFin) => {
  const [rows] = await pool.query(`
    SELECT 
      pr.nombre as producto,
      c.categoria,
      SUM(d.cantidad) as unidadesVendidas,
      COUNT(DISTINCT d.idPedido) as veces_pedido,
      SUM(d.subtotal) as ingresoTotal,
      AVG(d.precio_unitario) as precioPromedio
    FROM detalle_pedido d
    JOIN pedidos p ON d.idPedido = p.id
    JOIN productos pr ON d.idProducto = pr.id
    JOIN categorias c ON pr.idCategoria = c.id
    WHERE DATE(p.fecha) BETWEEN ? AND ?
    GROUP BY d.idProducto
    ORDER BY unidadesVendidas DESC
    LIMIT 20
  `, [fechaInicio, fechaFin]);
  return rows;
};

// Reporte 3: Clientes top
export const clientesTop = async (fechaInicio, fechaFin) => {
  const [rows] = await pool.query(`
    SELECT 
      CONCAT(u.nombre, ' ', u.apellidos) as cliente,
      u.correo,
      COUNT(DISTINCT p.id) as totalPedidos,
      SUM(
        (SELECT SUM(d2.subtotal) FROM detalle_pedido d2 WHERE d2.idPedido = p.id)
        + p.costo_envio
        - (SELECT COALESCE(SUM((d3.precio_unitario - d3.precio_promocion) * d3.cantidad), 0)
           FROM detalle_pedido d3 
           WHERE d3.idPedido = p.id AND d3.precio_promocion IS NOT NULL)
      ) as totalGastado,
      MIN(p.fecha) as primerPedido,
      MAX(p.fecha) as ultimoPedido
    FROM pedidos p
    JOIN usuarios u ON p.idUsuario = u.id
    WHERE DATE(p.fecha) BETWEEN ? AND ?
    GROUP BY p.idUsuario
    ORDER BY totalGastado DESC
    LIMIT 20
  `, [fechaInicio, fechaFin]);
  return rows;
};

// Reporte 4: Stock actual de variantes
export const stockActual = async () => {
  const [rows] = await pool.query(`
    SELECT 
      pr.nombre as producto,
      c.categoria,
      v.tamano as talla,
      v.stock,
      pr.precio_venta as precioVenta,
      CASE 
        WHEN v.stock = 0 THEN 'Sin stock'
        WHEN v.stock <= 5 THEN 'Stock bajo'
        ELSE 'Disponible'
      END as estado,
      v.activo
    FROM variantes_producto v
    JOIN productos pr ON v.id_producto = pr.id
    JOIN categorias c ON pr.idCategoria = c.id
    ORDER BY v.stock ASC, pr.nombre ASC
  `);
  return rows;
};

// Resumen general para las cards del dashboard de reportes
export const resumenGeneral = async () => {
  const [[ventas]] = await pool.query(`
    SELECT 
      COUNT(DISTINCT p.id) as totalPedidos,
      COALESCE(SUM(d.subtotal), 0) as totalVentas,
      COUNT(DISTINCT p.idUsuario) as totalClientes
    FROM pedidos p
    LEFT JOIN detalle_pedido d ON d.idPedido = p.id
    WHERE MONTH(p.fecha) = MONTH(CURRENT_DATE()) 
      AND YEAR(p.fecha) = YEAR(CURRENT_DATE())
  `);
  const [[stock]] = await pool.query(`
    SELECT 
      COUNT(*) as totalVariantes,
      SUM(CASE WHEN stock = 0 THEN 1 ELSE 0 END) as sinStock,
      SUM(CASE WHEN stock > 0 AND stock <= 5 THEN 1 ELSE 0 END) as stockBajo
    FROM variantes_producto WHERE activo = 1
  `);
  return { ...ventas, ...stock };
};
