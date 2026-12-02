import pool from "../config/database.js";
import bcrypt from "bcryptjs";
import { AppError } from "../errors/AppError.js";
import jwt from "jsonwebtoken";

import { buscarUsuarioParaLogin, buscarUsuarioPorEmail, criarUsuario } from "../models/usuarioModel.js";
import { criarCarteira } from "../models/carteiraModel.js";
import { CadastroUsuarioDTO, LoginUsuarioDTO } from "../types/usuarios.js";

export async function cadastrarUsuarioService(dados: CadastroUsuarioDTO): Promise<number> {
    const nome = dados.nome.trim();
    const email = dados.email.trim().toLowerCase();

    if (nome === "") {
        throw new AppError("Nome inválido!", 400);
    }

    if (email === "") {
        throw new AppError("Email inválido!", 400);
    }

    if (dados.senha.trim() === "" || dados.senha.length < 8) {
        throw new AppError("Senha inválida!", 400);
    }

    const senhaHash = await bcrypt.hash(dados.senha, 10);

    const conn = await pool.getConnection();
    let transacaoIniciada = false;

    try {
        await conn.beginTransaction();
        transacaoIniciada = true;

        const usuarioExistente = await buscarUsuarioPorEmail(email, conn);

        if (usuarioExistente !== null) {
            throw new AppError("Email já cadastrado!", 409);
        }

        const usuarioId = await criarUsuario(nome, email, senhaHash, conn);
        await criarCarteira(usuarioId, conn);

        await conn.commit();
        transacaoIniciada = false;

        return usuarioId;

    } catch (erro) {

        if (transacaoIniciada) {
            await conn.rollback();
        }

        throw erro;

    } finally {
        conn.release();
    };
};

export async function loginUsuarioService(dados: LoginUsuarioDTO): Promise<{token: string; usuario: { id:number; nome: string; email: string; };}> {
    const email = dados.email.trim().toLowerCase();
    const jwtSecret = process.env.JWT_SECRET;

    if (!jwtSecret) {
        throw new Error("JWT_SECRET não configurado!");
    }

    if (email === "") {
        throw new AppError("Email inválido!", 400);
    }

    if (dados.senha.trim() === "" || dados.senha.length < 8) {
        throw new AppError("Senha inválida!", 400);
    }

    const usuarioExistente = await buscarUsuarioParaLogin(email);

    if (usuarioExistente === null) {
        throw new AppError("E-mail ou senha inválidos!", 401);
    }

    const verificaSenha = await bcrypt.compare(dados.senha, usuarioExistente.senha);

    if (!verificaSenha) {
        throw new AppError("Email ou senha inválidos!", 401);
    }

    const token = jwt.sign(
        {
            sub: String(usuarioExistente.id)
        },
        jwtSecret,
        {
            expiresIn: "1h"
        }
    )

    return {
        token: token,
        usuario: {
            id: usuarioExistente.id,
            nome: usuarioExistente.nome,
            email: usuarioExistente.email
        }
    };
};