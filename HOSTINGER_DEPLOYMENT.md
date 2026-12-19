# Generous Mediwaves - Hostinger Deployment Guide

This guide covers deploying the Generous Mediwaves Pharma Ecommerce application to Hostinger VPS.

## 📋 Prerequisites

- Hostinger VPS (minimum 2GB RAM, 1 vCPU)
- Domain name pointed to VPS IP
- SSH access to VPS
- Basic Linux command line knowledge

---

## 🚀 Quick Deploy (Automated)

### 1. Connect to your VPS
```bash
ssh root@your-vps-ip
```

### 2. Run Deployment Script
```bash
# Download and run deployment script
curl -fsSL https://raw.githubusercontent.com/kesuhere/generous-mediwaves/main/deploy-hostinger.sh | bash -s yourdomain.com
```

Or manually:
```bash
git clone https://github.com/kesuhere/generous-mediwaves.git
cd generous-mediwaves
chmod +x deploy-hostinger.sh
./deploy-hostinger.sh yourdomain.com
```

---

## 🔧 Manual Deployment Steps

### 1. Server Setup
```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js 20
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# Install PM2, Nginx, Certbot
sudo npm install -g pm2
sudo apt install -y nginx certbot python3-certbot-nginx sqlite3
```

### 2. Deploy Application
```bash
# Clone repo
git clone https://github.com/kesuhere/generous-mediwaves.git
cd generous-mediwaves

# Install dependencies
cd server && npm ci --production
cd ../client && npm ci && npm run build

# Setup uploads
mkdir -p server/uploads
cp preview.webp server/uploads/logo.webp
```

### 3. Environment Configuration
```bash
# Backend .env
cd server
cat > .env << EOF
NODE_ENV=production
PORT=3001
JWT_SECRET=$(openssl rand -base64 32)
FRONTEND_URL=https://yourdomain.com
EOF
```

### 4. Nginx Configuration
```bash
sudo tee /etc/nginx/sites-available/generous-mediwaves << 'EOF'
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;

    # Frontend
    location / {
        root /var/www/generous-mediwaves/client/dist;
        try_files $uri $uri/ /index.html;
    }

    # Backend API
    location /api/ {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Uploads
    location /uploads/ {
        proxy_pass http://localhost:3001;
    }
}
EOF

sudo ln -s /etc/nginx/sites-available/generous-mediwaves /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl restart nginx
```

### 5. SSL Certificate
```bash
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

### 6. Start Services
```bash
# Start backend
cd /path/to/generous-mediwaves/server
pm2 start index.js --name "generous-mediwaves-api"
pm2 startup
pm2 save

# Verify
pm2 status
pm2 logs
```

---

## 🐳 Docker Deployment (Alternative)

```bash
# Copy environment file
cp .env.example .env
# Edit .env with your values

# Build and start
docker-compose up -d --build

# View logs
docker-compose logs -f

# Check status
docker-compose ps
```

### SSL with Docker
```bash
# Initial certificate
docker-compose run --rm certbot certonly --webroot -w /var/www/certbot -d yourdomain.com

# Auto-renewal (included in docker-compose)
```

---

## 🔧 Post-Deployment

### 1. Update Admin Password
```bash
# Login to admin panel and change password immediately
# https://yourdomain.com/admin
```

### 2. Configure Settings
- Go to Admin Panel → Settings
- Update site name, colors, contact info
- Upload your logo

### 3. Add Products & Categories
- Admin Panel → Products → Add New
- Admin Panel → Categories → Add New

---

## 🔒 Security Checklist

- [ ] Change default admin password
- [ ] Set strong JWT_SECRET in .env
- [ ] Enable firewall (ufw allow 22,80,443)
- [ ] Configure fail2ban
- [ ] Set up automated backups
- [ ] Monitor logs regularly

---

## 🔧 Useful Commands

```bash
# Backend management
pm2 status                 # Check status
pm2 logs generous-mediwaves-api  # View logs
pm2 restart generous-mediwaves-api  # Restart API
pm2 monit                  # Monitor resources

# Nginx
sudo nginx -t              # Test config
sudo systemctl restart nginx  # Restart Nginx
sudo systemctl status nginx   # Check status

# SSL renewal
sudo certbot renew --dry-run  # Test renewal
sudo certbot renew            # Force renewal

# Database backup
cp server/mediwaves.db backups/mediwaves-$(date +%Y%m%d).db

# Update application
git pull origin main
cd server && npm ci --production
cd ../client && npm ci && npm run build
pm2 restart generous-mediwaves-api
```

---

## 🌐 DNS Configuration

In your domain registrar (Hostinger, GoDaddy, Namecheap, etc.):

| Type | Name | Value |
|------|------|-------|
| A    | @    | YOUR_VPS_IP |
| A    | www  | YOUR_VPS_IP |

---

## 🆘 Troubleshooting

### Backend not starting
```bash
pm2 logs generous-mediwaves-api
# Check for: database errors, port conflicts, missing env vars
```

### 502 Bad Gateway
```bash
# Check if backend is running
pm2 status
curl http://localhost:3001/api/settings

# Check Nginx config
sudo nginx -t
sudo systemctl status nginx
```

### Database Issues
```bash
# Check database file permissions
ls -la server/mediwaves.db
# Should be readable/writable by the node process
```

### SSL Issues
```bash
# Test renewal
sudo certbot renew --dry-run

# Check certificate
sudo certbot certificates
```

---

## 📞 Support

- **Repository**: https://github.com/kesuhere/generous-mediwaves
- **Issues**: https://github.com/kesuhere/generous-mediwaves/issues

---

## 📝 License

MIT License - Feel free to use for your pharmacy business!