FROM node:22-bookworm-slim

WORKDIR /srv/app
COPY app/board-runtime/package*.json ./board-runtime/
WORKDIR /srv/app/board-runtime
RUN npm ci --omit=dev
WORKDIR /srv/app
COPY app/dashboard ./dashboard
COPY app/board-runtime ./board-runtime
COPY 이미지.jpg /srv/이미지.jpg
COPY 2_discussion_board/seed_issues.json /srv/2_discussion_board/seed_issues.json

WORKDIR /srv/app/board-runtime
ENV NODE_ENV=production
ENV PORT=4184
ENV BOARD_DB_PATH=/srv/app/board-runtime/data/board.sqlite
EXPOSE 4184

CMD ["node", "server.mjs"]
