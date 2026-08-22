FROM node:20-alpine AS builder

WORKDIR /app

COPY package.json tsconfig.base.json ./
COPY Backend/packages/ ./Backend/packages/
COPY Backend/services/learning/ ./Backend/services/learning/

RUN npm install
RUN npm run build --workspace=Backend/packages/types
RUN npm run build --workspace=Backend/packages/validation
RUN npm run build --workspace=Backend/packages/config
RUN npm run build --workspace=Backend/packages/utils
RUN npm run build --workspace=Backend/services/learning

FROM node:20-alpine AS runner

WORKDIR /app

COPY --from=builder /app/package.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/Backend/packages ./Backend/packages
COPY --from=builder /app/Backend/services/learning/dist ./Backend/services/learning/dist
COPY --from=builder /app/Backend/services/learning/package.json ./Backend/services/learning/

EXPOSE 4004

CMD ["node", "Backend/services/learning/dist/server.js"]
