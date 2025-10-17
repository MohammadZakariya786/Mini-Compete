FROM node:20-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy all frontend code
COPY . .

# Build Next.js app (skip lint for Docker build)
RUN npm run docker-build

EXPOSE 3001

# Start Next.js
CMD ["npm", "start"]
