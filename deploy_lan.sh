#!/bin/bash

# Network Intrusion Detection System - LAN Deployment Script
# This script configures the application for local network access

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Print banner
echo -e "${CYAN}"
echo "╔══════════════════════════════════════════════════════════╗"
echo "║       LAN Deployment - Network Intrusion Detection       ║"
echo "╚══════════════════════════════════════════════════════════╝"
echo -e "${NC}"

# Function to get IP address
get_ip_address() {
    # Try different methods to get IP
    IP=$(hostname -I 2>/dev/null | awk '{print $1}' || \
         ip addr show 2>/dev/null | grep 'inet ' | grep -v 'inet6' | awk '{print $2}' | cut -d/ -f1 | head -1 || \
         ifconfig 2>/dev/null | grep 'inet ' | grep -v 'inet6' | awk '{print $2}' | head -1 || \
         echo "localhost")
    
    echo "$IP"
}

# Function to check if command exists
command_exists() {
    command -v "$1" &> /dev/null
}

# Detect IP address
echo -e "${YELLOW}🔍 Detecting network configuration...${NC}"
LAN_IP=$(get_ip_address)

if [ "$LAN_IP" = "localhost" ] || [ -z "$LAN_IP" ]; then
    echo -e "${RED}❌ Could not detect LAN IP address${NC}"
    echo -e "${YELLOW}Please manually set your IP address:${NC}"
    read -p "Enter your LAN IP address (e.g., 192.168.1.100): " LAN_IP
    if [ -z "$LAN_IP" ]; then
        echo -e "${RED}❌ No IP address provided${NC}"
        exit 1
    fi
fi

echo -e "${GREEN}✅ Detected LAN IP: $LAN_IP${NC}"
echo ""

# Read configuration
echo -e "${YELLOW}📋 Configuration:${NC}"
read -p "Backend Port (default: 5000): " BACKEND_PORT
BACKEND_PORT=${BACKEND_PORT:-5000}

read -p "Frontend Port (default: 5173): " FRONTEND_PORT
FRONTEND_PORT=${FRONTEND_PORT:-5173}

echo ""
echo -e "${BLUE}Configuration Summary:${NC}"
echo -e "   LAN IP:        $LAN_IP"
echo -e "   Backend Port:  $BACKEND_PORT"
echo -e "   Frontend Port: $FRONTEND_PORT"
echo ""

read -p "Continue with deployment? (y/n): " CONFIRM
if [ "$CONFIRM" != "y" ] && [ "$CONFIRM" != "Y" ]; then
    echo -e "${YELLOW}Deployment cancelled${NC}"
    exit 0
fi

# Create configuration backup
echo -e "${YELLOW}📦 Creating configuration backup...${NC}"
if [ -f "api_server.py" ]; then
    cp api_server.py api_server.py.backup
    echo -e "${GREEN}✅ Backup created: api_server.py.backup${NC}"
fi

# Update api_server.py for LAN access
echo -e "${YELLOW}🔧 Configuring API server for LAN access...${NC}"

# Create a configuration file
cat > lan_config.py <<EOF
# LAN Configuration - Auto-generated
# Generated on: $(date)

# Network settings
LAN_IP = "$LAN_IP"
BACKEND_PORT = $BACKEND_PORT
FRONTEND_PORT = $FRONTEND_PORT

# CORS settings for LAN
CORS_ORIGINS = [
    "http://$LAN_IP:$FRONTEND_PORT",
    "http://localhost:$FRONTEND_PORT",
    "http://127.0.0.1:$FRONTEND_PORT"
]

# Server settings
DEBUG = False
HOST = "$LAN_IP"
EOF

echo -e "${GREEN}✅ Configuration file created: lan_config.py${NC}"

# Update api_server.py to use LAN config
if command_exists sed; then
    # Update the run line in api_server.py
    sed -i "s/app.run(host='0\.0\.0\.0', port=5000, debug=True)/app.run(host=LAN_IP, port=BACKEND_PORT, debug=DEBUG)/" api_server.py 2>/dev/null || true
    
    # Add import for lan_config at the top if not present
    if ! grep -q "from lan_config import" api_server.py; then
        sed -i '/^from flask import/a from lan_config import LAN_IP, BACKEND_PORT, DEBUG\nfrom lan_config import CORS_ORIGINS' api_server.py 2>/dev/null || true
    fi
    
    # Update CORS configuration
    sed -i 's/CORS(app)/CORS(app, origins=CORS_ORIGINS)/' api_server.py 2>/dev/null || true
fi

echo -e "${GREEN}✅ API server configured for LAN${NC}"

# Create systemd service file (Linux only)
if [ -f "/etc/os-release" ]; then
    echo -e "${YELLOW}📝 Creating systemd service file...${NC}"
    
    cat > intrusion-detection.service <<EOF
[Unit]
Description=Network Intrusion Detection System
After=network.target

[Service]
Type=simple
User=\$(USER)
WorkingDirectory=\$(PWD)
Environment="PATH=\$(PATH)"
ExecStart=\$(which python3) api_server.py
Restart=on-failure
RestartSec=10

[Install]
WantedBy=multi-user.target
EOF
    
    echo -e "${GREEN}✅ Service file created: intrusion-detection.service${NC}"
    echo -e "${YELLOW}   To install: sudo cp intrusion-detection.service /etc/systemd/${NC}"
    echo -e "${YELLOW}   Then: sudo systemctl enable intrusion-detection${NC}"
    echo -e "${YELLOW}         sudo systemctl start intrusion-detection${NC}"
fi

# Create firewall rules script
echo -e "${YELLOW}🔥 Creating firewall configuration script...${NC}"

cat > setup_firewall.sh <<EOF
#!/bin/bash
# Firewall setup for Network Intrusion Detection System

echo "Setting up firewall rules..."

# For Ubuntu/Debian (ufw)
if command_exists ufw; then
    echo "Configuring UFW..."
    sudo ufw allow $BACKEND_PORT/tcp
    sudo ufw allow $FRONTEND_PORT/tcp
    sudo ufw status
    echo "✅ UFW rules added"
fi

# For CentOS/RHEL (firewalld)
if command_exists firewall-cmd; then
    echo "Configuring firewalld..."
    sudo firewall-cmd --permanent --add-port=$BACKEND_PORT/tcp
    sudo firewall-cmd --permanent --add-port=$FRONTEND_PORT/tcp
    sudo firewall-cmd --reload
    echo "✅ firewalld rules added"
fi

echo "Firewall configuration complete!"
EOF

chmod +x setup_firewall.sh
echo -e "${GREEN}✅ Firewall script created: setup_firewall.sh${NC}"

# Create startup script
echo -e "${YELLOW}🚀 Creating LAN startup script...${NC}"

cat > start_lan.sh <<EOF
#!/bin/bash
# Start Network Intrusion Detection System on LAN

echo "Starting Network Intrusion Detection System..."
echo "LAN IP: $LAN_IP"
echo "Backend: http://$LAN_IP:$BACKEND_PORT"
echo "Frontend: http://$LAN_IP:$FRONTEND_PORT"
echo ""

# Activate virtual environment if exists
if [ -d "venv" ]; then
    source venv/bin/activate
fi

# Start backend
echo "Starting backend server..."
nohup python3 api_server.py > logs/backend.log 2>&1 &
BACKEND_PID=\$!
echo "Backend PID: \$BACKEND_PID"

# Wait for backend
sleep 3

# Start frontend
echo "Starting frontend server..."
nohup npm run dev -- --host 0.0.0.0 --port $FRONTEND_PORT > logs/frontend.log 2>&1 &
FRONTEND_PID=\$!
echo "Frontend PID: \$FRONTEND_PID"

echo ""
echo "✅ Servers started!"
echo "Access from other devices:"
echo "  http://$LAN_IP:$FRONTEND_PORT"
echo ""
echo "Press Ctrl+C to stop"
trap "kill \$BACKEND_PID \$FRONTEND_PID 2>/dev/null; exit" INT TERM
wait
EOF

chmod +x start_lan.sh
echo -e "${GREEN}✅ Startup script created: start_lan.sh${NC}"

# Create network test script
echo -e "${YELLOW}🧪 Creating network test script...${NC}"

cat > test_network.sh <<EOF
#!/bin/bash
# Test network accessibility

echo "Testing network accessibility..."
echo ""

# Test backend
echo -n "Testing backend (http://$LAN_IP:$BACKEND_PORT/api/health)... "
if curl -s http://$LAN_IP:$BACKEND_PORT/api/health > /dev/null 2>&1; then
    echo "✅ OK"
else
    echo "❌ FAILED"
fi

# Test frontend
echo -n "Testing frontend (http://$LAN_IP:$FRONTEND_PORT)... "
if curl -s http://$LAN_IP:$FRONTEND_PORT > /dev/null 2>&1; then
    echo "✅ OK"
else
    echo "❌ FAILED"
fi

echo ""
echo "To test from another device:"
echo "  curl http://$LAN_IP:$BACKEND_PORT/api/health"
EOF

chmod +x test_network.sh
echo -e "${GREEN}✅ Network test script created: test_network.sh${NC}"

# Print deployment summary
echo ""
echo -e "${GREEN}"
echo "╔══════════════════════════════════════════════════════════╗"
echo "║              ✅ DEPLOYMENT COMPLETE                      ║"
echo "╚══════════════════════════════════════════════════════════╝"
echo -e "${NC}"

echo -e "${BLUE}📍 Access URLs:${NC}"
echo -e "   Local:     http://localhost:$FRONTEND_PORT"
echo -e "   LAN:       http://$LAN_IP:$FRONTEND_PORT"
echo -e "   API:       http://$LAN_IP:$BACKEND_PORT"
echo -e "   Health:    http://$LAN_IP:$BACKEND_PORT/api/health"
echo ""

echo -e "${BLUE}📋 Created Files:${NC}"
echo -e "   ✅ lan_config.py          - LAN configuration"
echo -e "   ✅ start_lan.sh           - LAN startup script"
echo -e "   ✅ test_network.sh        - Network test script"
echo -e "   ✅ setup_firewall.sh      - Firewall configuration"
echo -e "   ✅ intrusion-detection.service - Systemd service (Linux)"
echo -e "   ✅ api_server.py.backup   - Original backup"
echo ""

echo -e "${BLUE}🚀 Next Steps:${NC}"
echo -e "   1. Review configuration in lan_config.py"
echo -e "   2. Run firewall setup: ./setup_firewall.sh"
echo -e "   3. Start the application: ./start_lan.sh"
echo -e "   4. Test network access: ./test_network.sh"
echo -e "   5. Access from other devices using: http://$LAN_IP:$FRONTEND_PORT"
echo ""

echo -e "${YELLOW}💡 Tips:${NC}"
echo -e "   • Make sure your firewall allows ports $BACKEND_PORT and $FRONTEND_PORT"
echo -e "   • Other devices must be on the same network"
echo -e "   • Use the backup file to restore original settings"
echo ""

echo -e "${GREEN}Deployment configuration complete!${NC}"
