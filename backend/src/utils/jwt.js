import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';

export const generarToken = (usuario) => {
  return jwt.sign(
    {
      id:     usuario.id,
      correo: usuario.correo,
      rol:    usuario.rol,
      activo: usuario.activo,
    },
    config.jwt.secret,
    { expiresIn: config.jwt.expiresIn }
  );
};

export const verificarToken = (token) => {
  return jwt.verify(token, config.jwt.secret);
};
