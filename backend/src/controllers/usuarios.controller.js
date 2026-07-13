import * as usuariosService from '../services/usuarios.service.js';
import { generarToken } from '../utils/jwt.js';

export const listarUsuarios = async (req, res, next) => {
  try {
    const usuarios = await usuariosService.listarUsuarios();
    res.json(usuarios);
  } catch (error) { next(error); }
};

export const obtenerUsuarioPorId = async (req, res, next) => {
  try {
    const { id } = req.params;
    const usuario = await usuariosService.obtenerUsuarioPorId(id);
    if (!usuario) return res.status(404).json({ message: 'Usuario no encontrado' });
    res.json(usuario);
  } catch (error) { next(error); }
};

export const obtenerRepartidoresActivos = async (req, res, next) => {
  try {
    const repartidores = await usuariosService.obtenerRepartidoresActivos();
    res.json(repartidores);
  } catch (error) { next(error); }
};

export const crearUsuario = async (req, res, next) => {
  try {
    const nuevoUsuario = await usuariosService.crearUsuario(req.body);
    res.status(201).json(nuevoUsuario);
  } catch (error) { next(error); }
};

export const desactivarUsuario = async (req, res, next) => {
  try {
    const resultado = await usuariosService.desactivarUsuario(req.params.id, req.usuario);
    res.json(resultado);
  } catch (error) {
    if (error.message.includes('no encontrado')) return res.status(404).json({ message: error.message });
    if (error.message.includes('permiso') || error.message.includes('No puedes'))
      return res.status(403).json({ message: error.message });
    next(error);
  }
};

export const activarUsuario = async (req, res, next) => {
  try {
    const resultado = await usuariosService.activarUsuario(req.params.id);
    res.json(resultado);
  } catch (error) {
    if (error.message.includes('no encontrado')) return res.status(404).json({ message: error.message });
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { correo, password } = req.body;
    if (!correo || !password)
      return res.status(400).json({ message: 'Correo y contraseña requeridos' });

    const resultado = await usuariosService.login(correo, password);
    if (!resultado.success)
      return res.status(401).json({ message: resultado.message });

    // Generar JWT stateless
    const token = generarToken(resultado.usuario);

    res.json({
      message: 'Login exitoso',
      token,
      usuario: resultado.usuario,
    });
  } catch (error) { next(error); }
};

export const logout = (req, res) => {
  // Con JWT stateless el logout es responsabilidad del cliente (eliminar token)
  res.json({ message: 'Sesión cerrada correctamente' });
};

export const me = (req, res) => {
  // req.usuario viene del middleware autenticar (verificó el token)
  res.json(req.usuario);
};

export const actualizarUsuario = async (req, res, next) => {
  try {
    const usuarioActualizado = await usuariosService.actualizarUsuario(
      req.params.id, req.body, req.usuario
    );
    res.json(usuarioActualizado);
  } catch (error) {
    if (error.message.includes('no encontrado')) return res.status(404).json({ message: error.message });
    if (error.message.includes('permiso') || error.message.includes('ya está en uso'))
      return res.status(403).json({ message: error.message });
    next(error);
  }
};

export const actualizarPerfil = async (req, res, next) => {
  try {
    const idUsuario = req.usuario.id;  // viene del JWT
    const usuarioActualizado = await usuariosService.actualizarPerfil(idUsuario, req.body);
    res.json({
      message: 'Perfil actualizado correctamente',
      usuario: usuarioActualizado,
    });
  } catch (error) {
    if (error.message.includes('no encontrado')) return res.status(404).json({ message: error.message });
    if (error.message.includes('ya está en uso')) return res.status(400).json({ message: error.message });
    next(error);
  }
};

export const eliminarUsuario = async (req, res, next) => {
  try {
    const resultado = await usuariosService.eliminarUsuario(req.params.id, req.usuario);
    res.json(resultado);
  } catch (error) {
    if (error.message.includes('no encontrado')) return res.status(404).json({ message: error.message });
    if (error.message.includes('permiso') || error.message.includes('No puedes'))
      return res.status(403).json({ message: error.message });
    next(error);
  }
};

// Mantener por compatibilidad (ya no usa sesión)
export const verificarSesion = (req, res) => {
  res.json({ autenticado: true, usuario: req.usuario });
};
