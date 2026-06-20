import { Router } from 'express';
import usuariosRoutes from '../modules/usuarios/usuarios.routes.js';
import categoriasRoutes from '../modules/categorias/categorias.routes.js';
import productosRoutes from '../modules/productos/productos.routes.js';
import variantesRoutes from '../modules/variantes/variantes.routes.js';
import promocionesRoutes from '../modules/promociones/promociones.routes.js';
import carritoRoutes from '../modules/carrito/carrito.routes.js';
import zonasDeliveryRoutes from '../modules/zonas-delivery/zonas-delivery.routes.js';
import metodosPagoRoutes from '../modules/metodos-pago/metodos-pago.routes.js';
import pedidosRoutes from '../modules/pedidos/pedidos.routes.js';
import tarjetasRoutes from '../modules/tarjetas/tarjetas.routes.js';
import reabastecimientoRoutes from '../modules/reabastecimiento/reabastecimiento.routes.js';
import reportesRoutes from '../modules/reportes/reportes.routes.js';
import kardexRoutes from '../modules/kardex/kardex.routes.js';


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
