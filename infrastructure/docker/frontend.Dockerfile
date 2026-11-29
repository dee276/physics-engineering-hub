# Stage 1: Build Angular
FROM node:22-alpine AS builder

WORKDIR /app

COPY apps/frontend/package*.json ./

RUN npm ci

COPY apps/frontend/ ./

RUN npm run build

# Stage 2: Production server
FROM nginx:alpine

COPY --from=builder /app/dist/frontend/browser /usr/share/nginx/html

COPY infrastructure/docker/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
