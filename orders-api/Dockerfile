FROM node:22-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY src ./src
COPY openapi ./openapi 

EXPOSE 3002

CMD ["node", "src/server.js"]
