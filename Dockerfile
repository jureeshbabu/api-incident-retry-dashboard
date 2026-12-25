FROM node:24-alpine
WORKDIR /app
COPY package.json server.js index.html styles.css app.js ./
COPY lib ./lib
EXPOSE 8000
ENV PORT=8000
USER node
CMD ["node","server.js"]
