import type { PoolConnection } from "mysql2/promise";
import type { ResultSetHeader } from "mysql2";
import { TipoLedger } from "../types/ledger";

export async function criarLancamentoLedger(transferenciaId: number, carteiraId: number, tipo: TipoLedger, valorEmCentavos: string, conn: PoolConnection): Promise<number> {
    const [resultado] = await conn.execute<ResultSetHeader>(`
        INSERT INTO ledge (transferencia_id, carteira_id, tipo, valor_em_centavos)
        VALUES (?, ?, ?, ?)
    `, [transferenciaId, carteiraId, tipo, valorEmCentavos]);

    return resultado.insertId;
};