#!/bin/bash
# Hostinger VPS Deployment Script for Generous Mediwaves
# Run on your Hostinger VPS as root or with sudo

set -e

echo "🚀 Deploying Generous Mediwaves to Hostinger VPS..."

# Configuration
DOMAIN="yourdomain.com"
REPO_URL="https://github.com/kesuhere/generous-mediwaves.git"
APP_DIR="/var/www/generous-mediwaves"
DB_PATH="$APP_DIR/server/mediwaves.db"

# Update system
echo "📦 Updating system packages..."
apt update && apt upgrade -y

# Install dependencies
echo "📦 Installing Node.js 20, Nginx, SQLite, PM2..."
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt install -y nodejs nginx sqlite3 certbot python3-certbot-nginx
npm install -g pm2

# Create app directory
mkdir -p $APP_DIR
cd $APP_DIR

# Clone repository
if [ -d ".git" ]; then
    echo "📥 Pulling latest changes..."
    git pull origin main
else
    echo "📥 Cloning repository..."
    git clone https://github.com/kesuhere/generous-mediwaves.git .
fi

# Install backend dependencies
echo "📦 Installing backend dependencies..."
cd server
npm ci --production

# Create uploads directory
mkdir -p uploads
chmod 755 uploads

# Copy logo if not exists
if [ ! -f uploads/logo.webp ]; then
    cp ../preview.webp uploads/logo.webp 2>/dev/null || echo "Logo not found, skipping..."
fi

# Create production environment
cat > .env << EOF
NODE_ENV=production
PORT=3001
JWT_SECRET=$(openssl rand -base64 32)
FRONTEND_URL=https://$DOMAIN
EOF

# Build frontend
echo "🔨 Building frontend..."
cd ../client
npm ci
npm run build

# Configure Nginx
cat > /etc/nginx/sites-available/generous-mediwaves << NGINXEOF
server {
    listen 80;
    server_name $DOMAIN www.$DOMAIN;

    # Frontend
    location / {
        root /var/www/generous-mediwaves/client/dist;
        try_files \$uri \$uri/ /index.html;
        
        location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2)$ {
            expires 1y;
            add_header Cache-Control "public, immutable";
        }
    }

    # Backend API
    location /api/ {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_cache_bypass \$http_upgrade;
    }

    # Uploads
    location /uploads/ {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
    }
}
NGINXEOF

# Enable site
ln -sf /etc/nginx/sites-available/generous-mediwaves /etc/nginx/sites-enabled/
rm -f /etc/nginx/sites-enabled/default

# Test Nginx config
nginx -t

# Restart Nginx
systemctl restart nginx
systemctl enable nginx

# Start backend with PM2
cd /var/www/generous-mediwaves/server
pm2 start index.js --name "generous-mediwaves-api"
pm2 startup
pm2 save

# Get SSL certificate
certbot --nginx -d $DOMAIN -d www.$DOMAIN --non-interactive --agree-tos --email admin@$DOMAIN --redirect

echo "✅ Deployment complete!"
echo ""
echo "🌐 Your site is live at: https://$DOMAIN"
echo "🔧 Admin panel: https://$DOMAIN/admin"
echo "📊 API: https://$DOMAIN/api"
echo ""
echo "Admin login: admin@generousmediwaves.com / admin123"
echo ""
echo "Useful commands:"
echo "  pm2 status          - Check API status"
echo "  pm2 logs            - View API logs"
echo "  pm2 restart all     - Restart API"
echo "  nginx -t            - Test Nginx config"
echo "  systemctl restart nginx - Restart Nginx"