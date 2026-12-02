export type TipoChavePix =
    | "CPF"
    | "EMAIL"
    | "TELEFONE"
;

export interface CadastroChavePixDTO {
    tipo: TipoChavePix;
    chave: string;
};