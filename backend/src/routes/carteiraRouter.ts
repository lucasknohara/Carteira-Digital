import { Router } from "express";
import { autenticarUsuario } from "../middleware/authMiddleware.js";
import { buscarCarteiraController } from "../controllers/carteiraController.js";

const router = Router();

router.get("/carteira/me", autenticarUsuario, buscarCarteiraController);

export default router;