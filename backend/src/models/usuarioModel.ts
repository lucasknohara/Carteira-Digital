import type { PoolConnection } from "mysql2/promise";
import type { RowDataPacket } from "mysql2";
import type { ResultSetHeader } from "mysql2";

interface UsuarioEmailRow extends RowDataPacket {
    id: number;
}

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
