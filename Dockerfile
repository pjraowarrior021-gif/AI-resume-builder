# Stage 1: Build Vite React frontend
FROM node:22-alpine AS frontend-build
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

# Stage 2: Build Rust release binaries (foliopress-server + foliopress-router)
FROM rust:1-bookworm AS rust-build
WORKDIR /app/backend-rs
COPY backend-rs/Cargo.toml ./
COPY backend-rs/src ./src
RUN cargo build --release --bins

# Stage 3: Minimal Debian runtime
FROM debian:bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates && rm -rf /var/lib/apt/lists/*
WORKDIR /app

COPY --from=rust-build /app/backend-rs/target/release/foliopress-server /usr/local/bin/foliopress-server
COPY --from=rust-build /app/backend-rs/target/release/foliopress-router /usr/local/bin/foliopress-router
COPY --from=frontend-build /app/frontend/dist /app/frontend/dist

ENV FRONTEND_DIST=/app/frontend/dist \
    APP_BIN=foliopress-server

EXPOSE 8000
CMD ["sh", "-c", "if [ \"$APP_MODULE\" = \"app.failover_proxy:proxy_app\" ] || [ \"$APP_BIN\" = \"foliopress-router\" ]; then exec /usr/local/bin/foliopress-router; else exec /usr/local/bin/foliopress-server; fi"]
