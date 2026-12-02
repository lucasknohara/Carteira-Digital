import { Router } from "express";
import { autenticarUsuario } from "../middleware/authMiddleware.js";
import { realizarTransferenciaController } from "../controllers/transferenciaController.js";

const router = Router();

router.post("/transferencia", autenticarUsuario, realizarTransferenciaController);

export default router;