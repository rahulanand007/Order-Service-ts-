# Stage 1: Build
FROM node:20-alpine AS build

WORKDIR /app

COPY package*.json ./
RUN npm i

COPY . .

RUN npm run build

RUN mkdir -p dist/swagger/docs && cp -r src/swagger/docs/* dist/swagger/docs

# Stage 2: Run
FROM node:20-alpine AS runtime

WORKDIR /app

COPY --from=build /app/dist ./dist
COPY package*.json ./
RUN npm i


CMD ["node", "dist/server.js"]
