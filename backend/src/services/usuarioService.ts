import pool from "../config/database.js";
import bcrypt from "bcryptjs";
import { AppError } from "../errors/AppError.js";

import { buscarUsuarioPorEmail, criarUsuario } from "../models/usuarioModel.js";
import { criarCarteira } from "../models/carteiraModel.js";
import { CadastroUsuarioDTO } from "../types/usuarios.js";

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
    }
};