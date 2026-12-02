import type { ResultSetHeader } from "mysql2";
import type { RowDataPacket } from "mysql2";

import type { TipoChavePix } from "../types/pix.js";
import pool from "../config/database.js";

interface ChavePixRow extends RowDataPacket {
    id: number;
    carteira_id: number;
};

interface ChavePixListaRow extends RowDataPacket {
    id: number;
    chave_pix: string;
    tipo: TipoChavePix;
    criado_em: Date;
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

export async function listarChavePixPorCarteira(carteiraId: number): Promise<ChavePixListaRow[]>{
    const [resultado] = await pool.execute<ChavePixListaRow[]>(`
        SELECT id, chave_pix, tipo, criado_em FROM chaves_pix
        WHERE carteira_id = ?
        ORDER BY criado_em DESC
    `, [carteiraId]);

    return resultado;
};