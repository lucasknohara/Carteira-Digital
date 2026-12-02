export type StatusTransferencia =
    | "PENDENTE"
    | "CONCLUIDA"
    | "REJEITADA"
;

export interface CriarTransferenciaDTO {
    chavePixDestino: string;
    valorEmCentavos: string;
    descricao?: string | null;
};

export interface TransferenciaResultadoDTO {
    id: number;
    status: StatusTransferencia;
    valorEmCentavos: string;
}