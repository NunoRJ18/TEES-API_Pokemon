# Pokemon Manager API

[![CI](https://github.com/NunoRJ18/TEES-API_Pokemon/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/NunoRJ18/TEES-API_Pokemon/actions/workflows/ci.yml)

API REST em TypeScript e Express para um catálogo local de Pokémon e times de treinadores. Projeto da disciplina de Tópicos Especiais em Engenharia de Software.

O catálogo e os times são persistidos em PostgreSQL com Prisma 7 e o adaptador `@prisma/adapter-pg`. A consulta e a captura buscam dados na PokéAPI. A Entrega 3 acrescenta autenticação, permissões por papel e proteções HTTP.

**Produção:** [API no Render](https://pokemon-manager-api.onrender.com) · [Swagger](https://pokemon-manager-api.onrender.com/api/docs/) · [Healthcheck](https://pokemon-manager-api.onrender.com/health).

**Desenvolvimento:** [Swagger local](http://localhost:3000/api/docs).

## Tecnologias

Node.js 24, TypeScript, Express, Prisma 7, PostgreSQL, Zod, JWT, Swagger/OpenAPI, Docker Compose, Vitest, Supertest e GitHub Actions.

## Executar com Docker

Com o Docker ativo, crie o `.env` a partir de `.env.example` se ainda não tiver um. Gere uma chave aleatória de 64 caracteres para `JWT_SECRET` com o comando abaixo e coloque o resultado no `.env` local. Preserve o segredo fora do Git.

```powershell
node -p "require('node:crypto').randomBytes(32).toString('hex')"
docker compose up -d --build --wait
docker compose ps
```

O Compose inicia PostgreSQL, pgAdmin e a API. A imagem da API roda como o usuário `node` e aplica as migrations com `prisma migrate deploy` antes de iniciar o servidor. Com as portas padrão, [Swagger](http://localhost:3000/api/docs), [healthcheck](http://localhost:3000/health) e [pgAdmin](http://localhost:8080) ficam disponíveis. O healthcheck responde `200` quando o PostgreSQL responde e `503` quando a aplicação não consegue consultá-lo.

Ao parar a API, o Docker envia `SIGTERM`. O Node para de aceitar conexões, aguarda o fim das requisições em andamento e desconecta o Prisma.

## Executar no Windows sem container para a API

Com Node.js 24, o `.env` configurado e a porta da API livre, execute estes comandos. O PostgreSQL continua no Docker e a API roda no host. A `DATABASE_URL` do exemplo usa `localhost`. O `prisma.config.ts` carrega essa URL para os comandos da CLI.

```powershell
docker compose up -d postgres
npm.cmd ci
npm.cmd exec -- prisma migrate deploy
npm.cmd run prisma:generate
npm.cmd run dev
```

Use `npm.cmd run lint` para verificar o estilo e `npm.cmd run build` para gerar o OpenAPI, compilar TypeScript e resolver os aliases. Também é possível regenerar somente a documentação com `npm.cmd run swagger`.

## Testes automatizados

Os testes unitários rodam sem Docker. Os testes de integração usam Supertest, os middlewares reais e um PostgreSQL separado. A PokéAPI é simulada para que a suíte funcione sem chamadas externas.

```powershell
npm.cmd ci
npm.cmd run prisma:generate
npm.cmd run test:unit
docker compose -p pokemon-manager-api-tests -f docker-compose.test.yml up -d --wait
npm.cmd run test:integration
```

Com o banco de teste ativo, `npm.cmd test` executa as duas suítes. O Vitest aplica as migrations ao iniciar a integração. O banco padrão fica em `127.0.0.1:55432` e o container usa armazenamento temporário. Para usar outro PostgreSQL local de testes, defina `TEST_DATABASE_URL` com um nome de banco terminado em `_test`. A configuração de testes não usa a `DATABASE_URL` da aplicação para escolher o banco.

Ao terminar, use `docker compose -p pokemon-manager-api-tests -f docker-compose.test.yml down` para desligar o banco de teste.

## Integração contínua

O [workflow de CI](.github/workflows/ci.yml) roda em pushes e pull requests. Ele usa Node.js 24 e PostgreSQL 16 temporário, instala as dependências com `npm ci`, gera o Prisma Client e executa lint, checagem de tipos, testes e build. Durante a suíte de integração, o Vitest aplica as migrations no banco de teste do job. O resultado fica na aba **Actions** do GitHub.

## Deploy acadêmico no Render e Neon

1. No Neon, crie um banco PostgreSQL exclusivo para a API. Em **Connect**, obtenha as duas URLs TLS do mesmo banco. A URL com pooling será usada pela aplicação, e a conexão direta pelas migrations.
2. No Render, use **New → Blueprint** e conecte o repositório GitHub. O `render.yaml` seleciona a branch `main`, o Dockerfile, o plano gratuito e o healthcheck `/health`. Na configuração inicial, preencha `DATABASE_URL` com a URL com pooling e `DATABASE_URL_UNPOOLED` com a URL direta. O Render gera `JWT_SECRET`.
3. Confira a execução do CI no GitHub e os logs de deploy no Render. O container executa `prisma migrate deploy` antes de iniciar a API. Use a URL pública fornecida pelo painel para abrir `/health` e `/api/docs`.

Mantenha as URLs do banco e os segredos no painel do Render. O CI usa um banco próprio. `TRUST_PROXY_HOPS=1` é a configuração do serviço atrás do proxy do Render. A configuração local usa `0`.

## Endpoints

| Método | Rota | Acesso |
| --- | --- | --- |
| GET | `/health` | Público, verifica a conexão com o PostgreSQL |
| GET | `/api/docs` | Público, documentação Swagger |
| GET | `/api/v1/pokemons` e `?type=fire` | Público |
| GET, PUT, DELETE | `/api/v1/pokemons/:id` | Público |
| POST | `/api/v1/pokemons` | Público |
| GET | `/api/v1/pokedex/search?name=pikachu` | Público |
| POST | `/api/v1/trainers` | Público, cadastro anterior apenas com nome |
| GET | `/api/v1/trainers/:trainerId/team` | Público, lista o time ativo |
| POST | `/api/v1/trainers/:trainerId/captures` | Bearer do treinador indicado na URL |
| POST | `/api/v1/auth/register` | Público, cadastro com credenciais |
| POST | `/api/v1/auth/login` | Público, recebe e-mail e senha |
| POST | `/api/v1/auth/refresh-token` | Cookie `refreshToken` e corpo JSON `{}` |
| POST | `/api/v1/me/team/catch` | Bearer do treinador autenticado |
| DELETE | `/api/v1/me/team/:captureId` | Bearer do dono da captura |
| PATCH | `/api/v1/trainers/:id/role` | Bearer de `GYM_LEADER` ou `ADMIN` |

## Testar a Entrega 3

1. Faça `POST /api/v1/auth/register` com `{"name":"Ash","email":"ash@example.com","password":"Uma frase de teste 2026!"}`. Use dados fictícios e um e-mail ainda livre. A resposta `201` contém o perfil com papel `TRAINER`.
2. Faça `POST /api/v1/auth/login` com o mesmo e-mail e senha. O JSON retorna `data.accessToken` e o servidor envia o refresh token por cookie `HttpOnly`. No Swagger, clique em **Authorize** e cole somente o JWT em `bearerAuth`. No Insomnia, use a autenticação **Bearer Token**. Faça login na mesma origem para reutilizar o cookie na renovação.
3. Faça `POST /api/v1/me/team/catch` com `{"pokemonName":"pikachu"}`. Use o ID em `data.id` para testar `DELETE /api/v1/me/team/:captureId`. Um segundo treinador recebe `404`; o dono recebe `204` e a captura deixa de aparecer no time ativo.
4. No ambiente local de demonstração, use `npm.cmd run prisma:studio` para atribuir `ADMIN` a uma conta de teste já cadastrada. Em `PATCH /api/v1/trainers/:id/role`, envie `{"role":"GYM_LEADER"}`. Uma conta comum recebe `403`, enquanto a conta administradora recebe `200` ao alterar o papel de outra conta.

## Segurança e arquitetura

- O middleware JWT verifica a assinatura e a expiração e disponibiliza o ID do treinador. O middleware de autorização lê o papel atual no banco, inclusive para tokens emitidos antes de uma promoção ou de um rebaixamento.
- `GYM_LEADER` pode alterar outras contas entre `TRAINER` e `GYM_LEADER`. `ADMIN` pode conceder e remover o papel `ADMIN` de outras contas. A rota bloqueia mudanças do próprio papel.
- O servidor guarda hashes de senha com bcrypt e hashes de refresh tokens no PostgreSQL. A renovação substitui o refresh token anterior. O cookie usa `SameSite=Strict` e ganha `Secure` em produção, onde deve ser usado HTTPS.
- Zod valida o ambiente e as requisições. Helmet adiciona cabeçalhos de segurança, CORS lê as origens de `CORS_ORIGINS` e o limitador retorna `429` após 100 requisições por IP em 15 minutos na API ou 5 em 5 minutos na autenticação.
- Domínio e aplicação concentram contratos e regras dos casos de uso. Infraestrutura contém Prisma, integração com a PokéAPI e a camada HTTP. As factories e a configuração do servidor ficam em `src/main`.
