# ─── Stage 1: Dependencies ────────────────────────────────────────────────────
FROM node:20-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

# ─── Stage 2: Build ───────────────────────────────────────────────────────────
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
# Generate Prisma client
RUN npx prisma generate --schema=src/prisma/schema.prisma
# Compile TypeScript
RUN npm run build

# ─── Stage 3: Production ──────────────────────────────────────────────────────
FROM node:20-alpine AS production
WORKDIR /app

# Security: run as non-root user
RUN addgroup -g 1001 -S nodejs && adduser -S taskflow -u 1001
USER taskflow

# Copy production dependencies
COPY --from=deps --chown=taskflow:nodejs /app/node_modules ./node_modules
# Copy compiled output
COPY --from=builder --chown=taskflow:nodejs /app/dist ./dist
# Copy Prisma files needed at runtime
COPY --from=builder --chown=taskflow:nodejs /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder --chown=taskflow:nodejs /app/src/prisma/schema.prisma ./src/prisma/schema.prisma

COPY --chown=taskflow:nodejs package*.json ./

EXPOSE 5000

HEALTHCHECK --interval=30s --timeout=10s --start-period=30s --retries=3 \
  CMD wget -qO- http://localhost:5000/health || exit 1

CMD ["node", "dist/index.js"]
