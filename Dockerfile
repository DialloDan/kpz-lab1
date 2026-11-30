FROM node:22

WORKDIR /app

COPY app/package*.json ./

RUN npm install --omit=dev

COPY app/ .

EXPOSE 5178

CMD ["node", "server.js"]