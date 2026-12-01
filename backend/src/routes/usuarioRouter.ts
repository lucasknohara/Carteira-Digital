import { Router } from "express";
import { cadastrarUsuarioController } from "../controllers/usuarioController.js";

const router = Router();

router.post("/usuario/registrar", cadastrarUsuarioController);

export default router;