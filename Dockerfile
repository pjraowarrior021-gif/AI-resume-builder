# Stage 1: Build Vite React frontend
FROM node:22-alpine AS frontend-build
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

# Stage 2: Build Rust release binaries (foliopress-gateway + foliopress-router)
FROM rust:1-bookworm AS rust-build
WORKDIR /app/backend-rs
COPY backend-rs/Cargo.toml ./
COPY backend-rs/src ./src
RUN cargo build --release --bin foliopress-gateway --bin foliopress-router

# Stage 3: Production Python AI/PDF Worker + Rust Edge Gateway
FROM python:3.13-slim
WORKDIR /app/python-worker

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    FRONTEND_DIST=/app/frontend/dist \
    PYTHON_WORKER_URL=http://127.0.0.1:8005

COPY python-worker/requirements.txt ./requirements.txt
RUN pip install --no-cache-dir -r requirements.txt

COPY python-worker/app ./app
COPY --from=frontend-build /app/frontend/dist /app/frontend/dist
COPY --from=rust-build /app/backend-rs/target/release/foliopress-gateway /usr/local/bin/foliopress-gateway
COPY --from=rust-build /app/backend-rs/target/release/foliopress-router /usr/local/bin/foliopress-router

EXPOSE 8000
CMD ["sh", "-c", "if [ \"$APP_MODULE\" = \"app.failover_proxy:proxy_app\" ] || [ \"$APP_BIN\" = \"foliopress-router\" ]; then exec /usr/local/bin/foliopress-router; else uvicorn app.main:app --host 127.0.0.1 --port 8005 & exec /usr/local/bin/foliopress-gateway; fi"]
