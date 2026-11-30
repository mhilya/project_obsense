# Stage 1: Build React SPA
FROM node:22-alpine AS builder
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY public ./public
COPY src ./src
COPY tailwind.config.js postcss.config.js ./

ARG REACT_APP_API_BASE_URL=http://localhost:4000/api
ENV REACT_APP_API_BASE_URL=$REACT_APP_API_BASE_URL
ENV CI=true
RUN npm run build

# Stage 2: Serve static bundle via Nginx
FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/build /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]

