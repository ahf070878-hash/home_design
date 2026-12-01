FROM node:24-bookworm-slim
WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev && npm cache clean --force
COPY server.mjs ./
ENV NODE_ENV=production
EXPOSE 3010
CMD ["node", "server.mjs"]
