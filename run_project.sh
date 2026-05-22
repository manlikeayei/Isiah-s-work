#!/bin/bash

# Network Intrusion Detection System - Project Runner Script
# This script starts both the backend and frontend servers

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Print banner
echo -e "${BLUE}"
echo "╔══════════════════════════════════════════════════════════╗"
echo "║    Network Intrusion Detection System                    ║"
echo "║    ML-Powered Cybersecurity Solution                     ║"
echo "╚══════════════════════════════════════════════════════════╝"
echo -e "${NC}"

# Check if Python is installed
if ! command -v python3 &> /dev/null; then
    echo -e "${RED}❌ Python 3 is not installed. Please install Python 3.8+${NC}"
    exit 1
fi

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js is not installed. Please install Node.js 16+${NC}"
    exit 1
fi

# Check if requirements.txt exists
if [ ! -f "requirements.txt" ]; then
    echo -e "${RED}❌ requirements.txt not found${NC}"
    exit 1
fi

# Check if package.json exists
if [ ! -f "package.json" ]; then
    echo -e "${RED}❌ package.json not found${NC}"
    exit 1
fi

# Create virtual environment if it doesn't exist
if [ ! -d "venv" ]; then
    echo -e "${YELLOW}📦 Creating Python virtual environment...${NC}"
    python3 -m venv venv
fi

# Activate virtual environment
echo -e "${YELLOW}🔧 Activating virtual environment...${NC}"
source venv/bin/activate

# Install Python dependencies
echo -e "${YELLOW}📦 Installing Python dependencies...${NC}"
pip install -q -r requirements.txt

# Install Node dependencies if node_modules doesn't exist
if [ ! -d "node_modules" ]; then
    echo -e "${YELLOW}📦 Installing Node dependencies...${NC}"
    npm install
fi

# Function to cleanup on exit
cleanup() {
    echo -e "${YELLOW}\n🛑 Shutting down servers...${NC}"
    if [ ! -z "$BACKEND_PID" ]; then
        kill $BACKEND_PID 2>/dev/null || true
    fi
    if [ ! -z "$FRONTEND_PID" ]; then
        kill $FRONTEND_PID 2>/dev/null || true
    fi
    echo -e "${GREEN}✅ Cleanup complete${NC}"
    exit 0
}

# Set trap for cleanup
trap cleanup SIGINT SIGTERM

# Check if ports are available
check_port() {
    local port=$1
    local service=$2
    
    if command -v lsof &> /dev/null; then
        if lsof -Pi :$port -sTCP:LISTEN -t >/dev/null ; then
            echo -e "${RED}❌ Port $port is already in use by another process${NC}"
            echo -e "${YELLOW}   You can kill it with: sudo lsof -ti:$port | xargs kill -9${NC}"
            exit 1
        fi
    fi
}

# Check ports
check_port 5000 "Backend API"
check_port 5173 "Frontend Dev Server"

# Create necessary directories
mkdir -p models temp_uploads logs

# Start backend in background
echo -e "${GREEN}🚀 Starting Flask Backend Server...${NC}"
nohup python3 api_server.py > logs/backend.log 2>&1 &
BACKEND_PID=$!
echo -e "${BLUE}   Backend PID: $BACKEND_PID${NC}"

# Wait for backend to start
echo -e "${YELLOW}⏳ Waiting for backend to initialize...${NC}"
sleep 3

# Check if backend is running
if ! kill -0 $BACKEND_PID 2>/dev/null; then
    echo -e "${RED}❌ Backend failed to start. Check logs/backend.log${NC}"
    cat logs/backend.log
    exit 1
fi

# Test backend health
for i in {1..10}; do
    if curl -s http://localhost:5000/api/health > /dev/null 2>&1; then
        echo -e "${GREEN}✅ Backend is ready!${NC}"
        break
    fi
    if [ $i -eq 10 ]; then
        echo -e "${RED}❌ Backend health check failed${NC}"
        exit 1
    fi
    sleep 1
done

# Start frontend in background
echo -e "${GREEN}🚀 Starting React Frontend Server...${NC}"
nohup npm run dev -- --host 0.0.0.0 > logs/frontend.log 2>&1 &
FRONTEND_PID=$!
echo -e "${BLUE}   Frontend PID: $FRONTEND_PID${NC}"

# Wait for frontend to start
echo -e "${YELLOW}⏳ Waiting for frontend to initialize...${NC}"
sleep 5

# Check if frontend is running
if ! kill -0 $FRONTEND_PID 2>/dev/null; then
    echo -e "${RED}❌ Frontend failed to start. Check logs/frontend.log${NC}"
    cat logs/frontend.log
    exit 1
fi

# Print success message
echo -e "${GREEN}"
echo "╔══════════════════════════════════════════════════════════╗"
echo "║              ✅ SUCCESSFULLY STARTED                     ║"
echo "╚══════════════════════════════════════════════════════════╝"
echo -e "${NC}"

echo -e "${BLUE}📍 Access Points:${NC}"
echo -e "   🌐 Frontend:  ${GREEN}http://localhost:5173${NC}"
echo -e "   🔌 Backend:   ${GREEN}http://localhost:5000${NC}"
echo -e "   🏥 Health:    ${GREEN}http://localhost:5000/api/health${NC}"
echo ""
echo -e "${BLUE}📋 Server PIDs:${NC}"
echo -e "   Backend PID:  ${YELLOW}$BACKEND_PID${NC}"
echo -e "   Frontend PID: ${YELLOW}$FRONTEND_PID${NC}"
echo ""
echo -e "${BLUE}📝 Logs:${NC}"
echo -e "   Backend:  logs/backend.log"
echo -e "   Frontend: logs/frontend.log"
echo ""
echo -e "${YELLOW}💡 Press Ctrl+C to stop all servers${NC}"
echo ""

# Monitor servers
while true; do
    sleep 5
    
    # Check backend
    if ! kill -0 $BACKEND_PID 2>/dev/null; then
        echo -e "${RED}❌ Backend server stopped unexpectedly${NC}"
        echo -e "${YELLOW}Last logs:${NC}"
        tail -20 logs/backend.log
        exit 1
    fi
    
    # Check frontend
    if ! kill -0 $FRONTEND_PID 2>/dev/null; then
        echo -e "${RED}❌ Frontend server stopped unexpectedly${NC}"
        echo -e "${YELLOW}Last logs:${NC}"
        tail -20 logs/frontend.log
        exit 1
    fi
done
