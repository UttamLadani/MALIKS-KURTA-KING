# Malik's Kurta King

A React 18 storefront and Express/Mongoose API starter for Malik's Kurta King.

## Run locally

Requires Node.js 20.19+. Install dependencies with `npm ci`.
2. Start the storefront with `npm run dev` and open http://localhost:5173.
3. Copy `backend/.env.example` to `backend/.env`, then set `MONGO_URI` and a long random `JWT_SECRET` to enable database-backed authentication.
4. Start the API with `npm run api`; its health probe is http://localhost:4000/api/health.

Run both processes together with `npm run dev:all`. The API reads configuration from `backend/.env`. The storefront and health endpoint run without MongoDB; registration and login require a reachable MongoDB instance and `JWT_SECRET`. The sample environment file contains placeholders only; never commit real credentials.

The storefront includes sample kurta photography. Photo sources, creators, and licenses are listed in [the photo credits](web/public-storefront/assets/PHOTO-CREDITS.md). Replace these sample images with photos of actual inventory before accepting product orders.

Authentication routes are `POST /api/v1/auth/register` and `POST /api/v1/auth/login`. `GET /api/v1/auth/me` is a protected verification route; send its JWT in an `Authorization: Bearer <token>` header.

## Checks

- `npm run build` builds the storefront.
- `npm test` covers the health endpoint, authentication input validation, and valid, missing, expired, malformed, and incorrectly signed JWTs.

The customer portal and admin directories are reserved for the next implementation phase. Storefront photos are bundled locally, so the page does not depend on third-party image hosts.
