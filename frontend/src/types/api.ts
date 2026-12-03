export type TipoChavePix = 'CPF' | 'EMAIL' | 'TELEFONE';
export type TipoLedger = 'DEBIT' | 'CREDIT';
export type StatusTransferencia = 'PENDENTE' | 'CONCLUIDA' | 'REJEITADA';

export interface Usuario {
  id: number;
  nome: string;
  email: string;
}

export interface LoginResponse {
  token: string;
  usuario: Usuario;
}

export interface CarteiraResponse {
  id: number;
  saldoEmCentavos?: string;
  saldo_em_centavos?: string;
}

export interface ChavePix {
  id: number;
  tipo: TipoChavePix;
  chave?: string;
  chavePix?: string;
  criadoEm?: string;
  criado_em?: string;
}

export interface LancamentoExtrato {
  id: number;
  transferenciaId: number;
  tipo: TipoLedger;
  valorEmCentavos: string;
  descricao: string | null;
  status: StatusTransferencia;
  chavePixDestino: string | null;
  criadoEm: string;
}

export interface ExtratoPaginado {
  lancamentos: LancamentoExtrato[];
  paginacao: {
    pagina: number;
    limite: number;
    total: number;
    totalPaginas: number;
  };
}

export interface TransferenciaResponse {
  id: number;
  status: StatusTransferencia;
  valorEmCentavos: string;
  message?: string;
}

export interface ApiErrorBody {
  message?: string;
  error?: string;
}
