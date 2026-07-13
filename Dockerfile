# syntax=docker/dockerfile:1

FROM node:20-bookworm-slim AS build

WORKDIR /app

RUN apt-get update \
  && apt-get install -y --no-install-recommends openssl ca-certificates \
  && rm -rf /var/lib/apt/lists/*

COPY package.json package-lock.json* ./
COPY cms/server/package.json cms/server/
COPY cms/admin/package.json cms/admin/

RUN npm install

COPY index.html biblioteca.html ./
COPY css ./css
COPY js ./js
COPY assets ./assets
COPY cms ./cms

ENV DATABASE_URL="file:/app/cms/data/idap-cms.sqlite"

RUN mkdir -p /app/cms/data \
  && npm run db:generate -w @idap/cms-server \
  && npm run build

FROM node:20-bookworm-slim AS runtime

WORKDIR /app

RUN apt-get update \
  && apt-get install -y --no-install-recommends openssl ca-certificates \
  && rm -rf /var/lib/apt/lists/*

ENV NODE_ENV=production \
    PORT=3000 \
    DATABASE_URL="file:/app/cms/data/idap-cms.sqlite" \
    ADMIN_ORIGIN="http://localhost:3000" \
    JWT_SECRET="change-me-in-production" \
    JWT_EXPIRES_IN="7d" \
    CMS_ADMIN_EMAIL="admin@idap.local" \
    CMS_ADMIN_PASSWORD="admin123456" \
    CMS_ADMIN_NAME="Administrador IDAP"

COPY --from=build /app/package.json /app/package-lock.json* ./
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/cms/server/package.json ./cms/server/
COPY --from=build /app/cms/admin/package.json ./cms/admin/
COPY --from=build /app/cms/server/dist ./cms/server/dist
COPY --from=build /app/cms/server/prisma ./cms/server/prisma
COPY --from=build /app/cms/admin/dist ./cms/admin/dist
COPY --from=build /app/index.html /app/biblioteca.html ./
COPY --from=build /app/css ./css
COPY --from=build /app/js ./js
COPY --from=build /app/assets ./assets

COPY docker/docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh
RUN sed -i 's/\r$//' /usr/local/bin/docker-entrypoint.sh \
  && chmod +x /usr/local/bin/docker-entrypoint.sh \
  && mkdir -p /app/cms/data /app/cms/server/uploads

EXPOSE 3000

ENTRYPOINT ["docker-entrypoint.sh"]
CMD ["node", "cms/server/dist/index.js"]
