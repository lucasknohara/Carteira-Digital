import type { Request, Response } from "express";

import { cadastrarUsuarioService } from "../services/usuarioService.js";
import type { CadastroUsuarioDTO } from "../types/usuarios.js";

export async function cadastrarUsuarioController(req: Request<{}, unknown, CadastroUsuarioDTO>, res: Response): Promise<void> {    
    await cadastrarUsuarioService(req.body);

    res.status(201).json({
        message: "Conta criada com sucesso!"
    });
};