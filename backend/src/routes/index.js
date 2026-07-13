import { Router } from 'express';
import usuariosRoutes from './usuarios.routes.js';
import categoriasRoutes from './categorias.routes.js';
import productosRoutes from './productos.routes.js';
import variantesRoutes from './variantes.routes.js';
import promocionesRoutes from './promociones.routes.js';
import carritoRoutes from './carrito.routes.js';
import zonasDeliveryRoutes from './zonas-delivery.routes.js';
import metodosPagoRoutes from './metodos-pago.routes.js';
import pedidosRoutes from './pedidos.routes.js';
import tarjetasRoutes from './tarjetas.routes.js';
import reabastecimientoRoutes from './reabastecimiento.routes.js';
import reportesRoutes from './reportes.routes.js';
import kardexRoutes from './kardex.routes.js';


const router = Router();

router.use('/usuarios', usuariosRoutes);
router.use('/categorias', categoriasRoutes);
router.use('/productos', productosRoutes);
router.use('/variantes', variantesRoutes);
router.use('/promociones', promocionesRoutes);
router.use('/carrito', carritoRoutes);
router.use('/zonas-delivery', zonasDeliveryRoutes);
router.use('/metodos-pago', metodosPagoRoutes);
router.use('/pedidos', pedidosRoutes);
router.use('/tarjetas', tarjetasRoutes);
router.use('/reabastecimiento', reabastecimientoRoutes);
router.use('/reportes', reportesRoutes);
router.use('/kardex', kardexRoutes);

export default router;
