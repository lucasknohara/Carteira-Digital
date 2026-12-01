import type { Request, Response } from "express";

import { cadastrarUsuarioService, loginUsuarioService } from "../services/usuarioService.js";
import type { CadastroUsuarioDTO, LoginUsuarioDTO } from "../types/usuarios.js";

export async function cadastrarUsuarioController(req: Request<{}, unknown, CadastroUsuarioDTO>, res: Response): Promise<void> {    
    await cadastrarUsuarioService(req.body);

    res.status(201).json({
        message: "Conta criada com sucesso!"
    });
};

export async function loginUsuarioController(req: Request<{}, unknown, LoginUsuarioDTO>, res: Response): Promise<void> {
    const resultado = await loginUsuarioService(req.body);

    res.status(200).json(resultado);
};