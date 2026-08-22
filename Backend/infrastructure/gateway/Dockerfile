FROM node:20-alpine AS builder

WORKDIR /app

COPY package.json tsconfig.base.json ./
COPY Backend/packages/ ./Backend/packages/
COPY Backend/infrastructure/gateway/ ./Backend/infrastructure/gateway/

RUN npm install
RUN npm run build --workspace=Backend/packages/types
RUN npm run build --workspace=Backend/packages/utils
RUN npm run build --workspace=Backend/infrastructure/gateway

FROM node:20-alpine AS runner

WORKDIR /app

COPY --from=builder /app/package.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/Backend/packages ./Backend/packages
COPY --from=builder /app/Backend/infrastructure/gateway/dist ./Backend/infrastructure/gateway/dist
COPY --from=builder /app/Backend/infrastructure/gateway/package.json ./Backend/infrastructure/gateway/

EXPOSE 4000

CMD ["node", "Backend/infrastructure/gateway/dist/server.js"]
