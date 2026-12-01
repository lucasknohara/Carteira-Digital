export interface Usuario {
    id: number;
    nome: string;
    email: string;
    ativo: boolean;
    criadoEm?: Date;
};

export interface CadastroUsuarioDTO {
    nome: string;
    email: string;
    senha: string;
};