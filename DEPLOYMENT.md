# Deployment Guide - Network Intrusion Detection System

## 📋 Table of Contents

- [Quick Deployment](#quick-deployment)
- [Local Network Deployment](#local-network-deployment)
- [Production Deployment](#production-deployment)
- [Docker Deployment](#docker-deployment)
- [Cloud Deployment](#cloud-deployment)
- [Environment Configuration](#environment-configuration)
- [Troubleshooting](#troubleshooting)

---

## 🚀 Quick Deployment

### Option 1: Using Run Script

```bash
# Make script executable
chmod +x run_project.sh

# Run the project
./run_project.sh
```

### Option 2: Manual Start

```bash
# Terminal 1: Start backend
python api_server.py

# Terminal 2: Start frontend
npm run dev
```

---

## 🌐 Local Network Deployment

### Step 1: Configure Server

Edit `api_server.py` to allow LAN access:

```python
# Change from:
app.run(host='0.0.0.0', port=5000, debug=True)

# To (specify your LAN IP):
app.run(host='192.168.1.100', port=5000, debug=False)
```

### Step 2: Configure CORS

Update CORS settings in `api_server.py`:

```python
from flask_cors import CORS

# Allow specific origins
CORS(app, origins=[
    'http://192.168.1.100:5173',
    'http://192.168.1.*:5173'
])
```

### Step 3: Run Deployment Script

```bash
# Make script executable
chmod +x deploy_lan.sh

# Deploy to LAN
./deploy_lan.sh
```

### Step 4: Access from Other Devices

- **Backend**: `http://YOUR_IP:5000`
- **Frontend**: `http://YOUR_IP:5173`

### Step 5: Verify Network Access

```bash
# From another device on the same network
curl http://YOUR_IP:5000/api/health
```

---

## 🏭 Production Deployment

### Step 1: Install Production Dependencies

```bash
# Python dependencies
pip install gunicorn waitress

# Node production build
npm run build
```

### Step 2: Configure Production Settings

Create `production_config.py`:

```python
import os

class Config:
    # Security
    SECRET_KEY = os.environ.get('SECRET_KEY', 'change-this-in-production')
    DEBUG = False
    TESTING = False
    
    # CORS
    CORS_ORIGINS = os.environ.get('CORS_ORIGINS', 'https://yourdomain.com').split(',')
    
    # File Upload
    MAX_CONTENT_LENGTH = 500 * 1024 * 1024  # 500MB
    UPLOAD_FOLDER = os.environ.get('UPLOAD_FOLDER', '/tmp/uploads')
    
    # Model Storage
    MODEL_FOLDER = os.environ.get('MODEL_FOLDER', '/app/models')
    
    # Logging
    LOG_LEVEL = os.environ.get('LOG_LEVEL', 'INFO')
```

### Step 3: Update API Server for Production

```python
from flask import Flask
from flask_cors import CORS
from production_config import Config

app = Flask(__name__)
app.config.from_object(Config)

# Production CORS settings
CORS(app, origins=app.config['CORS_ORIGINS'])

# Production error handling
@app.errorhandler(Exception)
def handle_error(error):
    app.logger.error(f"Error: {str(error)}")
    return {'error': 'Internal server error'}, 500

# Production logging
import logging
from logging.handlers import RotatingFileHandler

if not app.debug and not app.testing:
    if not os.path.exists('logs'):
        os.mkdir('logs')
    file_handler = RotatingFileHandler('logs/app.log', maxBytes=10240000, backupCount=10)
    file_handler.setFormatter(logging.Formatter(
        '%(asctime)s %(levelname)s: %(message)s [in %(pathname)s:%(lineno)d]'))
    file_handler.setLevel(logging.INFO)
    app.logger.addHandler(file_handler)
    app.logger.setLevel(logging.INFO)
    app.logger.info('Application startup')
```

### Step 4: Run with Gunicorn

```bash
# Start backend with Gunicorn
gunicorn -w 4 -b 0.0.0.0:5000 api_server:app

# Or with systemd service
sudo systemctl start intrusion-detection
```

### Step 5: Serve Frontend with Nginx

Create `/etc/nginx/sites-available/intrusion-detection`:

```nginx
server {
    listen 80;
    server_name yourdomain.com;
    
    # Frontend
    location / {
        root /var/www/intrusion-detection/dist;
        try_files $uri $uri/ /index.html;
    }
    
    # API Backend
    location /api/ {
        proxy_pass http://localhost:5000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
    
    # File uploads
    location /uploads/ {
        alias /var/www/intrusion-detection/uploads/;
        limit_req zone=uploads burst=20 nodelay;
    }
}
```

Enable the site:
```bash
sudo ln -s /etc/nginx/sites-available/intrusion-detection /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

---

## 🐳 Docker Deployment

### Step 1: Create Dockerfile

```dockerfile
# Dockerfile
FROM python:3.11-slim

# Set working directory
WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    nodejs \
    npm \
    && rm -rf /var/lib/apt/lists/*

# Install Python dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Install Node dependencies
COPY package.json package-lock.json* ./
RUN npm ci --only=production

# Copy application code
COPY . .

# Build frontend
RUN npm run build

# Create directories
RUN mkdir -p models temp_uploads logs

# Expose ports
EXPOSE 5000 5173

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD curl -f http://localhost:5000/api/health || exit 1

# Run application
CMD ["gunicorn", "-w", "4", "-b", "0.0.0.0:5000", "api_server:app"]
```

### Step 2: Create docker-compose.yml

```yaml
version: '3.8'

services:
  api:
    build: .
    ports:
      - "5000:5000"
    volumes:
      - models_data:/app/models
      - uploads_data:/app/temp_uploads
      - logs_data:/app/logs
    environment:
      - FLASK_ENV=production
      - MAX_CONTENT_LENGTH=524288000
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:5000/api/health"]
      interval: 30s
      timeout: 10s
      retries: 3

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./dist:/usr/share/nginx/html:ro
      - ./nginx.conf:/etc/nginx/conf.d/default.conf:ro
    depends_on:
      - api
    restart: unless-stopped

volumes:
  models_data:
  uploads_data:
  logs_data:
```

### Step 3: Create nginx.conf

```nginx
server {
    listen 80;
    server_name localhost;
    
    # Frontend
    location / {
        root /usr/share/nginx/html;
        try_files $uri $uri/ /index.html;
    }
    
    # API
    location /api/ {
        proxy_pass http://api:5000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        # File upload size
        client_max_body_size 500M;
    }
}
```

### Step 4: Build and Run

```bash
# Build Docker images
docker-compose build

# Start containers
docker-compose up -d

# View logs
docker-compose logs -f

# Stop containers
docker-compose down
```

---

## ☁️ Cloud Deployment

### AWS Deployment

#### Step 1: EC2 Instance Setup

```bash
# Connect to EC2 instance
ssh -i your-key.pem ec2-user@your-instance-ip

# Update system
sudo yum update -y

# Install Python and Node
sudo amazon-linux-extras install python3.11 -y
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
source ~/.nvm/nvm.sh
nvm install node

# Clone repository
git clone your-repo.git
cd network-intrusion-detection

# Install dependencies
pip3 install -r requirements.txt
npm install
```

#### Step 2: Configure Security Group

- Port 22 (SSH) - Your IP only
- Port 80 (HTTP) - 0.0.0.0/0
- Port 443 (HTTPS) - 0.0.0.0/0

#### Step 3: Set Up Systemd Service

Create `/etc/systemd/system/intrusion-detection.service`:

```ini
[Unit]
Description=Network Intrusion Detection System
After=network.target

[Service]
Type=notify
User=ec2-user
WorkingDirectory=/home/ec2-user/network-intrusion-detection
Environment="PATH=/home/ec2-user/.local/bin:/home/ec2-user/.nvm/versions/node/v18.0.0/bin:/usr/local/bin:/usr/bin:/bin"
ExecStart=/home/ec2-user/.local/bin/gunicorn -w 4 -b 0.0.0.0:5000 api_server:app

Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
```

Enable and start:
```bash
sudo systemctl daemon-reload
sudo systemctl enable intrusion-detection
sudo systemctl start intrusion-detection
```

### Google Cloud Platform

```bash
# Deploy to App Engine
gcloud app deploy

# Or deploy to Cloud Run
gcloud run deploy \
  --source . \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated
```

### Azure Deployment

```bash
# Deploy to Azure App Service
az webapp create \
  --resource-group myResourceGroup \
  --plan myAppServicePlan \
  --name my-intrusion-detection \
  --runtime PYTHON:3.11
```

---

## ⚙️ Environment Configuration

### Environment Variables

Create `.env` file:

```env
# Flask
FLASK_ENV=production
FLASK_DEBUG=false
SECRET_KEY=your-secret-key-here

# Server
HOST=0.0.0.0
PORT=5000
WORKERS=4

# CORS
CORS_ORIGINS=http://localhost:5173,https://yourdomain.com

# File Upload
MAX_CONTENT_LENGTH=524288000
UPLOAD_FOLDER=/tmp/uploads

# Model Storage
MODEL_FOLDER=/app/models

# Logging
LOG_LEVEL=INFO
LOG_FILE=/var/log/intrusion-detection.log

# Database (if using)
DATABASE_URL=postgresql://user:pass@localhost:5432/intrusion_db

# Monitoring
SENTRY_DSN=your-sentry-dsn
```

### Load Environment Variables

```python
from dotenv import load_dotenv
load_dotenv()
```

---

## 🔧 Troubleshooting

### Common Issues

#### 1. Port Already in Use

```bash
# Find process using port 5000
lsof -i :5000

# Kill the process
kill -9 <PID>

# Or change port in api_server.py
app.run(port=5001)
```

#### 2. CORS Errors

```python
# Ensure CORS is properly configured
from flask_cors import CORS
CORS(app, resources={r"/*": {"origins": "*"}})
```

#### 3. File Upload Fails

```bash
# Check disk space
df -h

# Check permissions
chmod -R 755 temp_uploads/

# Increase max upload size in Flask
app.config['MAX_CONTENT_LENGTH'] = 500 * 1024 * 1024
```

#### 4. Models Not Loading

```bash
# Check models directory
ls -la models/

# Retrain models
curl -X POST http://localhost:5000/api/train
```

#### 5. Memory Issues

```bash
# Monitor memory usage
htop

# Increase swap space
sudo fallocate -l 4G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
```

### Debug Mode

Enable debug mode for development:

```python
app.run(debug=True)
```

View logs:

```bash
# Flask logs
tail -f logs/app.log

# Docker logs
docker-compose logs -f

# Systemd logs
journalctl -u intrusion-detection -f
```

---

## 📊 Monitoring

### Set Up Monitoring

```bash
# Install monitoring tools
pip install prometheus-flask-exporter

# Add to api_server.py
from prometheus_flask_exporter import PrometheusMetrics
metrics = PrometheusMetrics(app)
```

### Health Check Endpoint

```bash
# Check API health
curl http://localhost:5000/api/health

# Check frontend
curl http://localhost:5173
```

### Performance Monitoring

```bash
# Monitor API response times
ab -n 1000 -c 10 http://localhost:5000/api/health

# Monitor system resources
watch -n 1 'free -h; df -h; top -bn1 | head -20'
```

---

## 🔒 Security Checklist

- [ ] Change default SECRET_KEY
- [ ] Enable HTTPS/SSL
- [ ] Configure CORS properly
- [ ] Set up firewall rules
- [ ] Enable rate limiting
- [ ] Sanitize all inputs
- [ ] Use environment variables for secrets
- [ ] Enable logging
- [ ] Set up monitoring
- [ ] Regular security updates
- [ ] Backup models and data
- [ ] Implement authentication (if needed)

---

## 📝 Deployment Checklist

### Pre-Deployment

- [ ] All tests passing
- [ ] Code reviewed
- [ ] Dependencies updated
- [ ] Environment variables configured
- [ ] Database migrations run
- [ ] Backups created

### Deployment

- [ ] Deploy to staging first
- [ ] Run smoke tests
- [ ] Monitor logs
- [ ] Check performance metrics
- [ ] Verify all endpoints

### Post-Deployment

- [ ] Monitor error rates
- [ ] Check response times
- [ ] Verify monitoring alerts
- [ ] Document any issues
- [ ] Update runbook if needed

---

## 🆘 Support

For deployment issues:

1. Check logs: `tail -f logs/app.log`
2. Review documentation
3. Check GitHub Issues
4. Contact support team

---

**Last Updated**: 2024  
**Version**: 1.0.0
