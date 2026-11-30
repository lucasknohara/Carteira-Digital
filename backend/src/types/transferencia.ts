type StatusTransferencia = "PENDENTE" | "CONCLUIDA" | "REJEITADA";

interface Transferencia {
    id: number;
    valorEmCentavos: number;
    descricao?: string;
    status: StatusTransferencia;
};

function validarValorTransferencia(valorEmCentavos: number): boolean {
    return Number.isSafeInteger(valorEmCentavos) && valorEmCentavos > 0;
};

function possuiSaldo(saldoEmCentavos: number, valorEmCentavos: number): boolean {
    return saldoEmCentavos >= valorEmCentavos;
};