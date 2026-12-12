#!/bin/bash
# Integration Testing Script for ClearReview
# Tests end-to-end functionality of backend and frontend

set -e

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo "================================================"
echo "ClearReview Integration Testing"
echo "================================================"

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

# Source .env (handle values with spaces)
set -a
source ./.env
set +a
# Keep backend-only settings out of Docker/CLI subprocesses.
unset DEBUG

# Verify GEMINI_API_KEY is set
if [ -z "$GEMINI_API_KEY" ] || [ "$GEMINI_API_KEY" = "your_gemini_api_key_here" ]; then
    echo -e "${RED}✗ GEMINI_API_KEY not configured in .env${NC}"
    exit 1
fi

echo -e "${GREEN}✓ Environment configuration loaded${NC}"

# Test 1: Backend Health Check
echo ""
echo "Test 1: Backend Health Check"
echo "------------------------------"
BACKEND_HEALTH=$(curl -s http://localhost:8000/api/health || echo "FAILED")
if echo "$BACKEND_HEALTH" | grep -qE '"status":"(healthy|degraded)"'; then
    echo -e "${GREEN}✓ Backend is accessible${NC}"
    echo "$BACKEND_HEALTH" | jq '.'
    # Warn if degraded but continue
    if echo "$BACKEND_HEALTH" | grep -q '"status":"degraded"'; then
        echo -e "${YELLOW}⚠ Backend is degraded (Gemini may be unavailable, fallbacks will be used)${NC}"
    fi
else
    echo -e "${RED}✗ Backend health check failed${NC}"
    echo "Make sure backend is running: cd backend && uv run uvicorn app.main:app --reload"
    exit 1
fi

# Test 2: Backend Analyze Endpoint (English)
echo ""
echo "Test 2: Backend Analyze Endpoint (English)"
echo "-------------------------------------------"
RESPONSE_EN=$(curl -s -X POST http://localhost:8000/api/analyze \
    -H "Content-Type: application/json" \
    -d '{"text": "This is an amazing product! I highly recommend it to anyone looking for quality.", "language": "en"}')

if echo "$RESPONSE_EN" | grep -q '"prediction"'; then
    echo -e "${GREEN}✓ English analysis successful${NC}"
    echo "$RESPONSE_EN" | jq '{prediction: .prediction, confidence: .confidence_percent, explanation: .explanation}'
else
    echo -e "${RED}✗ English analysis failed${NC}"
    echo "$RESPONSE_EN"
    exit 1
fi

# Test 3: Backend Analyze Endpoint (Malay)
echo ""
echo "Test 3: Backend Analyze Endpoint (Malay)"
echo "-----------------------------------------"
RESPONSE_MS=$(curl -s -X POST http://localhost:8000/api/analyze \
    -H "Content-Type: application/json" \
    -d '{"text": "Great product! Very comfortable and well made. Highly recommend.", "language": "ms"}')

if echo "$RESPONSE_MS" | grep -q '"prediction"'; then
    echo -e "${GREEN}✓ Malay analysis successful${NC}"
    echo "$RESPONSE_MS" | jq '{prediction: .prediction, confidence: .confidence_percent, explanation: .explanation}'
else
    echo -e "${RED}✗ Malay analysis failed${NC}"
    echo "$RESPONSE_MS"
    exit 1
fi

# Test 4: Backend Analyze Endpoint (Chinese)
echo ""
echo "Test 4: Backend Analyze Endpoint (Chinese)"
echo "-------------------------------------------"
RESPONSE_ZH=$(curl -s -X POST http://localhost:8000/api/analyze \
    -H "Content-Type: application/json" \
    -d '{"text": "Excellent quality. I love this product very much. Would definitely buy again.", "language": "zh"}')

if echo "$RESPONSE_ZH" | grep -q '"prediction"'; then
    echo -e "${GREEN}✓ Chinese analysis successful${NC}"
    echo "$RESPONSE_ZH" | jq '{prediction: .prediction, confidence: .confidence_percent, explanation: .explanation}'
else
    echo -e "${RED}✗ Chinese analysis failed${NC}"
    echo "$RESPONSE_ZH"
    exit 1
fi

# Test 5: Backend Analyze Endpoint (Tamil)
echo ""
echo "Test 5: Backend Analyze Endpoint (Tamil)"
echo "-----------------------------------------"
RESPONSE_TA=$(curl -s -X POST http://localhost:8000/api/analyze \
    -H "Content-Type: application/json" \
    -d '{"text": "Perfect for my needs. The quality is outstanding and the price is reasonable.", "language": "ta"}')

if echo "$RESPONSE_TA" | grep -q '"prediction"'; then
    echo -e "${GREEN}✓ Tamil analysis successful${NC}"
    echo "$RESPONSE_TA" | jq '{prediction: .prediction, confidence: .confidence_percent, explanation: .explanation}'
else
    echo -e "${RED}✗ Tamil analysis failed${NC}"
    echo "$RESPONSE_TA"
    exit 1
fi

# Test 6: Backend Error Handling (Text too short)
echo ""
echo "Test 6: Backend Error Handling (Text too short)"
echo "------------------------------------------------"
ERROR_RESPONSE=$(curl -s -X POST http://localhost:8000/api/analyze \
    -H "Content-Type: application/json" \
    -d '{"text": "Short", "language": "en"}')

if echo "$ERROR_RESPONSE" | grep -q '"detail"'; then
    echo -e "${GREEN}✓ Error handling works correctly${NC}"
    echo "$ERROR_RESPONSE" | jq '.detail[0]'
else
    echo -e "${YELLOW}⚠ Unexpected response for invalid input${NC}"
    echo "$ERROR_RESPONSE"
fi

# Test 7: Frontend Health Check
echo ""
echo "Test 7: Frontend Health Check"
echo "------------------------------"
FRONTEND_STATUS=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000 || echo "FAILED")
if [ "$FRONTEND_STATUS" = "200" ]; then
    echo -e "${GREEN}✓ Frontend is accessible${NC}"
else
    echo -e "${RED}✗ Frontend health check failed (HTTP $FRONTEND_STATUS)${NC}"
    echo "Make sure frontend is running: cd frontend && npm run dev"
    exit 1
fi

# Test 8: SHAP Features Validation
echo ""
echo "Test 8: SHAP Features Validation"
echo "---------------------------------"
SHAP_FEATURES=$(echo "$RESPONSE_EN" | jq '.shap_features')
FEATURE_COUNT=$(echo "$SHAP_FEATURES" | jq 'length')

if [ "$FEATURE_COUNT" -gt 0 ]; then
    echo -e "${GREEN}✓ SHAP features present ($FEATURE_COUNT features)${NC}"
    echo "$SHAP_FEATURES" | jq '.[0:3]'
else
    echo -e "${RED}✗ SHAP features missing${NC}"
    exit 1
fi

# Test 9: Model Metadata Check
echo ""
echo "Test 9: Model Metadata Check"
echo "-----------------------------"
MODEL_VERSION=$(echo "$BACKEND_HEALTH" | jq -r '.model_version')
MODEL_LOADED=$(echo "$BACKEND_HEALTH" | jq -r '.model_loaded')
SHAP_LOADED=$(echo "$BACKEND_HEALTH" | jq -r '.shap_loaded')
GEMINI_AVAILABLE=$(echo "$BACKEND_HEALTH" | jq -r '.gemini_available')

# Model and SHAP are critical; Gemini is optional (fallbacks available)
if [ "$MODEL_LOADED" = "true" ] && [ "$SHAP_LOADED" = "true" ]; then
    echo -e "${GREEN}✓ Core components loaded successfully${NC}"
    echo "  Model Version: $MODEL_VERSION"
    echo "  Model Loaded: $MODEL_LOADED"
    echo "  SHAP Loaded: $SHAP_LOADED"
    echo "  Gemini Available: $GEMINI_AVAILABLE"
    if [ "$GEMINI_AVAILABLE" != "true" ]; then
        echo -e "${YELLOW}⚠ Gemini unavailable (fallback explanations will be used)${NC}"
    fi
else
    echo -e "${RED}✗ Critical components not loaded properly${NC}"
    exit 1
fi

# Summary
echo ""
echo "================================================"
echo -e "${GREEN}✓ All Integration Tests Passed!${NC}"
echo "================================================"
echo ""
echo "Next Steps:"
echo "  - Test the full application in browser at http://localhost:3000"
echo "  - Test language switching in the UI"
echo "  - Test history functionality"
echo "  - Test with various review lengths and types"
echo ""
