import { Router } from "express";
import { cadastrarUsuarioController, loginUsuarioController } from "../controllers/usuarioController.js";

const router = Router();

router.post("/usuario/registrar", cadastrarUsuarioController);
router.post("/usuario/login", loginUsuarioController);

export default router;