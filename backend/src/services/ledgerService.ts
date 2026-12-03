import { AppError } from "../errors/AppError.js";
import { buscarCarteiraPorUsuarioId } from "../models/carteiraModel.js";
import { listarLancamentosPorCarteira, contarLancamentosPorCarteira } from "../models/ledgerModel.js";

import type { ExtratoPaginadoDTO } from "../types/ledger.js";

export async function listarExtratoService(usuarioId: number, pagina: number, limit: number): Promise<ExtratoPaginadoDTO> {
    if (!Number.isSafeInteger(pagina) || pagina <= 0) {
        throw new AppError("Erro de pagina!", 400);
    }

    if (!Number.isSafeInteger(limit) || limit < 1 || limit > 100) {
        throw new AppError("Erro de limit!", 400);
    }

    const offset = (pagina - 1) * limit;

    if (!Number.isSafeInteger(offset)) {
        throw new AppError("Paginação inválida!", 400);
    }

    const carteiraExiste = await buscarCarteiraPorUsuarioId(usuarioId);

    if (carteiraExiste === null) {
        throw new AppError("Carteira não encontrada!", 404);
    }

    const total = await contarLancamentosPorCarteira(carteiraExiste.id);

    const resultado = await listarLancamentosPorCarteira(carteiraExiste.id, limit, offset);

    const lancamentos = resultado.map(lancamento => ({
        id: lancamento.id,
        transferenciaId: lancamento.transferencia_id,
        tipo: lancamento.tipo,
        valorEmCentavos: lancamento.valor_em_centavos,
        descricao: lancamento.descricao,
        status: lancamento.status,
        carteiraContraparteId: lancamento.carteira_contraparte_id,
        criadoEm: lancamento.criado_em.toISOString()
    }));

    return {
        lancamentos,
        paginacao: {
            pagina,
            limite: limit,
            total,
            totalPaginas: Math.ceil(total / limit)
        }
    };
};