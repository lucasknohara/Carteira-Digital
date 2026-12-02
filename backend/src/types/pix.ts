export type TipoChavePix =
    | "CPF"
    | "EMAIL"
    | "TELEFONE"
;

export interface CadastroChavePixDTO {
    tipo: TipoChavePix;
    chave: string;
};

export interface ChavePixListaDTO {
    id: number;
    chavePix: string;
    tipo: TipoChavePix;
    criadoEm: string;
}