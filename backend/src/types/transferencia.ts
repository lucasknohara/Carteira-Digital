export type StatusTransferencia = "PENDENTE" | "CONCLUIDA" | "REJEITADA";

export interface Transferencia {
    id: number;
    valorEmCentavos: number;
    descricao?: string;
    status: StatusTransferencia;
};

export function validarValorTransferencia(valorEmCentavos: number): boolean {
    return Number.isSafeInteger(valorEmCentavos) && valorEmCentavos > 0;
};

export function possuiSaldo(saldoEmCentavos: number, valorEmCentavos: number): boolean {
    return saldoEmCentavos >= valorEmCentavos;
};