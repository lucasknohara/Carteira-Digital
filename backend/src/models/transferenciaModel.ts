import type { PoolConnection } from "mysql2/promise";
import type { ResultSetHeader } from "mysql2";
import type { RowDataPacket } from "mysql2"
import type { StatusTransferencia } from "../types/transferencia";

interface TransferenciaRow extends RowDataPacket {
    id: number;
    carteira_origem_id: number;
    carteira_destino_id: number;
    chave_pix_destino: string | null;
    valor_em_centavos: string;
    descricao: string | null;
    status: StatusTransferencia;
};

export async function criarTransferencia(
    carteiraOrigemId: number, 
    carteiraDestinoId: number, 
    chavePixDestino: string,
    valorEmCentavos: string, 
    descricao: string | null,
    idempotencyKey: string,
    conn: PoolConnection
): Promise<number> {
    const [resultado] = await conn.execute<ResultSetHeader>(`
        INSERT INTO transferencias (carteira_origem_id, carteira_destino_id, chave_pix_destino, valor_em_centavos, descricao, idempotency_key)
        VALUES (?, ?, ?, ?, ?, ?)
    `, [carteiraOrigemId, carteiraDestinoId, chavePixDestino, valorEmCentavos, descricao, idempotencyKey]);

    return resultado.insertId;
};

export async function buscarTransferenciaPorIdempotencia(carteiraOrigemId: number, idempotencyKey: string, conn: PoolConnection): Promise<TransferenciaRow | null> {
    const [resultado] = await conn.execute<TransferenciaRow[]>(`
        SELECT id, carteira_origem_id, carteira_destino_id, chave_pix_destino, valor_em_centavos, descricao, status FROM transferencias
        WHERE idempotency_key = ? AND carteira_origem_id = ?
    `, [idempotencyKey, carteiraOrigemId]);

    return resultado[0] ?? null;
};

export async function atualizarStatusTransferencia(transferenciaId: number, status: StatusTransferencia, conn: PoolConnection): Promise<void> {
    await conn.execute(`
        UPDATE transferencias
        SET status = ?
        WHERE id = ?
    `, [status, transferenciaId]);
};