# Stage 1 – build
FROM node:20-alpine AS builder

WORKDIR /app

ARG REACT_APP_AUTH_URL=http://localhost:4000
ARG REACT_APP_VIDEOSDK_TOKEN=""
ENV REACT_APP_AUTH_URL=$REACT_APP_AUTH_URL
ENV REACT_APP_VIDEOSDK_TOKEN=$REACT_APP_VIDEOSDK_TOKEN

COPY package*.json ./
RUN npm ci --legacy-peer-deps

COPY . .
RUN npm run build

# Stage 2 – serve
FROM nginx:stable-alpine

COPY nginx.conf /etc/nginx/nginx.conf
COPY --from=builder /app/build /usr/share/nginx/html

EXPOSE 80
