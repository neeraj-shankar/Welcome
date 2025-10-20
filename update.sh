#!/bin/bash

# 🔄 Diwali Welcome App - Update Script
# Author: Neeraj Shankar
# Description: Script to update the deployed application

set -e

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m'

print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

echo "🔄 Updating Diwali Welcome App..."

# Pull latest changes
print_status "Pulling latest code from repository..."
git pull origin main

# Create backup of current deployment
print_status "Creating backup..."
timestamp=$(date +%Y%m%d_%H%M%S)
docker save diwali-welcome:latest | gzip > "backup_${timestamp}.tar.gz" 2>/dev/null || true

# Stop current containers
print_status "Stopping current containers..."
docker-compose down

# Rebuild and restart
print_status "Rebuilding and restarting application..."
docker-compose build --no-cache
docker-compose up -d

# Wait for application to start
print_status "Waiting for application to start..."
sleep 15

# Check if application is running
if curl -f http://localhost/api/greeting >/dev/null 2>&1; then
    print_success "✨ Application updated successfully!"
    print_success "🎆 Your Diwali app is running the latest version!"
else
    print_warning "Application may still be starting up..."
    print_status "Check logs with: docker-compose logs -f"
fi

echo ""
echo "🎉 Update completed! Happy Diwali! 🎉"