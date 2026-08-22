FROM node:20-alpine AS builder

WORKDIR /app

COPY package.json tsconfig.base.json ./
COPY packages/ ./packages/
COPY services/learning/ ./services/learning/

RUN npm install
RUN npm run build --workspace=packages/types
RUN npm run build --workspace=packages/validation
RUN npm run build --workspace=packages/config
RUN npm run build --workspace=packages/utils
RUN npm run build --workspace=services/learning

FROM node:20-alpine AS runner

WORKDIR /app

COPY --from=builder /app/package.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/packages ./packages
COPY --from=builder /app/services/learning/dist ./services/learning/dist
COPY --from=builder /app/services/learning/package.json ./services/learning/

EXPOSE 4004

CMD ["node", "services/learning/dist/server.js"]
