# Malik's Kurta King

A React 18 storefront and Express/Mongoose API starter for Malik's Kurta King.

## Run locally

Requires Node.js 20.19+. Install dependencies with `npm ci`.
1. Copy `backend/.env.example` to `backend/.env`, then set `MONGO_URI` and a long random `JWT_SECRET`.
2. Start the storefront and API together with `npm run dev`, then open http://localhost:5173. Account registration, login, and checkout require a reachable MongoDB instance and `JWT_SECRET`.
3. Open http://localhost:4000/api/health to confirm the API is ready.

For storefront-only work without the API, use `npm run dev:web`. The API can also run separately with `npm run api`; both development scripts read configuration from `backend/.env`. The sample environment file contains placeholders only; never commit real credentials.

The storefront includes sample kurta photography. Photo sources, creators, and licenses are listed in [the photo credits](web/public-storefront/assets/PHOTO-CREDITS.md). Replace these sample images with photos of actual inventory before accepting product orders.

Authentication routes are `POST /api/v1/auth/register` and `POST /api/v1/auth/login`. `GET /api/v1/auth/me` is a protected verification route; send its JWT in an `Authorization: Bearer <token>` header.

## Checks

- `npm run build` builds the storefront.
- `npm test` covers the health endpoint, authentication input validation, and valid, missing, expired, malformed, and incorrectly signed JWTs.

The customer portal and admin directories are reserved for the next implementation phase. Storefront photos are bundled locally, so the page does not depend on third-party image hosts.
