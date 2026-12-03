import type { Request, Response } from "express";
import { AppError } from "../errors/AppError.js";

import { listarExtratoService } from "../services/ledgerService.js";
import type { ExtratoPaginadoDTO } from "../types/ledger.js";

export async function listarExtratoController(req: Request, res: Response<ExtratoPaginadoDTO>): Promise<void> {
    if (!req.usuario) {
        throw new AppError("Usuário não autenticado!", 401);
    }

    const usuarioId = req.usuario.id;

    const pageQuery = req.query.page;
    const limitQuery = req.query.limit;

    if ((pageQuery !== undefined && typeof pageQuery !== "string") || (limitQuery !== undefined && typeof limitQuery !== "string")) {
        throw new AppError("Parâmetros de paginação inválidos!", 400);
    }

    const pagina = pageQuery === undefined ? 1 : Number(pageQuery);
    const limit = limitQuery === undefined ? 20 : Number(limitQuery);

    const resultado = await listarExtratoService(usuarioId, pagina, limit);

    res.status(200).json(resultado);
};