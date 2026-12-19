# Stage 1: Build React + TypeScript PWA client
FROM node:22-alpine AS client-builder
WORKDIR /app/client

ARG VITE_FIREBASE_API_KEY=""
ARG VITE_FIREBASE_AUTH_DOMAIN=""
ARG VITE_FIREBASE_PROJECT_ID=""
ARG VITE_FIREBASE_STORAGE_BUCKET=""
ARG VITE_FIREBASE_MESSAGING_SENDER_ID=""
ARG VITE_FIREBASE_APP_ID=""
ARG VITE_FIREBASE_DATABASE_ID="ai-studio-android-nyayaai-585cb5d1-b748-411d-aff8-8db617c452c2"

ENV VITE_FIREBASE_API_KEY=$VITE_FIREBASE_API_KEY \
    VITE_FIREBASE_AUTH_DOMAIN=$VITE_FIREBASE_AUTH_DOMAIN \
    VITE_FIREBASE_PROJECT_ID=$VITE_FIREBASE_PROJECT_ID \
    VITE_FIREBASE_STORAGE_BUCKET=$VITE_FIREBASE_STORAGE_BUCKET \
    VITE_FIREBASE_MESSAGING_SENDER_ID=$VITE_FIREBASE_MESSAGING_SENDER_ID \
    VITE_FIREBASE_APP_ID=$VITE_FIREBASE_APP_ID \
    VITE_FIREBASE_DATABASE_ID=$VITE_FIREBASE_DATABASE_ID

COPY client/package*.json ./
RUN npm install --no-audit --no-fund
COPY client/ ./
RUN npm run build

# Stage 2: Build Node.js Express TypeScript server
FROM node:22-alpine AS server-builder
WORKDIR /app/server
COPY server/package*.json ./
RUN npm install --no-audit --no-fund
COPY server/ ./
RUN npm run build
RUN npm prune --omit=dev

# Stage 3: Minimal production runtime (non-root)
FROM node:22-alpine AS runner
WORKDIR /app/server
ENV NODE_ENV=production
ENV PORT=8080

COPY --from=server-builder --chown=node:node /app/server/node_modules ./node_modules
COPY --from=server-builder --chown=node:node /app/server/dist ./dist
COPY --from=server-builder --chown=node:node /app/server/package.json ./package.json
COPY --from=client-builder --chown=node:node /app/client/dist /app/client/dist

USER node
EXPOSE 8080
CMD ["node", "dist/index.js"]
