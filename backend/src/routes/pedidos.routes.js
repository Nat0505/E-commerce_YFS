import { Router } from 'express';
import * as pedidosController from '../controllers/pedidos.controller.js';
import { autenticar, soloAdmin, soloRolesAdmin } from '../middlewares/auth.middleware.js';

const router = Router();


// Usuarios autenticados
router.get('/', autenticar, pedidosController.listarPedidos);
router.get('/mis-pedidos', autenticar, pedidosController.listarPedidosUsuario);
router.get('/:id/boleta', autenticar, pedidosController.obtenerBoleta);
router.get('/:id', autenticar, pedidosController.obtenerPedidoPorId);
router.post('/', autenticar, pedidosController.crearPedido);

// Admin, almacen y logistica pueden cambiar estado
router.patch('/:id/estado', autenticar, soloRolesAdmin, pedidosController.cambiarEstadoPedido);

// Historiales por rol
router.get('/historial/almacen',      autenticar, soloRolesAdmin, pedidosController.historialAlmacen);
router.get('/historial/despachador',  autenticar, soloRolesAdmin, pedidosController.historialDespachador);
router.get('/historial/repartidor',   autenticar, soloRolesAdmin, pedidosController.historialRepartidor);


export default router;
