import jwt from "jsonwebtoken";
import type { Request, Response, NextFunction } from "express";

import { AppError } from "../errors/AppError.js";

export function autenticarUsuario(
    req: Request,
    _res: Response,
    next: NextFunction
): void {

    const autorizacao = req.headers.authorization;

    if (!autorizacao) {
        next(new AppError("Token não informado!", 401));
        return;
    }

    const [tipo, token] = autorizacao.split(" ");

    if (tipo !== "Bearer" || !token) {
        next(new AppError("Formato de token inválido!", 401));
        return;
    }

    const jwtSecret = process.env.JWT_SECRET;

    if (!jwtSecret) {
        next(new AppError("JWT_SECRET não configurado!", 500));
        return;
    }

    try {
        const dadosUsuario = jwt.verify(token, jwtSecret);

        if (
            typeof dadosUsuario === "string" ||
            typeof dadosUsuario.sub !== "string"
        ) {
            next(new AppError("Token inválido ou expirado!", 401));
            return;
        }

        const usuarioId = Number(dadosUsuario.sub);

        if (!Number.isSafeInteger(usuarioId) || usuarioId <= 0) {
            next(new AppError("Token inválido ou expirado!", 401));
            return;
        }

        req.usuario = {
            id: usuarioId
        };

        next();

    } catch (erro) {
        next(new AppError("Token inválido ou expirado!", 401));
    };
};