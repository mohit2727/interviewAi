FROM node:20-alpine AS builder

WORKDIR /app

COPY package.json tsconfig.base.json ./
COPY packages/ ./packages/
COPY services/ai-voice/ ./services/ai-voice/

RUN npm install
RUN npm run build --workspace=packages/types
RUN npm run build --workspace=packages/validation
RUN npm run build --workspace=packages/config
RUN npm run build --workspace=packages/utils
RUN npm run build --workspace=services/ai-voice

FROM node:20-alpine AS runner

WORKDIR /app

COPY --from=builder /app/package.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/packages ./packages
COPY --from=builder /app/services/ai-voice/dist ./services/ai-voice/dist
COPY --from=builder /app/services/ai-voice/package.json ./services/ai-voice/

EXPOSE 4003

CMD ["node", "services/ai-voice/dist/server.js"]
