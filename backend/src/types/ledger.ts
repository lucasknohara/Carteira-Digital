import type { StatusTransferencia } from "./transferencia.js";

export type TipoLedger = "CREDIT" | "DEBIT";

export interface ExtratoLancamentoDTO {
    id: number;
    transferenciaId: number;
    tipo: TipoLedger;
    valorEmCentavos: string;
    descricao: string | null;
    status: StatusTransferencia;
    chavePixDestino: string | null;
    criadoEm: string;
};

export interface ExtratoPaginadoDTO {
    lancamentos: ExtratoLancamentoDTO[];
    paginacao: {
        pagina: number;
        limite: number;
        total: number;
        totalPaginas: number;
    };
};