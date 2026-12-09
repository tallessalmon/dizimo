# Dízimo — Paróquia Santa Rosa de Lima

Sistema de controle de dízimo e ofertório: cadastro de dizimistas, lançamentos com QR Code PIX, relatórios em PDF, painel de arrecadação e envio de mensagens e cartões de aniversário pelo WhatsApp.

A versão 2.0 junta os antigos repositórios `dizimo-backend` e `dizimo-frontend` em um único projeto. Em produção, a própria API serve o site, então é **um deploy só**.

```
apps/
├── api/   NestJS 12 + Prisma 7 + MySQL     → /api  (documentação em /api/docs)
└── web/   React 19 + Ant Design 6 + Vite 8 → servido pela API em produção
```

## Rodando no computador

Requisitos: Node.js 22.12 ou mais novo e um MySQL (ou `docker compose up -d`, que sobe um MySQL 8.4 local).

```bash
cp .env.example .env         # preencha DATABASE_URL e JWT_SECRET
npm install
npm run db:deploy            # aplica as migrations
ADMIN_PASSWORD=troque-esta npm run db:seed   # só em banco vazio: cria admin, comunidade e tema
npm run dev                  # API em :3000 e site em http://localhost:5173
```

Comandos úteis: `npm run build`, `npm start`, `npm test`, `npm run lint`.

## Deploy (Heroku ou similar)

1. Configure as variáveis do `.env.example` no servidor. `JWT_SECRET` precisa ter 32 caracteres ou mais.
2. O `heroku-postbuild` compila o site e a API e roda `prisma migrate deploy`.
3. O `Procfile` sobe `npm start`, e a API passa a servir o site e a `/api`.

**Banco existente:** as 18 migrations antigas foram mantidas com os mesmos nomes. Em produção só roda a nova (`add_search_indexes`), que **apenas cria índices**. Nenhum dado é alterado.

## O que mudou na 2.0

### Segurança
- **Chaves da AWS saíram do navegador.** Antes, `VITE_ACCESS_KEY_ID` e `VITE_SECRET_ACCESS_KEY` iam para o JavaScript público do site. Agora o upload de imagens passa pela API (`POST /api/uploads/image`). **Gere novas chaves na AWS e desative as antigas.**
- A API nunca mais devolve o hash das senhas (antes, `GET /users` retornava todos).
- O guard de autenticação passou a ser global e foram criados perfis: só administradores mexem em usuários, contas bancárias, comunidades, tema, mensagens e WhatsApp. Antes, qualquer usuário logado podia, por exemplo, criar um administrador, e `POST /theme` nem exigia login.
- Usuário comum só vê e lança dados da própria comunidade. A regra agora vale no servidor, não só na tela.
- `user_id` e `community` vêm do token, não do formulário.
- Validação de todos os dados de entrada (DTOs): campos desconhecidos são recusados.
- Usuários inativos não conseguem mais entrar.
- O login tem limite de tentativas, e há cabeçalhos de segurança (Helmet/CSP) e CORS restrito.
- O servidor não sobe se `JWT_SECRET` estiver vazio. Antes, o segredo virava a palavra `"undefined"`.
- **0 vulnerabilidades** no `npm audit`; antes eram dezenas, várias críticas.

### Correções
- Editar um usuário sem trocar a senha quebrava (o hash era calculado sobre `undefined`).
- O dízimo podia cair no mês anterior e o aniversário no dia anterior por causa do fuso. As datas agora são gravadas ao meio-dia, no horário de Brasília.
- O WhatsApp travava a subida da API inteira. Agora inicia em segundo plano e é opcional (`WHATSAPP_ENABLED`).
- O nome no cartão de aniversário é escapado antes de entrar no SVG.
- O PIX copia-e-cola é gerado por código próprio, conferido com o exemplo oficial do Banco Central. Saiu a biblioteca `qrcode-pix`, que estava sem manutenção.
- `chrome-aws-lambda` (abandonado) foi substituído pelo Chromium do Puppeteer 26 ou por `CHROME_EXECUTABLE_PATH`.

### Novidades
- Tela inicial com indicadores do mês e do ano, gráfico mês a mês, arrecadação por comunidade, divisão PIX/dinheiro e aniversariantes do mês com atalho para o WhatsApp.
- Botão **Lançar dízimo** sempre no topo, com busca de dizimista e QR Code PIX.
- Busca de dizimistas por nome (sem acento), CPF ou celular, filtro por comunidade, "último dízimo" e histórico carregado sob demanda.
- Edição de dizimista em formulário completo; administradores podem excluir lançamentos.
- Relatórios com filtro de período e comunidade na própria página, total, e PDF com data de geração.
- Página **WhatsApp**: mostra o status e o QR Code para conectar, sem precisar abrir o terminal do servidor.
- Página **Aparência** com prévia ao vivo do tema.
- Layout responsivo para celular e PWA atualizado.
- Fonte Atkinson Hyperlegible, feita para leitura fácil.
- Documentação da API em `/api/docs` e testes automáticos (`npm test`).

### Versões
NestJS 10 → 12, Prisma 5 → 7 (com driver adapter), React 18 → 19, Ant Design 5 → 6, Vite 5 → 8, react-router 6 → 8, TypeScript 5 → 6. `moment` foi trocado por `dayjs`, e saíram dependências sem uso (`primereact`, `chart.js`, `pdfmake`, `html2canvas`, `lodash`, máscaras etc.).

### Rotas da API (mudaram de nome)
| Antes | Agora |
|---|---|
| `/tithe` | `/api/tithes` |
| `/offertory` | `/api/offertories` |
| `/community` | `/api/communities` |
| `/tasks` | `/api/messages` |
| `/auth/checkToken` | `/api/auth/me` |
| — | `/api/dashboard`, `/api/settings`, `/api/uploads/image`, `/api/whatsapp/status` |
