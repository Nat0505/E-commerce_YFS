import { Router } from 'express';
import * as variantesController from '../controllers/variantes.controller.js';
import { autenticar, soloAdminOAlmacen } from '../middlewares/auth.middleware.js';
import { upload } from '../config/upload.js';

const router = Router();

// Rutas públicas — /producto/:idProducto ANTES de /:id para evitar captura errónea
router.get('/', variantesController.listarVariantes);
router.get('/producto/:idProducto', variantesController.obtenerVariantesPorProducto);
router.get('/:id', variantesController.obtenerVariantePorId);

// Rutas protegidas — upload.none() parsea FormData sin archivos (body: idProducto, tamano)
router.post('/',    autenticar, soloAdminOAlmacen, upload.none(), variantesController.crearVariante);
router.put('/:id',  autenticar, soloAdminOAlmacen, upload.none(), variantesController.actualizarVariante);
router.patch('/:id/desactivar', autenticar, soloAdminOAlmacen, variantesController.desactivarVariante);
router.patch('/:id/activar',    autenticar, soloAdminOAlmacen, variantesController.activarVariante);
router.patch('/:id/reabastecer',autenticar, soloAdminOAlmacen, variantesController.reabastecerStock);

export default router;
