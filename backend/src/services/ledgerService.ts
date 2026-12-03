import { AppError } from "../errors/AppError.js";
import { buscarCarteiraPorUsuarioId } from "../models/carteiraModel.js";
import { listarLancamentosPorCarteira } from "../models/ledgerModel.js";

import type { ExtratoLancamentoDTO } from "../types/ledger.js";

export async function listarExtratoService(usuarioId: number): Promise<ExtratoLancamentoDTO[]> {
    const carteiraExiste = await buscarCarteiraPorUsuarioId(usuarioId);

    if (carteiraExiste === null) {
        throw new AppError("Carteira não encontrada!", 404);
    }

    const resultado = await listarLancamentosPorCarteira(carteiraExiste.id);

    return resultado.map(lancamento => ({
        id: lancamento.id,
        transferenciaId: lancamento.transferencia_id,
        tipo: lancamento.tipo,
        valorEmCentavos: lancamento.valor_em_centavos,
        descricao: lancamento.descricao,
        status: lancamento.status,
        carteiraContraparteId: lancamento.carteira_contraparte_id,
        criadoEm: lancamento.criado_em.toISOString()
    }));
};