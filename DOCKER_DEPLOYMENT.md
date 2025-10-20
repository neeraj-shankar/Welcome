# 🐳 Docker Deployment Guide for Ubuntu Server

## Prerequisites

### 1. **Ubuntu Server Setup**
```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install required packages
sudo apt install -y curl wget git ufw
```

### 2. **Install Docker**
```bash
# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Add user to docker group
sudo usermod -aG docker $USER

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Verify installation
docker --version
docker-compose --version
```

### 3. **Configure Firewall**
```bash
# Allow SSH, HTTP, and HTTPS
sudo ufw allow ssh
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
```

## 🚀 Deployment Options

### **Option 1: Simple Deployment (Recommended)**

#### Step 1: Clone Repository
```bash
git clone https://github.com/neeraj-shankar/Welcome.git
cd Welcome
```

#### Step 2: Build and Run
```bash
# Build the Docker image
docker build -t diwali-welcome .

# Run the container
docker run -d \
  --name diwali-welcome \
  -p 80:5000 \
  --restart unless-stopped \
  diwali-welcome

# Check if running
docker ps
```

#### Step 3: Access Your App
- Visit: `http://your-server-ip`
- Your Diwali welcome page is now live! 🎆

### **Option 2: Docker Compose (Advanced)**

#### Step 1: Deploy with Docker Compose
```bash
# Clone and navigate
git clone https://github.com/neeraj-shankar/Welcome.git
cd Welcome

# Start services
docker-compose up -d

# Check status
docker-compose ps
```

#### Step 2: View Logs
```bash
# View application logs
docker-compose logs -f diwali-app

# View all logs
docker-compose logs -f
```

### **Option 3: With Nginx Reverse Proxy**

#### Step 1: Create Nginx Configuration
```bash
# Create nginx.conf
cat > nginx.conf << 'EOF'
events {
    worker_connections 1024;
}

http {
    upstream diwali_app {
        server diwali-app:5000;
    }

    server {
        listen 443 ssl;
        server_name your-domain.com;

        ssl_certificate /etc/nginx/ssl/cert.pem;
        ssl_certificate_key /etc/nginx/ssl/key.pem;

        location / {
            proxy_pass http://diwali_app;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }
    }

    server {
        listen 80;
        server_name your-domain.com;
        return 301 https://$server_name$request_uri;
    }
}
EOF
```

#### Step 2: Deploy with Nginx
```bash
# Create SSL directory (add your certificates)
mkdir -p ssl

# Start with Nginx profile
docker-compose --profile with-nginx up -d
```

## 📋 Management Commands

### **Container Management**
```bash
# Stop application
docker-compose down

# Restart application
docker-compose restart

# Update application (after code changes)
git pull
docker-compose down
docker-compose build --no-cache
docker-compose up -d

# View resource usage
docker stats
```

### **Monitoring**
```bash
# Check container health
docker-compose ps

# View logs in real-time
docker-compose logs -f diwali-app

# Check disk usage
docker system df

# Clean up unused images
docker image prune -a
```

### **Backup**
```bash
# Create backup script
cat > backup.sh << 'EOF'
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
docker save diwali-welcome:latest | gzip > diwali-welcome_backup_$DATE.tar.gz
echo "Backup created: diwali-welcome_backup_$DATE.tar.gz"
EOF

chmod +x backup.sh
./backup.sh
```

## 🔒 Security Best Practices

### **1. Firewall Configuration**
```bash
# Only allow necessary ports
sudo ufw deny incoming
sudo ufw allow outgoing
sudo ufw allow ssh
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
```

### **2. Automatic Updates**
```bash
# Install unattended upgrades
sudo apt install unattended-upgrades
sudo dpkg-reconfigure -plow unattended-upgrades
```

### **3. SSL/TLS Setup**
```bash
# Install Certbot for Let's Encrypt
sudo apt install certbot

# Get SSL certificate
sudo certbot certonly --standalone -d your-domain.com

# Copy certificates to ssl directory
sudo cp /etc/letsencrypt/live/your-domain.com/fullchain.pem ssl/cert.pem
sudo cp /etc/letsencrypt/live/your-domain.com/privkey.pem ssl/key.pem
sudo chown $USER:$USER ssl/*
```

## 🔧 Troubleshooting

### **Common Issues**

#### Container won't start:
```bash
# Check logs
docker-compose logs diwali-app

# Check if port is in use
sudo netstat -tulpn | grep :80
```

#### Out of disk space:
```bash
# Clean up Docker
docker system prune -a
docker volume prune
```

#### Permission issues:
```bash
# Fix ownership
sudo chown -R $USER:$USER .
```

### **Performance Optimization**
```bash
# Limit container resources
docker run -d \
  --name diwali-welcome \
  --memory="512m" \
  --cpus="1.0" \
  -p 80:5000 \
  diwali-welcome
```

## 📊 Monitoring & Logging

### **Set up log rotation**
```bash
# Create logrotate config
sudo tee /etc/logrotate.d/docker-containers << 'EOF'
/var/lib/docker/containers/*/*.log {
    rotate 7
    daily
    compress
    size=1M
    missingok
    delaycompress
    copytruncate
}
EOF
```

### **System monitoring**
```bash
# Install htop for monitoring
sudo apt install htop

# Monitor in real-time
htop
```

## 🚀 Production Deployment Checklist

- [ ] ✅ Server updated and secured
- [ ] ✅ Docker and Docker Compose installed
- [ ] ✅ Firewall configured
- [ ] ✅ SSL certificates obtained
- [ ] ✅ Domain name pointed to server
- [ ] ✅ Application deployed and tested
- [ ] ✅ Monitoring set up
- [ ] ✅ Backup strategy implemented
- [ ] ✅ Auto-restart configured

## 📞 Support

### **Logs Location**
- Application logs: `docker-compose logs diwali-app`
- System logs: `/var/log/syslog`
- Docker logs: `/var/lib/docker/containers/`

### **Health Check**
```bash
# Check if app is responding
curl -f http://localhost/api/greeting
```

---

## 🎉 **Your Diwali Welcome Page is now running in production!** 🎆

**Access your live app at:** `http://your-server-ip` or `https://your-domain.com`

**Features deployed:**
- ✨ **Responsive Diwali welcome page** with animations
- 🪔 **Personalized wishes from Neeraj Shankar**
- 📱 **Mobile-optimized design**
- 🔒 **Production-ready security**
- 🐳 **Containerized deployment**
- 🚀 **Auto-restart capability**