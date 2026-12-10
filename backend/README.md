# Flicksy Backend (TypeScript)

Primeira API real do Flicksy. Nesta versão o backend guarda os dados editáveis do perfil e recebe a foto de perfil.

## Stack

- Node.js
- TypeScript
- Express
- Prisma ORM
- SQLite para desenvolvimento local
- Firebase Authentication para autenticação
- Multer para upload local de imagens

> SQLite foi escolhido nesta primeira versão porque não obriga a instalar PostgreSQL só para aprender o fluxo frontend → API → base de dados. O Prisma permite migrar para PostgreSQL mais tarde com poucas alterações.

## Dados guardados

A tabela `UserProfile` guarda:

- `firebaseUid`
- `email`
- `username`
- `displayName`
- `bio`
- `photoURL`
- datas de criação/alteração

O Firebase continua responsável pelo login. O backend valida o Firebase ID token recebido do frontend antes de ler ou alterar o perfil.

## Endpoints

```text
GET  /api/health
GET  /api/profile
PUT  /api/profile
POST /api/profile/photo
```

Os endpoints de perfil precisam do header:

```text
Authorization: Bearer <firebase-id-token>
```

## Arrancar o backend

```bash
cd backend
cp .env.example .env
npm install
npm run db:push
npm run dev
```

API:

```text
http://localhost:3000
```

Prisma Studio para veres os utilizadores/perfis guardados:

```bash
npm run db:studio
```

## Nota sobre Firebase Admin

Para validar Firebase ID tokens no backend, o Admin SDK precisa de credenciais de uma Service Account. Cria uma Service Account no Firebase/Google Cloud e define:

```bash
export GOOGLE_APPLICATION_CREDENTIALS="/caminho/service-account.json"
```

Nunca envies esse JSON para o GitHub.

## Detalhes de filmes e séries

`GET /api/movies/:type/:id` aceita `movie` ou `tv` e um ID numérico do TMDB.
Configura `TMDB_ACCESS_TOKEN` para carregar a ficha, o elenco e o ID externo do IMDb.

Para apresentar dados da API oficial do IMDb, configura as quatro variáveis `IMDB_*`
do `.env.example` com os valores da subscrição IMDb Title and Name Essentials
no AWS Data Exchange. O SDK usa as credenciais AWS do ambiente, do perfil local
ou do IAM role. Quando a integração não está disponível, a ficha usa os dados
do TMDB e apresenta o link para o IMDb quando existe um ID externo.

[Configuração da API oficial do IMDb](https://data.imdb.com/documentation/api-documentation/getting-access/)

## Biblioteca pessoal

As rotas autenticadas `GET /api/profile/library` e
`GET /api/profile/library/:movieId` leem a atividade da conta. A rota
`PATCH /api/profile/library/:movieId` aceita `status` (`WATCHLIST`,
`WATCHED` ou `null`), `review` (texto de 1 a 5.000 caracteres ou `null` para apagar)
e `favorite` (`true` ou `false`).
Cada conta tem uma entrada por filme. A review, o favorito e o estado podem ser editados
independentemente. Executa `npm run db:push` no backend para criar a tabela.
