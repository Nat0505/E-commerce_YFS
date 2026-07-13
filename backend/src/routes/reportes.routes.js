import { Router } from 'express';
import { autenticar, soloAdmin } from '../middlewares/auth.middleware.js';
import * as ctrl from '../controllers/reportes.controller.js';

const router = Router();
router.get('/resumen',   autenticar, soloAdmin, ctrl.getResumen);
router.get('/ventas',    autenticar, soloAdmin, ctrl.reporteVentas);
router.get('/productos', autenticar, soloAdmin, ctrl.reporteProductos);
router.get('/clientes',  autenticar, soloAdmin, ctrl.reporteClientes);
router.get('/stock',     autenticar, soloAdmin, ctrl.reporteStock);
export default router;
