import type { Request, Response } from "express";

import { cadastrarChavePixService } from "../services/chavePixService.js";
import { AppError } from "../errors/AppError.js";
import { CadastroChavePixDTO } from "../types/pix.js";

export async function cadastrarChavePixController(req: Request<{}, unknown, CadastroChavePixDTO>, res: Response): Promise<void> {
    if (!req.usuario) {
        throw new AppError("Usuário não autenticado!", 401);
    }

    const usuarioId = req.usuario.id;

    await cadastrarChavePixService(usuarioId, req.body);

    res.status(201).json({
        message: "Chave PIX criada com sucesso!"
    });
};