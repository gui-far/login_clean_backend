FROM node:20-alpine
WORKDIR /app
COPY package.json package-lock.json* yarn.lock* pnpm-lock.yaml* ./
RUN npm ci || yarn install || pnpm install
COPY tsconfig.json ./
COPY prisma ./prisma
COPY src ./src
RUN npx prisma generate || yarn prisma generate || pnpm prisma generate
RUN npm run build || yarn build || pnpm build
EXPOSE 3000
CMD ["node","dist/main.js"]

