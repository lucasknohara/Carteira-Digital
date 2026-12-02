import type { Request, Response } from "express";

import { buscarCarteiraService } from "../services/carteiraService.js";
import { AppError } from "../errors/AppError.js";

export async function buscarCarteiraController(req: Request, res: Response): Promise<void> {
    if (!req.usuario) {
        throw new AppError("Usuário não autenticado!", 401);
    }
    
    const usuarioId = req.usuario?.id;

    const resultado = await buscarCarteiraService(usuarioId);

    res.status(200).json(resultado);
};