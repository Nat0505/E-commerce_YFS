import { Router } from 'express';
import * as usuariosController from '../controllers/usuarios.controller.js';
import { autenticar, soloAdmin, soloRolesAdmin } from '../middlewares/auth.middleware.js';

const router = Router();

// Rutas públicas
router.post('/login',  usuariosController.login);
router.post('/logout', usuariosController.logout);
router.post('/',       usuariosController.crearUsuario);

// Requiere token válido
router.get('/me',                    autenticar, usuariosController.me);
router.get('/repartidores/activos',  autenticar, soloRolesAdmin, usuariosController.obtenerRepartidoresActivos);
router.get('/',                      autenticar, usuariosController.listarUsuarios);
router.get('/:id',                   autenticar, usuariosController.obtenerUsuarioPorId);

// Perfil propio
router.put('/perfil',  autenticar, usuariosController.actualizarPerfil);

// Admin
router.put   ('/:id',            autenticar, soloAdmin, usuariosController.actualizarUsuario);
router.delete('/:id',            autenticar, soloAdmin, usuariosController.eliminarUsuario);
router.patch ('/:id/desactivar', autenticar, soloAdmin, usuariosController.desactivarUsuario);
router.patch ('/:id/activar',    autenticar, soloAdmin, usuariosController.activarUsuario);

export default router;
