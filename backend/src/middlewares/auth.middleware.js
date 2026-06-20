import { verificarToken } from '../utils/jwt.js';

export const autenticar = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer <token>

  if (!token) {
    return res.status(401).json({ message: 'No autenticado. Token requerido' });
  }

  try {
    const usuario = verificarToken(token);
    if (!usuario.activo) {
      return res.status(403).json({ message: 'Usuario desactivado' });
    }
    req.usuario = usuario;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Token inválido o expirado' });
  }
};

export const soloAdmin = (req, res, next) => {
  if (!req.usuario) return res.status(401).json({ message: 'No autenticado' });
  if (req.usuario.rol !== 'admin') {
    return res.status(403).json({ message: 'Acceso denegado. Solo administradores' });
  }
  next();
};

export const soloAdminOAlmacen = (req, res, next) => {
  if (!req.usuario) return res.status(401).json({ message: 'No autenticado' });
  const permitido = ['admin', 'almacen'];
  if (!permitido.includes(req.usuario.rol)) {
    return res.status(403).json({ message: 'Acceso denegado. Solo administradores y personal de almacén' });
  }
  next();
};

export const soloRolesAdmin = (req, res, next) => {
  if (!req.usuario) return res.status(401).json({ message: 'No autenticado' });
  const permitido = ['admin', 'almacen', 'logistica', 'despachador', 'repartidor'];
  if (!permitido.includes(req.usuario.rol)) {
    return res.status(403).json({ message: 'Acceso denegado. Rol no autorizado' });
  }
  next();
};
