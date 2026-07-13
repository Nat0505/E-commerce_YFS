import { Router } from 'express';
import { autenticar, soloRolesAdmin } from '../middlewares/auth.middleware.js';
import { getKardex, getVariantesParaFiltro } from '../controllers/kardex.controller.js';

const router = Router();

router.get('/', autenticar, soloRolesAdmin, getKardex);
router.get('/variantes', autenticar, soloRolesAdmin, getVariantesParaFiltro);
export default router;
