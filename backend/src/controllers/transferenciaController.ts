import type { Request, Response } from "express";

import { realizarTransferenciaService } from "../services/transferenciaService.js";
import { AppError } from "../errors/AppError.js";
import type { CriarTransferenciaDTO, TransferenciaResultadoDTO } from "../types/transferencia.js";

export async function realizarTransferenciaController(req: Request<{}, unknown, CriarTransferenciaDTO>, res: Response<TransferenciaResultadoDTO>): Promise<void> {
    if (!req.usuario) {
        throw new AppError("Usuário não autenticado!", 401);
    }

    const usuarioId = req.usuario.id;
    const idempotencyKey = req.get("Idempotency-Key") ?? "";

    const resultado = await realizarTransferenciaService(usuarioId, req.body, idempotencyKey);

    res.status(201).json(resultado);
};