FROM node:20-alpine AS builder

WORKDIR /app

COPY package.json tsconfig.base.json ./
COPY Backend/packages/ ./Backend/packages/
COPY Backend/services/identity/ ./Backend/services/identity/

RUN npm install
RUN npm run build --workspace=Backend/packages/types
RUN npm run build --workspace=Backend/packages/validation
RUN npm run build --workspace=Backend/packages/config
RUN npm run build --workspace=Backend/packages/utils
RUN npm run build --workspace=Backend/services/identity

FROM node:20-alpine AS runner

WORKDIR /app

COPY --from=builder /app/package.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/Backend/packages ./Backend/packages
COPY --from=builder /app/Backend/services/identity/dist ./Backend/services/identity/dist
COPY --from=builder /app/Backend/services/identity/package.json ./Backend/services/identity/

EXPOSE 4001

CMD ["node", "Backend/services/identity/dist/server.js"]
