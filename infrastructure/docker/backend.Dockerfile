# syntax=docker/dockerfile:1
# Build a partir da RAIZ do monorepo: docker build -f infrastructure/docker/backend.Dockerfile .
FROM node:24-alpine AS base
WORKDIR /app

FROM base AS deps
COPY package.json package-lock.json ./
COPY apps/backend/package.json apps/backend/
COPY apps/frontend/package.json apps/frontend/
RUN npm ci --workspace apps/backend --include-workspace-root --ignore-scripts

FROM deps AS build
COPY apps/backend apps/backend
RUN npm run prisma:generate -w apps/backend && npm run build -w apps/backend

FROM base AS runtime
ENV NODE_ENV=production
COPY package.json package-lock.json ./
COPY apps/backend/package.json apps/backend/
COPY apps/frontend/package.json apps/frontend/
RUN npm ci --workspace apps/backend --omit=dev --ignore-scripts && npm cache clean --force
COPY --from=build /app/apps/backend/dist apps/backend/dist
COPY --from=build /app/apps/backend/prisma apps/backend/prisma
COPY --from=build /app/apps/backend/prisma.config.ts apps/backend/
RUN mkdir -p /app/storage && chown -R node:node /app
USER node
WORKDIR /app/apps/backend
EXPOSE 3333
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD wget -qO- http://localhost:3333/api/v1/health || exit 1
CMD ["node", "dist/main.js"]
