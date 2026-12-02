import { buscarCarteiraPorUsuarioId } from "../models/carteiraModel.js";
import { AppError } from "../errors/AppError.js";

import type { MinhaCarteiraDTO } from "../types/carteiras.js";

export async function buscarCarteiraService(usuarioId: number): Promise<MinhaCarteiraDTO> {
    const carteiraExistente = await buscarCarteiraPorUsuarioId(usuarioId);

    if (carteiraExistente === null) {
        throw new AppError("Carteira não encontrada!", 404);
    }

    return {
        id: carteiraExistente.id,
        saldoEmCentavos: carteiraExistente.saldo_em_centavos,
    };
};