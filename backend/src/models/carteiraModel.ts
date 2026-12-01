import type { PoolConnection } from "mysql2/promise";
import type { ResultSetHeader } from "mysql2";

export async function criarCarteira(usuario_id: number, conn: PoolConnection): Promise<number> {
    const [resultado] = await conn.execute<ResultSetHeader>(`
        INSERT INTO carteiras (usuario_id)
        VALUES (?)
    `, [usuario_id]);

    return resultado.insertId;
};
