FROM node:20-alpine AS builder

WORKDIR /app

COPY package.json tsconfig.base.json ./
COPY packages/ ./packages/
COPY infrastructure/gateway/ ./infrastructure/gateway/

RUN npm install
RUN npm run build --workspace=packages/types
RUN npm run build --workspace=packages/utils
RUN npm run build --workspace=infrastructure/gateway

FROM node:20-alpine AS runner

WORKDIR /app

COPY --from=builder /app/package.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/packages ./packages
COPY --from=builder /app/infrastructure/gateway/dist ./infrastructure/gateway/dist
COPY --from=builder /app/infrastructure/gateway/package.json ./infrastructure/gateway/

EXPOSE 4000

CMD ["node", "infrastructure/gateway/dist/server.js"]
