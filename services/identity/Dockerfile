FROM node:20-alpine AS builder

WORKDIR /app

# Copy root workspace configurations
COPY package.json tsconfig.base.json ./
COPY packages/ ./packages/
COPY services/identity/ ./services/identity/

# Install dependencies and build
RUN npm install
RUN npm run build --workspace=packages/types
RUN npm run build --workspace=packages/validation
RUN npm run build --workspace=packages/config
RUN npm run build --workspace=packages/utils
RUN npm run build --workspace=services/identity

FROM node:20-alpine AS runner

WORKDIR /app

COPY --from=builder /app/package.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/packages ./packages
COPY --from=builder /app/services/identity/dist ./services/identity/dist
COPY --from=builder /app/services/identity/package.json ./services/identity/

EXPOSE 4001

CMD ["node", "services/identity/dist/server.js"]
