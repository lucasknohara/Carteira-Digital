import { buscarChavePix, criarChavePix, listarChavePixPorCarteira } from "../models/chavePixModel.js";
import { AppError } from "../errors/AppError.js";

import type { CadastroChavePixDTO, ChavePixListaDTO, TipoChavePix } from "../types/pix.js";
import { buscarCarteiraPorUsuarioId } from "../models/carteiraModel.js";

export async function cadastrarChavePixService(usuarioId: number, dados: CadastroChavePixDTO): Promise<number> {
    let chavePix = dados.chave.trim();
    const tiposPermitidos: TipoChavePix[] = [
        "CPF",
        "EMAIL",
        "TELEFONE"
    ];        
    
    if (!tiposPermitidos.includes(dados.tipo)) {
        throw new AppError("Tipo inválido!", 400);
    }  
    
    if (dados.tipo === "EMAIL") {
        chavePix = chavePix.toLowerCase();
    }

    if (dados.tipo === "CPF" || dados.tipo === "TELEFONE") {
        chavePix = chavePix.replace(/\D/g, "");
    }  
    
    if (chavePix === "") {
        throw new AppError("Chave inválida!", 400);
    }

    const carteiraExistente = await buscarCarteiraPorUsuarioId(usuarioId);

    if (carteiraExistente === null) {
       throw new AppError("Carteira não encontrada!", 404);
    }

    const chavePixExistente = await buscarChavePix(chavePix);

    if (chavePixExistente !== null) {
        throw new AppError("Chave PIX já cadastrada!", 409);
    }

    const resultado = await criarChavePix(carteiraExistente.id, dados.tipo, chavePix);

    return resultado;
};

export async function listarChavesPixPorCarteiraService(usuarioId: number): Promise<ChavePixListaDTO[]> {
    const carteiraExistente = await buscarCarteiraPorUsuarioId(usuarioId);

    if (carteiraExistente === null) {
       throw new AppError("Carteira não encontrada!", 404);
    }

    const chaves = await listarChavePixPorCarteira(carteiraExistente.id);

    return chaves.map(chave => ({
        id: chave.id,
        chavePix: chave.chave_pix,
        tipo: chave.tipo,
        criadoEm: chave.criado_em.toISOString()
    }));
};