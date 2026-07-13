import { Router } from 'express';
import * as controller from '../controllers/reabastecimiento.controller.js';
import { autenticar, soloRolesAdmin } from '../middlewares/auth.middleware.js';

const router = Router();

router.get('/',    autenticar, soloRolesAdmin, controller.listar);
router.post('/',   autenticar, soloRolesAdmin, controller.registrar);

export default router;
