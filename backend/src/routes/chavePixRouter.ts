import { Router } from "express";
import { autenticarUsuario } from "../middleware/authMiddleware.js";
import { cadastrarChavePixController, listarChavesPixPorCarteiraController } from "../controllers/chavePixController.js";

const router = Router();

router.post("/pix/chave", autenticarUsuario, cadastrarChavePixController);
router.get("/pix/chaves", autenticarUsuario, listarChavesPixPorCarteiraController);

export default router;