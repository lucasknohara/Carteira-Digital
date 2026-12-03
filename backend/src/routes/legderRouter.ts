import { Router } from "express";
import { autenticarUsuario } from "../middleware/authMiddleware.js";
import { listarExtratoController } from "../controllers/legderController.js";

const router = Router();

router.get("/transacoes", autenticarUsuario, listarExtratoController);

export default router;