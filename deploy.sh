#!/bin/bash

# 🎆 Diwali Welcome App - Docker Deployment Script
# Author: Neeraj Shankar
# Description: Automated deployment script for Ubuntu server

set -e  # Exit on any error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
APP_NAME="diwali-welcome"
DOMAIN=""
EMAIL=""
USE_SSL=false

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Function to check if command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Function to install Docker
install_docker() {
    print_status "Installing Docker..."

    if command_exists docker; then
        print_success "Docker already installed"
        return
    fi

    # Install Docker
    curl -fsSL https://get.docker.com -o get-docker.sh
    sudo sh get-docker.sh

    # Add current user to docker group
    sudo usermod -aG docker $USER

    # Install Docker Compose
    sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
    sudo chmod +x /usr/local/bin/docker-compose

    print_success "Docker installed successfully"
    print_warning "Please log out and log back in for group changes to take effect"
}

# Function to configure firewall
configure_firewall() {
    print_status "Configuring firewall..."

    if command_exists ufw; then
        sudo ufw allow ssh
        sudo ufw allow 80/tcp
        sudo ufw allow 443/tcp
        echo "y" | sudo ufw enable
        print_success "Firewall configured"
    else
        print_warning "UFW not found, skipping firewall configuration"
    fi
}

# Function to setup SSL with Let's Encrypt
setup_ssl() {
    if [ "$USE_SSL" = true ] && [ ! -z "$DOMAIN" ] && [ ! -z "$EMAIL" ]; then
        print_status "Setting up SSL certificate..."

        # Install certbot
        sudo apt update
        sudo apt install -y certbot

        # Stop any running containers
        docker-compose down 2>/dev/null || true

        # Get certificate
        sudo certbot certonly --standalone -d $DOMAIN --email $EMAIL --agree-tos --non-interactive

        # Create SSL directory and copy certificates
        mkdir -p ssl
        sudo cp /etc/letsencrypt/live/$DOMAIN/fullchain.pem ssl/cert.pem
        sudo cp /etc/letsencrypt/live/$DOMAIN/privkey.pem ssl/key.pem
        sudo chown $USER:$USER ssl/*

        print_success "SSL certificate installed"
    fi
}

# Function to deploy application
deploy_app() {
    print_status "Deploying Diwali Welcome App..."

    # Stop existing containers
    docker-compose down 2>/dev/null || true

    # Build and start
    if [ "$USE_SSL" = true ] && [ ! -z "$DOMAIN" ]; then
        # Update nginx.conf with actual domain
        sed -i "s/your-domain.com/$DOMAIN/g" nginx.conf
        docker-compose --profile with-nginx up -d --build
    else
        docker-compose up -d --build
    fi

    print_success "Application deployed successfully"
}

# Function to check deployment
check_deployment() {
    print_status "Checking deployment status..."

    sleep 10  # Wait for containers to start

    # Check if containers are running
    if docker-compose ps | grep -q "Up"; then
        print_success "Containers are running"

        # Test HTTP endpoint
        if curl -f http://localhost/api/greeting >/dev/null 2>&1; then
            print_success "Application is responding correctly"
        else
            print_warning "Application may not be fully ready yet"
        fi
    else
        print_error "Containers failed to start"
        docker-compose logs
        exit 1
    fi
}

# Function to show deployment info
show_info() {
    echo ""
    echo "🎆 ========================================= 🎆"
    echo "🎉     Diwali Welcome App Deployed!      🎉"
    echo "🎆 ========================================= 🎆"
    echo ""

    if [ ! -z "$DOMAIN" ]; then
        if [ "$USE_SSL" = true ]; then
            echo "🌐 Your app is live at: https://$DOMAIN"
        else
            echo "🌐 Your app is live at: http://$DOMAIN"
        fi
    else
        echo "🌐 Your app is live at: http://$(curl -s ifconfig.me)"
    fi

    echo ""
    echo "📋 Management Commands:"
    echo "   View logs:     docker-compose logs -f"
    echo "   Stop app:      docker-compose down"
    echo "   Restart app:   docker-compose restart"
    echo "   Update app:    git pull && ./deploy.sh"
    echo ""
    echo "✨ Happy Diwali! May your app bring joy to all visitors! ✨"
}

# Main deployment function
main() {
    echo "🎆 Welcome to Diwali App Deployment Script 🎆"
    echo ""

    # Parse command line arguments
    while [[ $# -gt 0 ]]; do
        case $1 in
            --domain)
                DOMAIN="$2"
                shift 2
                ;;
            --email)
                EMAIL="$2"
                shift 2
                ;;
            --ssl)
                USE_SSL=true
                shift
                ;;
            --help)
                echo "Usage: $0 [options]"
                echo "Options:"
                echo "  --domain DOMAIN    Set domain name for SSL"
                echo "  --email EMAIL      Set email for SSL certificate"
                echo "  --ssl              Enable SSL/HTTPS setup"
                echo "  --help             Show this help message"
                exit 0
                ;;
            *)
                print_error "Unknown option: $1"
                exit 1
                ;;
        esac
    done

    # Check if running as root
    if [ "$EUID" -eq 0 ]; then
        print_error "Don't run this script as root!"
        exit 1
    fi

    # Update system
    print_status "Updating system packages..."
    sudo apt update && sudo apt upgrade -y

    # Install dependencies
    sudo apt install -y curl wget git ufw

    # Install Docker
    install_docker

    # Configure firewall
    configure_firewall

    # Setup SSL if requested
    setup_ssl

    # Deploy application
    deploy_app

    # Check deployment
    check_deployment

    # Show deployment info
    show_info
}

# Run main function
main "$@"