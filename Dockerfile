FROM node:22-slim

RUN apt-get update && apt-get install -y \
  ffmpeg \
  chromium \
  chromium-sandbox \
  fonts-noto \
  fonts-noto-cjk \
  ca-certificates \
  curl \
  --no-install-recommends \
  && rm -rf /var/lib/apt/lists/*

ENV CHROME_PATH=/usr/bin/chromium \
  PUPPETEER_SKIP_DOWNLOAD=true \
  PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium

WORKDIR /app

COPY package.json ./
COPY packages/shared/package.json packages/shared/
COPY packages/planner/package.json packages/planner/
COPY packages/research/package.json packages/research/
COPY packages/copy-agent/package.json packages/copy-agent/
COPY packages/image-agent/package.json packages/image-agent/
COPY packages/layout-agent/package.json packages/layout-agent/
COPY packages/qa-agent/package.json packages/qa-agent/
COPY packages/exporter/package.json packages/exporter/
COPY apps/api/package.json apps/api/
COPY templates/linkedin/package.json templates/linkedin/
COPY templates/instagram/package.json templates/instagram/
COPY templates/twitter/package.json templates/twitter/

RUN npm install -g hyperframes 2>/dev/null || echo "HyperFrames global install skipped" \
  && npm i

COPY tsconfig.json eslint.config.js .prettierrc ./
COPY packages/shared/tsconfig.json packages/shared/
COPY packages/planner/tsconfig.json packages/planner/
COPY packages/research/tsconfig.json packages/research/
COPY packages/copy-agent/tsconfig.json packages/copy-agent/
COPY packages/image-agent/tsconfig.json packages/image-agent/
COPY packages/layout-agent/tsconfig.json packages/layout-agent/
COPY packages/qa-agent/tsconfig.json packages/qa-agent/
COPY packages/exporter/tsconfig.json packages/exporter/
COPY apps/api/tsconfig.json apps/api/
COPY templates/linkedin/tsconfig.json templates/linkedin/
COPY templates/instagram/tsconfig.json templates/instagram/
COPY templates/twitter/tsconfig.json templates/twitter/

COPY packages/shared/src packages/shared/src/
COPY packages/planner/src packages/planner/src/
COPY packages/research/src packages/research/src/
COPY packages/copy-agent/src packages/copy-agent/src/
COPY packages/image-agent/src packages/image-agent/src/
COPY packages/layout-agent/src packages/layout-agent/src/
COPY packages/qa-agent/src packages/qa-agent/src/
COPY packages/exporter/src packages/exporter/src/
COPY apps/api/src apps/api/src/
COPY templates/linkedin/src templates/linkedin/src/
COPY templates/instagram/src templates/instagram/src/
COPY templates/twitter/src templates/twitter/src/

RUN npm run build

RUN mkdir -p workspace

EXPOSE 3000

CMD ["npx", "tsx", "apps/api/src/index.ts"]
