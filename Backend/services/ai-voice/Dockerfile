FROM node:20-alpine AS builder

WORKDIR /app

COPY package.json tsconfig.base.json ./
COPY Backend/packages/ ./Backend/packages/
COPY Backend/services/ai-voice/ ./Backend/services/ai-voice/

RUN npm install
RUN npm run build --workspace=Backend/packages/types
RUN npm run build --workspace=Backend/packages/validation
RUN npm run build --workspace=Backend/packages/config
RUN npm run build --workspace=Backend/packages/utils
RUN npm run build --workspace=Backend/services/ai-voice

FROM node:20-alpine AS runner

WORKDIR /app

COPY --from=builder /app/package.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/Backend/packages ./Backend/packages
COPY --from=builder /app/Backend/services/ai-voice/dist ./Backend/services/ai-voice/dist
COPY --from=builder /app/Backend/services/ai-voice/package.json ./Backend/services/ai-voice/

EXPOSE 4003

CMD ["node", "Backend/services/ai-voice/dist/server.js"]
