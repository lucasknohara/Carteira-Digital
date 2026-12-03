import type { PoolConnection } from "mysql2/promise";
import type { ResultSetHeader, RowDataPacket } from "mysql2";
import type { TipoLedger } from "../types/ledger.js";
import type { StatusTransferencia } from "../types/transferencia.js";
import pool from "../config/database.js";

interface LancamentoExtratoRow extends RowDataPacket {
    id: number;
    transferencia_id: number;
    tipo: TipoLedger;
    valor_em_centavos: string;
    descricao: string | null;
    status: StatusTransferencia;
    carteira_contraparte_id: number;
    criado_em: Date;
};

interface ContagemLancamentosRow extends RowDataPacket {
    total: string;
};

export async function criarLancamentoLedger(transferenciaId: number, carteiraId: number, tipo: TipoLedger, valorEmCentavos: string, conn: PoolConnection): Promise<number> {
    const [resultado] = await conn.execute<ResultSetHeader>(`
        INSERT INTO ledge (transferencia_id, carteira_id, tipo, valor_em_centavos)
        VALUES (?, ?, ?, ?)
    `, [transferenciaId, carteiraId, tipo, valorEmCentavos]);

    return resultado.insertId;
};

export async function listarLancamentosPorCarteira(carteiraId: number, limit: number, offset: number): Promise<LancamentoExtratoRow[]> {
    const [resultado] = await pool.execute<LancamentoExtratoRow[]>(`
        SELECT l.id, l.transferencia_id, l.tipo, l.valor_em_centavos, t.descricao, t.status, l.criado_em,

        CASE
            WHEN l.tipo = 'DEBIT'
                THEN t.carteira_destino_id
            WHEN l.tipo = 'CREDIT'
                THEN t.carteira_origem_id
        END AS carteira_contraparte_id
        
        FROM ledge l
        INNER JOIN transferencias t ON l.transferencia_id = t.id
        WHERE l.carteira_id = ?
        ORDER BY l.criado_em DESC, l.id DESC
        LIMIT ?
        OFFSET ?
    `, [carteiraId, limit, offset]);

    return resultado;
};

export async function contarLancamentosPorCarteira(carteiraId: number): Promise<number> {
    const [resultado] = await pool.execute<ContagemLancamentosRow[]>(`
        SELECT COUNT(*) AS total
        FROM ledge
        WHERE carteira_id = ?
    `, [carteiraId]);

    const total = Number(resultado[0].total);

    if (!Number.isSafeInteger(total)) {
        throw new Error("Quantidade de lançamentos inválida!");
    }

    return total;
};