import type { Request, Response } from "express";
import { AppError } from "../errors/AppError.js";

import { listarExtratoService } from "../services/ledgerService.js";
import type { ExtratoLancamentoDTO } from "../types/ledger.js";

export async function listarExtratoController(req: Request, res: Response<ExtratoLancamentoDTO[]>): Promise<void> {
    if (!req.usuario) {
        throw new AppError("Usuário não autenticado!", 401);
    }

    const usuarioId = req.usuario.id;
    const resultado = await listarExtratoService(usuarioId);

    res.status(200).json(resultado);
};