import type { PoolConnection } from "mysql2/promise";
import type { RowDataPacket } from "mysql2";
import type { ResultSetHeader } from "mysql2";
import pool from "../config/database.js";

interface UsuarioEmailRow extends RowDataPacket {
    id: number;
};

interface UsuarioLoginRow extends RowDataPacket {
    id: number;
    nome: string;
    email: string;
    senha: string;
};

export async function buscarUsuarioPorEmail(email: string, conn: PoolConnection): Promise<UsuarioEmailRow | null> {
    const [resultado] = await conn.execute<UsuarioEmailRow[]>(`
        SELECT id FROM usuarios
        WHERE email = ?
        LIMIT 1
    `, [email]);

    return resultado[0] ?? null;
};

export async function criarUsuario(nome: string, email: string, senhaHash: string, conn: PoolConnection): Promise<number> {
    const [resultado] = await conn.execute<ResultSetHeader>(`
        INSERT INTO usuarios (nome, email, senha)
        VALUES (?, ?, ?)
    `, [nome, email, senhaHash]);

    return resultado.insertId;
};

export async function buscarUsuarioParaLogin(email: string): Promise<UsuarioLoginRow | null> {
    const [resultado] = await pool.execute<UsuarioLoginRow[]>(`
        SELECT id, nome, email, senha FROM usuarios
        WHERE email = ?
        LIMIT 1
    `, [email]);

    return resultado[0] ?? null;
};