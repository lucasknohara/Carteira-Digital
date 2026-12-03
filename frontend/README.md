# Digital Wallet — Front-end

Front-end em React + TypeScript + Vite para integrar com o backend Express da Digital Wallet.

## Requisitos

- Node.js 20 ou superior (recomendado: Node.js 22).
- Backend da Digital Wallet em execução.
- Endpoints do backend disponíveis sob o prefixo `/api`.

## 1. Instalação

Na pasta `frontend`:

```bash
npm install
```

Crie o arquivo `.env` a partir do exemplo:

```bash
cp .env.example .env
```

No Windows PowerShell, também é possível copiar manualmente `.env.example` para `.env`.

Configure a URL base do backend no `.env`:

```env
VITE_API_URL=http://localhost:3001
```

Altere a porta caso seu backend utilize outra. Não coloque `/api` no final: o front-end já adiciona esse prefixo nas chamadas.

## 2. Configurar CORS no backend

Como Vite e Express rodam em origens/portas diferentes, o backend precisa permitir a origem `http://localhost:5173`.

Se o CORS ainda não estiver configurado, instale no backend:

```bash
npm install cors
npm install -D @types/cors
```

No `app.ts`, antes de registrar as rotas, configure:

```ts
import cors from "cors";

app.use(cors({
    origin: "http://localhost:5173",
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "Idempotency-Key"]
}));
```

Mantenha também `express.json()` antes das rotas. Se o backend já tiver CORS configurado, apenas confira se `http://localhost:5173` e o header `Idempotency-Key` estão permitidos.

## 3. Executar

Com o backend ativo, rode na pasta `frontend`:

```bash
npm run dev
```

Abra `http://localhost:5173`.

Para gerar a versão de produção:

```bash
npm run build
```

Os arquivos compilados ficam em `dist/`.

## Telas incluídas

- `/login` — autenticação.
- `/register` — cadastro de usuário.
- `/app` — visão geral e saldo da carteira.
- `/app/pix` — cadastro e listagem de chaves PIX.
- `/app/transferir` — transferência entre carteiras via chave PIX.
- `/app/extrato` — extrato com paginação.

As páginas internas exigem um JWT. O token e os dados básicos do usuário ficam em `sessionStorage` nesta versão de desenvolvimento.

## Contrato esperado do backend

O front-end foi conectado aos caminhos e formatos que construímos durante o projeto:

| Método | Endpoint | Uso |
|---|---|---|
| POST | `/api/auth/register` | Cadastro `{ nome, email, senha }` |
| POST | `/api/auth/login` | Login `{ email, senha }`, resposta `{ token, usuario }` |
| GET | `/api/wallet/me` | Carteira com `saldoEmCentavos` (ou `saldo_em_centavos`) |
| GET | `/api/pix/keys` | Lista das chaves PIX |
| POST | `/api/pix/keys` | Cadastro `{ tipo, chave }` |
| POST | `/api/transfers` | Transferência + header `Idempotency-Key` |
| GET | `/api/transactions?page=1&limit=10` | Extrato paginado |

### Formato esperado da resposta do extrato

```json
{
  "lancamentos": [],
  "paginacao": {
    "pagina": 1,
    "limite": 10,
    "total": 0,
    "totalPaginas": 0
  }
}
```

### Observações de integração

- A tela PIX aceita tanto `chave` quanto `chavePix` no retorno da listagem, porque o nome do campo no DTO foi ajustado durante o desenvolvimento do backend.
- O saldo e os valores de transferência são tratados como centavos em string para preservar precisão monetária.
- A tela de transferência cria uma chave idempotente por tentativa lógica e reutiliza a mesma chave ao repetir o mesmo payload na sessão, evitando gerar uma nova operação quando o usuário tenta novamente após uma falha de rede.
- O front-end não implementa exclusão de chaves, depósitos, alteração cadastral ou recuperação de senha, pois esses endpoints não foram desenvolvidos no backend até aqui.

## Direção visual

A interface usa uma linguagem mais editorial e discreta: fundo em tom de papel, navegação verde-pinho, acentos em verde-lima e tipografia Space Grotesk + DM Sans. O objetivo é priorizar contraste, leitura e hierarquia, sem depender de gradientes decorativos ou elementos de interface que ainda não têm comportamento no backend.

As telas foram ajustadas para desktop e celular. A navegação lateral vira um menu recolhível em telas menores.

## Segurança

O armazenamento do JWT em `sessionStorage` é uma escolha prática para desenvolvimento e integração local. Para um produto real, avalie uma estratégia com cookies `HttpOnly`, `Secure` e `SameSite`, proteção CSRF quando aplicável, CSP e revisão de XSS. Não exponha segredos do backend em variáveis `VITE_*`: elas são incorporadas ao bundle público.
