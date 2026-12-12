#!/bin/bash
# Docker Container Testing Script
# Tests the containerized application

set -e

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo "================================================"
echo "ClearReview Docker Testing"
echo "================================================"

# Check if docker compose is available
if ! command -v docker &> /dev/null; then
    echo -e "${RED}✗ Docker not found!${NC}"
    exit 1
fi

if ! docker compose version &> /dev/null; then
    echo -e "${RED}✗ Docker Compose not found!${NC}"
    exit 1
fi

echo -e "${GREEN}✓ Docker and Docker Compose found${NC}"

# Check if .env exists
if [ ! -f .env ]; then
    echo -e "${RED}✗ .env file not found!${NC}"
    echo "Please copy .env.example to .env and configure GEMINI_API_KEY"
    exit 1
fi

# Check if jq is installed
if ! command -v jq &> /dev/null; then
    echo -e "${RED}✗ jq not found! Please install jq for JSON parsing.${NC}"
    echo "Ubuntu/Debian: sudo apt-get install jq"
    echo "macOS: brew install jq"
    exit 1
fi

# Verify GEMINI_API_KEY is set (handle values with spaces)
set -a
source ./.env
set +a
# Docker CLI treats any exported DEBUG variable as debug mode; Compose reads
# DEBUG from .env itself, so do not leak it into the docker subprocess.
unset DEBUG
if [ -z "$GEMINI_API_KEY" ] || [ "$GEMINI_API_KEY" = "your_gemini_api_key_here" ]; then
    echo -e "${RED}✗ GEMINI_API_KEY not configured in .env${NC}"
    exit 1
fi

echo -e "${GREEN}✓ Environment configuration loaded${NC}"

# Test 1: Build Images
echo ""
echo "Test 1: Building Docker Images"
echo "-------------------------------"
docker compose build
echo -e "${GREEN}✓ Docker images built successfully${NC}"

# Test 2: Start Containers
echo ""
echo "Test 2: Starting Containers"
echo "---------------------------"
docker compose up -d
echo -e "${GREEN}✓ Containers started${NC}"

# Wait for containers to be healthy
echo ""
echo "Waiting for containers to be healthy..."
sleep 10

# Test 3: Check Container Status
echo ""
echo "Test 3: Container Status"
echo "------------------------"
BACKEND_STATUS=$(docker inspect --format='{{.State.Health.Status}}' clearreview-backend 2>/dev/null || echo "unknown")
FRONTEND_STATUS=$(docker inspect --format='{{.State.Health.Status}}' clearreview-frontend 2>/dev/null || echo "unknown")

echo "Backend Status: $BACKEND_STATUS"
echo "Frontend Status: $FRONTEND_STATUS"

if [ "$BACKEND_STATUS" != "healthy" ]; then
    echo -e "${YELLOW}⚠ Backend not healthy yet, waiting...${NC}"
    for i in {1..30}; do
        sleep 2
        BACKEND_STATUS=$(docker inspect --format='{{.State.Health.Status}}' clearreview-backend 2>/dev/null || echo "unknown")
        if [ "$BACKEND_STATUS" = "healthy" ]; then
            break
        fi
    done
fi

if [ "$BACKEND_STATUS" = "healthy" ]; then
    echo -e "${GREEN}✓ Backend container is healthy${NC}"
else
    echo -e "${RED}✗ Backend container is not healthy${NC}"
    docker compose logs backend
    exit 1
fi

if [ "$FRONTEND_STATUS" = "healthy" ]; then
    echo -e "${GREEN}✓ Frontend container is healthy${NC}"
else
    echo -e "${YELLOW}⚠ Frontend not healthy yet, waiting...${NC}"
    for i in {1..15}; do
        sleep 2
        FRONTEND_STATUS=$(docker inspect --format='{{.State.Health.Status}}' clearreview-frontend 2>/dev/null || echo "unknown")
        if [ "$FRONTEND_STATUS" = "healthy" ]; then
            break
        fi
    done
fi

if [ "$FRONTEND_STATUS" = "healthy" ]; then
    echo -e "${GREEN}✓ Frontend container is healthy${NC}"
else
    echo -e "${RED}✗ Frontend container is not healthy${NC}"
    docker compose logs frontend
    exit 1
fi

# Test 4: Backend Health Check
echo ""
echo "Test 4: Backend API Health"
echo "--------------------------"
sleep 5
BACKEND_HEALTH=$(curl -s http://localhost:8000/api/health || echo "FAILED")
if echo "$BACKEND_HEALTH" | grep -qE '"status":"(healthy|degraded)"'; then
    echo -e "${GREEN}✓ Backend API is accessible${NC}"
    echo "$BACKEND_HEALTH" | jq '{status: .status, model_version: .model_version, gemini_available: .gemini_available}'
    # Warn if degraded but continue
    if echo "$BACKEND_HEALTH" | grep -q '"status":"degraded"'; then
        echo -e "${YELLOW}⚠ Backend is degraded (Gemini may be unavailable, fallbacks will be used)${NC}"
    fi
else
    echo -e "${RED}✗ Backend API health check failed${NC}"
    docker compose logs backend
    exit 1
fi

# Test 5: Frontend Health Check
echo ""
echo "Test 5: Frontend Health"
echo "-----------------------"
FRONTEND_HTTP=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000 || echo "FAILED")
if [ "$FRONTEND_HTTP" = "200" ]; then
    echo -e "${GREEN}✓ Frontend is accessible (HTTP $FRONTEND_HTTP)${NC}"
else
    echo -e "${RED}✗ Frontend health check failed (HTTP $FRONTEND_HTTP)${NC}"
    docker compose logs frontend
    exit 1
fi

# Test 6: API Analyze Endpoint
echo ""
echo "Test 6: API Analyze Endpoint"
echo "----------------------------"
ANALYZE_RESPONSE=$(curl -s -X POST http://localhost:8000/api/analyze \
    -H "Content-Type: application/json" \
    -d '{"text": "This is an excellent product with great quality. I highly recommend it to everyone!", "language": "en"}')

if echo "$ANALYZE_RESPONSE" | grep -q '"prediction"'; then
    echo -e "${GREEN}✓ Analysis endpoint working${NC}"
    echo "$ANALYZE_RESPONSE" | jq '{prediction: .prediction, confidence: .confidence_percent}'
else
    echo -e "${RED}✗ Analysis endpoint failed${NC}"
    echo "$ANALYZE_RESPONSE"
    exit 1
fi

# Test 7: Container Logs Check
echo ""
echo "Test 7: Container Logs Check"
echo "----------------------------"
echo "Recent backend logs:"
docker compose logs --tail=5 backend
echo ""
echo "Recent frontend logs:"
docker compose logs --tail=5 frontend
echo -e "${GREEN}✓ Logs accessible${NC}"

# Test 8: Network Connectivity
echo ""
echo "Test 8: Network Connectivity"
echo "----------------------------"
NETWORK_EXISTS=$(docker network ls | grep clearreview-network || echo "")
if [ -n "$NETWORK_EXISTS" ]; then
    echo -e "${GREEN}✓ Docker network created${NC}"
else
    echo -e "${RED}✗ Docker network not found${NC}"
    exit 1
fi

# Summary
echo ""
echo "================================================"
echo -e "${GREEN}✓ All Docker Tests Passed!${NC}"
echo "================================================"
echo ""
echo "Application is running:"
echo "  Frontend: http://localhost:3000"
echo "  Backend API: http://localhost:8000"
echo "  API Docs: http://localhost:8000/docs"
echo ""
echo "To view logs: docker compose logs -f"
echo "To stop: docker compose down"
echo ""
