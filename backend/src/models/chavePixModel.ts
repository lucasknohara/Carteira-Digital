import type { ResultSetHeader } from "mysql2";
import type { RowDataPacket } from "mysql2";

import type { TipoChavePix } from "../types/pix.js";
import pool from "../config/database.js";

interface ChavePixRow extends RowDataPacket {
    id: number;
    carteira_id: number;
};

export async function buscarChavePix(chavePix: string): Promise<ChavePixRow | null> {
    const [resultado] = await pool.execute<ChavePixRow[]>(`
        SELECT id, carteira_id FROM chaves_pix
        WHERE chave_pix = ?
    `, [chavePix]);

    return resultado[0] ?? null;
};

export async function criarChavePix(carteiraId: number, tipo: TipoChavePix, chave: string): Promise<number> {
    const [resultado] = await pool.execute<ResultSetHeader>(`
        INSERT INTO chaves_pix (carteira_id, tipo, chave_pix)
        VALUES (?, ?, ?)
    `, [carteiraId, tipo, chave]);

    return resultado.insertId;
};