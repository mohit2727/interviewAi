FROM node:20-alpine AS builder

WORKDIR /app

COPY package.json tsconfig.base.json ./
COPY packages/ ./packages/
COPY services/interview/ ./services/interview/

RUN npm install
RUN npm run build --workspace=packages/types
RUN npm run build --workspace=packages/validation
RUN npm run build --workspace=packages/config
RUN npm run build --workspace=packages/utils
RUN npm run build --workspace=services/interview

FROM node:20-alpine AS runner

WORKDIR /app

COPY --from=builder /app/package.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/packages ./packages
COPY --from=builder /app/services/interview/dist ./services/interview/dist
COPY --from=builder /app/services/interview/package.json ./services/interview/

EXPOSE 4002

CMD ["node", "services/interview/dist/server.js"]
