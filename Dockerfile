FROM node:20-alpine
LABEL io.modelcontextprotocol.server.name="io.github.utilvexa-lab/utilvexa-launch-checker"
WORKDIR /app
COPY package.json server.mjs ./
CMD ["node", "server.mjs"]
