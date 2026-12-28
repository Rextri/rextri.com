FROM node:22-alpine
WORKDIR /app
COPY contacto.js .
ENV HOST=0.0.0.0 PORT=3010
USER node
CMD ["node", "contacto.js"]
