# ---- build ----
FROM node:22-alpine AS build
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
ARG VITE_API_URL=/api
ARG VITE_AUTH_MOCK=false
ENV VITE_API_URL=$VITE_API_URL VITE_AUTH_MOCK=$VITE_AUTH_MOCK
RUN npm run build

# ---- produção: nginx servindo os estáticos ----
FROM nginx:1.27-alpine
ENV API_UPSTREAM=http://api:3000
COPY nginx.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=10s --timeout=3s --retries=5 CMD wget -qO- http://127.0.0.1/ >/dev/null || exit 1
