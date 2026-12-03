import pool from "../config/database.js";
import { AppError } from "../errors/AppError.js";

import { buscarCarteiraPorUsuarioId, buscarCarteiraParaTransferencia, atualizarSaldoCarteira } from "../models/carteiraModel.js";

import { buscarChavePix } from "../models/chavePixModel.js";

import { criarTransferencia, buscarTransferenciaPorIdempotencia, atualizarStatusTransferencia } from "../models/transferenciaModel.js";

import { criarLancamentoLedger } from "../models/ledgerModel.js";

import type { CriarTransferenciaDTO, TransferenciaResultadoDTO } from "../types/transferencia.js";

const MAX_BIGINT_UNSIGNED = 18446744073709551615n;

export async function realizarTransferenciaService(usuarioId: number, dados: CriarTransferenciaDTO, idempotencyKey: string ): Promise<TransferenciaResultadoDTO> {
    if (!Number.isSafeInteger(usuarioId) || usuarioId <= 0) {
        throw new AppError("Usuário inválido!", 400);
    }

    if (typeof dados?.chavePixDestino !== "string" || dados.chavePixDestino.trim() === "") {
        throw new AppError("Chave PIX de destino inválida!", 400);
    }

    if (typeof dados.valorEmCentavos !== "string" || !/^[1-9]\d*$/.test(dados.valorEmCentavos)) {
        throw new AppError("Valor da transferência inválido!", 400);
    }

    const valor = BigInt(dados.valorEmCentavos);

    if (valor > MAX_BIGINT_UNSIGNED) {
        throw new AppError("Valor da transferência excede o limite permitido!", 400);
    }

    const chaveIdempotencia =
        typeof idempotencyKey === "string"
            ? idempotencyKey.trim()
            : "";

    if (chaveIdempotencia === "" || chaveIdempotencia.length > 36) {
        throw new AppError("Chave de idempotência inválida!", 400);
    }

    if (dados.descricao !== undefined && dados.descricao !== null && typeof dados.descricao !== "string") {
        throw new AppError("Descrição inválida!", 400);
    }

    const descricao =
        typeof dados.descricao === "string"
            ? dados.descricao.trim() || null
            : null;

    if (descricao !== null && descricao.length > 255) {
        throw new AppError("Descrição muito longa!", 400);
    }
    const chaveInformada = dados.chavePixDestino.trim();

    const chavePixDestino = chaveInformada.includes("@")
        ? chaveInformada.toLowerCase()
        : chaveInformada.replace(/\D/g, "");

    if (chavePixDestino === "") {
        throw new AppError("Chave PIX de destino inválida!", 400);
    }
    const carteiraOrigemEncontrada = await buscarCarteiraPorUsuarioId(usuarioId);

    if (carteiraOrigemEncontrada === null) {
        throw new AppError("Carteira de origem não encontrada!", 404);
    }

    const chaveDestino = await buscarChavePix(chavePixDestino);

    if (chaveDestino === null) {
        throw new AppError("Chave PIX não encontrada!", 404);
    }

    const carteiraOrigemId = carteiraOrigemEncontrada.id;
    const carteiraDestinoId = chaveDestino.carteira_id;

    if (carteiraOrigemId === carteiraDestinoId) {
        throw new AppError("Não é possível transferir para sua própria carteira!", 400);
    }

    const conn = await pool.getConnection();
    let transacaoIniciada = false;

    try {
        await conn.beginTransaction();
        transacaoIniciada = true;

        const primeiroId = Math.min(carteiraOrigemId, carteiraDestinoId);

        const segundoId = Math.max(carteiraOrigemId, carteiraDestinoId);

        const primeiraCarteira = await buscarCarteiraParaTransferencia(primeiroId, conn);

        const segundaCarteira = await buscarCarteiraParaTransferencia(segundoId, conn);

        if (!primeiraCarteira || !segundaCarteira) {
            throw new AppError("Uma das carteiras não foi encontrada!", 404);
        }

        const carteiraOrigem =
            primeiraCarteira.id === carteiraOrigemId
                ? primeiraCarteira
                : segundaCarteira;

        const carteiraDestino =
            primeiraCarteira.id === carteiraDestinoId
                ? primeiraCarteira
                : segundaCarteira;

        const transferenciaExistente = await buscarTransferenciaPorIdempotencia(carteiraOrigemId, chaveIdempotencia, conn);

        if (transferenciaExistente !== null) {
            const mesmaSolicitacao =
                transferenciaExistente.carteira_destino_id === carteiraDestinoId &&
                transferenciaExistente.chave_pix_destino === chavePixDestino &&
                BigInt(transferenciaExistente.valor_em_centavos) === valor &&
                (transferenciaExistente.descricao ?? null) === descricao;

            if (!mesmaSolicitacao) {
                throw new AppError("Chave de idempotência já utilizada em outra operação!", 409);
            }

            await conn.commit();
            transacaoIniciada = false;

            return {
                id: transferenciaExistente.id,
                status: transferenciaExistente.status,
                valorEmCentavos: transferenciaExistente.valor_em_centavos
            };
        }

        const saldoOrigemAtual = BigInt(carteiraOrigem.saldo_em_centavos);

        const saldoDestinoAtual = BigInt(carteiraDestino.saldo_em_centavos);

        if (saldoOrigemAtual < valor) {
            throw new AppError("Saldo insuficiente!", 422);
        }

        const novoSaldoOrigem = saldoOrigemAtual - valor;
        const novoSaldoDestino = saldoDestinoAtual + valor;

        if (novoSaldoDestino > MAX_BIGINT_UNSIGNED) {
            throw new AppError("Saldo da carteira de destino excede o limite permitido!", 422);
        }

        const transferenciaId = await criarTransferencia(carteiraOrigemId, carteiraDestinoId, chavePixDestino, valor.toString(), descricao, chaveIdempotencia, conn);

        await atualizarSaldoCarteira(carteiraOrigemId, novoSaldoOrigem.toString(), conn);

        await atualizarSaldoCarteira(carteiraDestinoId, novoSaldoDestino.toString(), conn);

        await criarLancamentoLedger(transferenciaId, carteiraOrigemId, "DEBIT", valor.toString(), conn);

        await criarLancamentoLedger(transferenciaId, carteiraDestinoId, "CREDIT", valor.toString(), conn);

        await atualizarStatusTransferencia(transferenciaId, "CONCLUIDA", conn);

        await conn.commit();
        transacaoIniciada = false;

        return {
            id: transferenciaId,
            status: "CONCLUIDA",
            valorEmCentavos: valor.toString()
        };

    } catch (erro) {

        if (transacaoIniciada) {
            await conn.rollback();
        }

        throw erro;

    } finally {
        conn.release();
    };
};
