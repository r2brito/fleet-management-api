# Fleet Management API (Aivacol)

API REST para gerenciamento de frota — teste técnico backend.

## Tecnologias

- NestJS 10, TypeScript
- SQL Server + TypeORM
- Redis (cache de veículos)
- JWT + bcrypt
- MongoDB (auditoria)
- RabbitMQ (eventos de veículos)
- Jest (cobertura ≥ 80%)
- Swagger em `/api/docs`

## Arquitetura

```text
src/
├── modules/   auth, users, brands, models, vehicles, audit
├── shared/    cache, database, exceptions, guards, messaging
├── config/
├── seeds/
└── main.ts
```

## Pré-requisitos

- Node.js 20+
- pnpm
- Docker (opcional, stack completa)

## Configuração

```bash
cp .env.example .env
```

Ajuste variáveis conforme ambiente (SQL Server, Redis, MongoDB, RabbitMQ, JWT).

**Importante:** `DB_PASSWORD` no `.env` deve ser igual a `MSSQL_SA_PASSWORD` do Docker Compose (padrão: `Passw0rd`). Se o login do SQL Server falhar após mudar a senha, recrie o volume:

```bash
docker compose down -v
docker compose up -d sqlserver sqlserver-init redis mongodb rabbitmq
```

## Execução local

```bash
pnpm install
pnpm run start:dev
```

Com Docker (SQL Server, Redis, MongoDB, RabbitMQ):

```bash
docker compose up -d sqlserver sqlserver-init redis mongodb rabbitmq
# sqlserver-init cria fleet_db automaticamente após o SQL Server ficar saudável
pnpm run seed
pnpm run start:dev
```

## Migrations

Com banco configurado no `.env`:

```bash
pnpm run migration:run
```

Em `development`, `synchronize` pode criar tabelas automaticamente (ver `DatabaseModule`).

## Seed

```bash
pnpm run seed
```

O seed executa em ordem:

1. Usuário administrador (`admin@aivacol.com` / `123456`, nickname: `aivacol`)
2. Veículos definidos em `src/seeds/seed_vehicles.json`

O arquivo `seed_vehicles.json` contém placas, chassi, renavam, ano e referências por nome de marca/modelo. A execução é idempotente: registros já existentes (mesmo e-mail ou placa) são ignorados.

Após o seed, autentique-se e liste os veículos:

```bash
curl -s -X POST http://localhost:3000/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"admin@aivacol.com","password":"123456"}'
# Use o accessToken retornado em GET /vehicles
```

## Testes

```bash
pnpm run test
pnpm run test:cov
```

## Swagger

Após subir a API: [http://localhost:3000/api/docs](http://localhost:3000/api/docs)

1. `POST /auth/login` com email/senha do seed
2. Authorize com o `accessToken` retornado

## Endpoints principais

| Módulo   | Rotas |
|----------|-------|
| Auth     | `POST /auth/login` (público) |
| Users    | CRUD `/users` |
| Brands   | CRUD `/brands` |
| Models   | CRUD `/models` |
| Vehicles | CRUD `/vehicles` (cache em GET) |

Todas as rotas exceto login exigem header `Authorization: Bearer <token>`.

## Docker (stack completa)

```bash
docker compose up --build
```

## Scripts

| Script | Descrição |
|--------|-----------|
| `start:dev` | Desenvolvimento com watch |
| `build` | Compila TypeScript |
| `test` / `test:cov` | Testes e cobertura |
| `seed` | Usuário administrador |
| `migration:run` | Executa migrations TypeORM |
