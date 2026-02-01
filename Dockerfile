FROM node:22-slim

LABEL maintainer="ManyClaws"
LABEL description="One Telegram Bot, Many AI Agents"

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production

# Copy source
COPY . .

# Create config directory
RUN mkdir -p /root/.manyclaws

# Environment variables (can be overridden)
ENV NODE_ENV=production

# Run
CMD ["node", "src/index.js"]
