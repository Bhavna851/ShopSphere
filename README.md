# ShopSphere

ShopSphere is a React and Vite e-commerce frontend with an Express and MongoDB backend.

## Prerequisites

- Node.js and npm
- MongoDB connection
- A long random JWT secret

## Frontend setup

From the project root:

```bash
npm install
npm run dev
```

The frontend uses relative `/api` requests. Vite proxies these requests to:

```text
http://localhost:5000
```

No frontend environment variables are currently required. Root `.env.example` documents this behavior.

## Backend setup

From the project root:

```bash
cd backend
npm install
copy .env.example .env
```

On macOS/Linux, use:

```bash
cp .env.example .env
```

Edit `backend/.env` and provide your own values:

- `MONGODB_URI`: MongoDB connection string.
- `JWT_SECRET`: Long random secret used to sign authentication JWTs.
- `DEMO_PASSWORD_RESET`: `true` only for local demonstration reset-link delivery; use `false` otherwise.
- `NODE_ENV`: `development` locally or `production` for production.
- `PORT`: Optional backend port; defaults to `5000`.

Never commit `backend/.env` or copy real credentials into `.env.example`.

Start the backend:

```bash
npm run dev
```

## Validation

From the project root:

```bash
npm run lint
npm run build
```

## Environment files

- Root `.env.example`: documents that no frontend environment variables are currently required.
- `backend/.env.example`: safe variable-name template for backend configuration.
- `backend/.env`: local secrets/configuration; ignored by Git.
- `.env`, `.env.*`, and `backend/.env` are ignored by the root `.gitignore`.
- `.env.example` remains allowed by the ignore rules.
