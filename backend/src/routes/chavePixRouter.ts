import { Router } from "express";
import { autenticarUsuario } from "../middleware/authMiddleware.js";
import { cadastrarChavePixController } from "../controllers/chavePixController.js";

const router = Router();

router.post("/pix/chave", autenticarUsuario, cadastrarChavePixController);

export default router;