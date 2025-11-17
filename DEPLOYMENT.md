# Deployment Guide - SSO Login System

Panduan lengkap untuk deploy aplikasi SSO Login System ke production.

## 📋 Prerequisites

- Server dengan Ubuntu 20.04+ atau Debian 11+
- Domain name dengan DNS pointing ke server
- Minimum specs: 2GB RAM, 2 CPU cores, 20GB storage
- Root atau sudo access

## 🚀 Deployment Options

### Option 1: Docker Deployment (Recommended)

#### 1. Install Docker & Docker Compose

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Verify installation
docker --version
docker-compose --version
```

#### 2. Prepare Application

```bash
# Clone repository
cd /opt
sudo git clone <your-repo-url> sso-login
cd sso-login

# Set permissions
sudo chown -R $USER:$USER /opt/sso-login
```

#### 3. Configure Environment

```bash
# Copy environment file
cp .env.example .env

# Edit configuration
nano .env
```

**Required environment variables:**

```env
NODE_ENV=production
PORT=3000

# Database
DB_NAME=sso_db
DB_USER=sso_user
DB_PASSWORD=<generate-strong-password>

# Google OAuth (from Google Cloud Console)
GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-client-secret
GOOGLE_CALLBACK_URL=https://yourdomain.com/api/auth/google/callback

# Security (generate random 32-byte strings)
SESSION_SECRET=<generate-random-string>
JWT_SECRET=<generate-random-string>

# URLs
APP_URL=https://yourdomain.com
CLIENT_URL=https://yourdomain.com
ALLOWED_ORIGINS=https://yourdomain.com,https://www.yourdomain.com

# Other
COOKIE_SECURE=true
TRUST_PROXY=true
```

**Generate secure secrets:**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

#### 4. Start Services

```bash
# Build and start containers
docker-compose up -d

# Check status
docker-compose ps

# View logs
docker-compose logs -f

# Run database migrations
docker-compose exec app npm run migrate
```

#### 5. Setup SSL with Certbot

```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx -y

# Get SSL certificate
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com

# Auto-renewal (cron)
sudo certbot renew --dry-run
```

#### 6. Configure Firewall

```bash
# Allow SSH
sudo ufw allow ssh

# Allow HTTP and HTTPS
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp

# Enable firewall
sudo ufw enable
sudo ufw status
```

---

### Option 2: Manual Deployment

#### 1. Install Dependencies

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js 18
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install PostgreSQL
sudo apt install postgresql postgresql-contrib -y

# Install Nginx
sudo apt install nginx -y

# Install PM2
sudo npm install -g pm2
```

#### 2. Setup PostgreSQL

```bash
# Switch to postgres user
sudo -u postgres psql

# In PostgreSQL console:
CREATE DATABASE sso_db;
CREATE USER sso_user WITH PASSWORD 'your_secure_password';
GRANT ALL PRIVILEGES ON DATABASE sso_db TO sso_user;
\q

# Configure PostgreSQL for remote connections (if needed)
sudo nano /etc/postgresql/14/main/postgresql.conf
# Set: listen_addresses = 'localhost'

sudo nano /etc/postgresql/14/main/pg_hba.conf
# Add: host sso_db sso_user 127.0.0.1/32 md5

# Restart PostgreSQL
sudo systemctl restart postgresql
```

#### 3. Deploy Application

```bash
# Clone repository
cd /opt
sudo git clone <your-repo-url> sso-login
cd sso-login

# Set permissions
sudo chown -R $USER:$USER /opt/sso-login

# Configure environment
cp .env.example .env
nano .env

# Install dependencies
npm ci --only=production

# Build application
npm run build

# Run migrations
npm run migrate

# Start with PM2
pm2 start dist/server.js --name sso-api -i max
pm2 startup
pm2 save
```

#### 4. Configure Nginx

```bash
# Copy Nginx configuration
sudo cp nginx.conf /etc/nginx/sites-available/sso-login

# Edit domain name
sudo nano /etc/nginx/sites-available/sso-login
# Replace 'yourdomain.com' with your actual domain

# Enable site
sudo ln -s /etc/nginx/sites-available/sso-login /etc/nginx/sites-enabled/

# Test configuration
sudo nginx -t

# Reload Nginx
sudo systemctl reload nginx
```

#### 5. Setup SSL

```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx -y

# Get SSL certificate
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com

# Follow prompts, choose redirect option

# Test auto-renewal
sudo certbot renew --dry-run
```

---

## 🔧 Post-Deployment Configuration

### 1. Setup Monitoring

```bash
# PM2 monitoring
pm2 install pm2-logrotate
pm2 set pm2-logrotate:max_size 10M
pm2 set pm2-logrotate:retain 7

# Setup monitoring dashboard
pm2 link <secret-key> <public-key>
```

### 2. Setup Backup

```bash
# Create backup script
sudo nano /opt/sso-login/backup.sh
```

**Backup script:**
```bash
#!/bin/bash
BACKUP_DIR="/backups/sso-login"
DATE=$(date +%Y%m%d_%H%M%S)

# Create backup directory
mkdir -p $BACKUP_DIR

# Backup database
pg_dump -U sso_user sso_db | gzip > $BACKUP_DIR/db_$DATE.sql.gz

# Backup application files
tar -czf $BACKUP_DIR/app_$DATE.tar.gz /opt/sso-login

# Remove old backups (keep last 7 days)
find $BACKUP_DIR -name "*.gz" -mtime +7 -delete

echo "Backup completed: $DATE"
```

```bash
# Make executable
chmod +x /opt/sso-login/backup.sh

# Add to crontab (daily at 2 AM)
crontab -e
0 2 * * * /opt/sso-login/backup.sh >> /var/log/sso-backup.log 2>&1
```

### 3. Setup Log Rotation

```bash
# Create logrotate config
sudo nano /etc/logrotate.d/sso-login
```

```
/var/log/nginx/sso-*.log {
    daily
    missingok
    rotate 14
    compress
    delaycompress
    notifempty
    create 0640 www-data adm
    sharedscripts
    postrotate
        systemctl reload nginx
    endscript
}
```

### 4. Health Check Setup

Create health check script:
```bash
sudo nano /opt/sso-login/healthcheck.sh
```

```bash
#!/bin/bash
ENDPOINT="https://yourdomain.com/health"
RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" $ENDPOINT)

if [ $RESPONSE -eq 200 ]; then
    echo "OK: Service is healthy"
    exit 0
else
    echo "CRITICAL: Service is down (HTTP $RESPONSE)"
    # Restart service
    pm2 restart sso-api
    exit 1
fi
```

```bash
chmod +x /opt/sso-login/healthcheck.sh

# Add to crontab (every 5 minutes)
crontab -e
*/5 * * * * /opt/sso-login/healthcheck.sh >> /var/log/sso-healthcheck.log 2>&1
```

---

## 📊 Monitoring & Maintenance

### Check Application Status

```bash
# PM2 status
pm2 status

# View logs
pm2 logs sso-api

# Monitor in realtime
pm2 monit

# Docker status
docker-compose ps
docker-compose logs -f
```

### Database Maintenance

```bash
# Cleanup expired sessions
psql -U sso_user -d sso_db -c "SELECT cleanup_expired_sessions();"

# Vacuum database
psql -U sso_user -d sso_db -c "VACUUM ANALYZE;"

# Check database size
psql -U sso_user -d sso_db -c "SELECT pg_size_pretty(pg_database_size('sso_db'));"
```

### Update Application

```bash
# Pull latest changes
cd /opt/sso-login
git pull origin main

# Install dependencies
npm ci --only=production

# Rebuild
npm run build

# Run migrations (if any)
npm run migrate

# Restart with zero downtime
pm2 reload sso-api

# Or with Docker
docker-compose build
docker-compose up -d
```

---

## 🔒 Security Checklist

- [ ] SSL/TLS certificate installed and auto-renewing
- [ ] Firewall configured (only ports 80, 443, 22 open)
- [ ] Strong database password set
- [ ] SESSION_SECRET and JWT_SECRET are random and secure
- [ ] COOKIE_SECURE=true in production
- [ ] Database not exposed to internet
- [ ] Regular backups configured
- [ ] Log rotation enabled
- [ ] Health checks running
- [ ] Google OAuth credentials secured
- [ ] Server packages up to date
- [ ] Non-root user running application
- [ ] Rate limiting enabled
- [ ] CORS properly configured

---

## 🐛 Troubleshooting

### Service Not Starting

```bash
# Check logs
pm2 logs sso-api --lines 100
docker-compose logs app

# Check port availability
sudo lsof -i :3000

# Check environment variables
pm2 env 0
```

### Database Connection Issues

```bash
# Test connection
psql -U sso_user -d sso_db -h localhost

# Check PostgreSQL status
sudo systemctl status postgresql

# View PostgreSQL logs
sudo tail -f /var/log/postgresql/postgresql-14-main.log
```

### OAuth Not Working

1. Check Google Cloud Console:
   - Authorized redirect URIs match exactly
   - OAuth consent screen configured
   - Credentials not expired

2. Check environment:
   ```bash
   echo $GOOGLE_CLIENT_ID
   echo $GOOGLE_CALLBACK_URL
   ```

3. Check logs for OAuth errors

### High Memory Usage

```bash
# Check memory
free -h

# Restart application
pm2 restart sso-api

# Limit PM2 instances
pm2 scale sso-api 2
```

---

## 📞 Support

For deployment issues:
1. Check logs first
2. Review documentation
3. Open GitHub issue with:
   - Error messages
   - Environment details
   - Steps to reproduce

---

**Production Deployment Complete! 🎉**
