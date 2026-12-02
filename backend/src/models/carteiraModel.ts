import type { PoolConnection } from "mysql2/promise";
import type { ResultSetHeader } from "mysql2";
import type { RowDataPacket } from "mysql2";
import pool from "../config/database.js";

interface CarteiraRow extends RowDataPacket {
    id: number;
    usuarioId: number;
    saldo_em_centavos: string;
};

export async function criarCarteira(usuario_id: number, conn: PoolConnection): Promise<number> {
    const [resultado] = await conn.execute<ResultSetHeader>(`
        INSERT INTO carteiras (usuario_id)
        VALUES (?)
    `, [usuario_id]);

    return resultado.insertId;
};

export async function buscarCarteiraPorUsuarioId(usuarioId: number): Promise<CarteiraRow | null> {
    const [resultado] = await pool.execute<CarteiraRow[]>(`
        SELECT id, usuario_id, saldo_em_centavos FROM carteiras
        WHERE usuario_id = ?
    `, [usuarioId]);

    return resultado[0] ?? null;
};