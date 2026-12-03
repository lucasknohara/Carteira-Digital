import type { ApiErrorBody } from '../types/api';

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:3001'
).trim().replace(/\/+$/, '');

export class ApiError extends Error {
  readonly status: number;
  readonly payload: unknown;

  constructor(message: string, status: number, payload: unknown = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.payload = payload;
  }
}

interface ApiOptions extends RequestInit {
  auth?: boolean;
}

// Extrai uma mensagem compreensível do erro retornado pelo Backend.

function getErrorMessage(payload: unknown, status: number): string {
  let backendMessage: string | null = null;

  if (payload !== null && typeof payload === 'object') {
    const body = payload as {
      message?: unknown;
      error?: unknown;
    };

    if (typeof body.message === 'string') {
      backendMessage = body.message.trim();
    } else if (typeof body.error === 'string') {
      backendMessage = body.error.trim();
    }
  }

  // Mensagens conhecidas e apropriadas para o usuário.
  const friendlyMessages: Record<string, string> = {
    'e-mail ou senha inválidos!':
      'E-mail ou senha incorretos. Confira seus dados e tente novamente.',

    'chave pix já cadastrada!':
      'Essa chave PIX já está cadastrada.',

    'chave pix não encontrada!':
      'Não encontramos uma chave PIX com esses dados.',

    'saldo insuficiente!':
      'Você não possui saldo suficiente para realizar essa transferência.',

    'carteira não encontrada!':
      'Não conseguimos localizar sua carteira.',

    'usuário não autenticado!':
      'Sua sessão expirou. Entre novamente para continuar.',

    'token inválido ou expirado!':
      'Sua sessão expirou. Entre novamente para continuar.',

    'não é possível transferir para sua própria carteira!':
      'Você não pode transferir dinheiro para sua própria carteira.',

    'chave de idempotência já utilizada em outra operação!':
      'Essa solicitação já foi utilizada em outra transferência.',

    'tipo inválido!':
      'Selecione um tipo de chave PIX válido.',

    'chave inválida!':
      'Confira os dados da chave PIX e tente novamente.',
  };

  if (backendMessage) {
    const normalized = backendMessage.toLocaleLowerCase('pt-BR');

    const friendlyMessage = friendlyMessages[normalized];

    if (friendlyMessage) {
      return friendlyMessage;
    }
  }

  // Mensagens genéricas para erros não reconhecidos.
  switch (status) {
    case 400:
      return 'Confira os dados informados e tente novamente.';

    case 401:
      return 'Sua sessão expirou. Entre novamente.';

    case 403:
      return 'Você não tem permissão para realizar essa ação.';

    case 404:
      return 'Não encontramos as informações solicitadas.';

    case 409:
      return 'Essa operação não pode ser realizada porque existe um conflito.';

    case 422:
      return 'Não foi possível concluir essa operação. Confira os dados e tente novamente.';

    case 500:
      return 'Tivemos um problema interno. Tente novamente mais tarde.';

    default:
      return 'Não foi possível concluir sua solicitação. Tente novamente.';
  }
}

// Converte a resposta HTTP para JSON, quando possível.
async function parseResponse(response: Response): Promise<unknown> {
  const text = await response.text();

  if (!text) {
    return null;
  }

  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

export async function apiRequest<T>(
  path: string,
  options: ApiOptions = {}
): Promise<T> {
  const {
    auth = true,
    headers,
    ...requestOptions
  } = options;

  const requestHeaders = new Headers(headers);

  // Informa que esperamos receber JSON.
  if (!requestHeaders.has('Accept')) {
    requestHeaders.set('Accept', 'application/json');
  }

  // Define o Content-Type para requisições com JSON.
  if (
    typeof requestOptions.body === 'string' &&
    !requestHeaders.has('Content-Type')
  ) {
    requestHeaders.set('Content-Type', 'application/json');
  }

  // Adiciona o JWT nas requisições autenticadas.
  const token = auth ? sessionStorage.getItem('dw_token') : null;

  if (token) {
    requestHeaders.set('Authorization', `Bearer ${token}`);
  } else if (!auth) {
    requestHeaders.delete('Authorization');
  }

  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const url = `${API_BASE_URL}${normalizedPath}`;

  let response: Response;

  try {
    response = await fetch(url, {
      ...requestOptions,
      headers: requestHeaders,
    });
  } catch {
    throw new ApiError(
      'Não foi possível conectar ao servidor. Confira se o backend está ativo.',
      0
    );
  }

  const payload = await parseResponse(response);

  if (!response.ok) {
    throw new ApiError(
      getErrorMessage(payload, response.status),
      response.status,
      payload
    );
  }

  return payload as T;
}

// Endpoints atuais do Backend.
export const apiPaths = {
  register: '/api/usuario/registrar',
  login: '/api/usuario/login',
  wallet: '/api/carteira/me',
  pixKeys: '/api/pix/chaves',
  transfers: '/api/transferencia',
  transactions: '/api/transacoes',
};
