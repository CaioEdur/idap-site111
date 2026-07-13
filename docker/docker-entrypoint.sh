#!/bin/sh
set -e

cd /app/cms/server

echo "[idap] Applying database schema..."
npx prisma db push --skip-generate

echo "[idap] Seeding CMS (admin + templates if needed)..."
npx tsx prisma/seed.ts

cd /app
echo "[idap] Starting server on port ${PORT:-3000}..."
exec "$@"
