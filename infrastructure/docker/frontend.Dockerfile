# Stage 1: Build Angular
FROM node:22.23.5-alpine AS builder

WORKDIR /app

COPY apps/frontend/package*.json ./

RUN npm ci

COPY apps/frontend/ ./

RUN npm run build

# Stage 2: Production server. Keep the runtime pinned to the inspected official image digest.
# Update procedure: choose a newly scanned official digest, rebuild with
# `docker compose build --pull --no-cache`, run Docker Scout, and repeat SPA smoke tests.
FROM nginx:1-alpine-slim@sha256:c293b28729906d97fa5302fce3bd79bd27a3ea9a5d9604e21c6ff0ebf14549fc

# Apply the distribution's supported security updates without mixing repositories.
RUN apk upgrade --no-cache \
    && mkdir -p /tmp/nginx/client_temp /tmp/nginx/proxy_temp /tmp/nginx/fastcgi_temp \
        /tmp/nginx/uwsgi_temp /tmp/nginx/scgi_temp \
    && chown -R nginx:nginx /tmp/nginx

COPY --from=builder /app/dist/frontend/browser /usr/share/nginx/html

COPY infrastructure/docker/nginx.conf /etc/nginx/nginx.conf

USER nginx

# The official entrypoint performs root-only first-start mutations; the pinned config is
# complete, so bypass those scripts for deterministic non-root startup.
ENTRYPOINT []

EXPOSE 8080

CMD ["nginx", "-g", "daemon off;"]
