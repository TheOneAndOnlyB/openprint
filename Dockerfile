# Backend Dockerfile for OpenPrint
FROM node:20-alpine

WORKDIR /app

# Install Python and pip (needed for holehe, sherlock, theHarvester)
RUN apk add --no-cache python3 py3-pip

# Install Python OSINT tools (ALL tools used by backend routes)
RUN pip3 install --no-cache-dir holehe sherlock-project theHarvester maigret h8mail phoneinfoga
# Copy package files
COPY package*.json ./

# Install Node dependencies
RUN npm ci --only=production

# Copy source code
COPY . .

# Expose backend port
EXPOSE 4000

# Start the server
CMD ["npm", "run", "server"]
