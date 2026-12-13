# ClearReview

**AI-Review Detection with Explainable AI**

An explainable machine learning system for detecting AI-generated product reviews, designed for Malaysian e-commerce users with multilingual support (English, Malay, Chinese, Tamil).

## 🎯 Project Overview

ClearReview is a Project that addresses the growing problem of AI-generated fake reviews in e-commerce by providing:

- **AI Detection**: Machine learning classifier (90.84% F1-score) to identify AI-generated vs human-written reviews
- **Explainability**: SHAP-based feature importance visualization showing why a review was flagged
- **Multilingual Support**: Explanations in English, Malay (Bahasa Malaysia), Chinese (Simplified), and Tamil

This project contributes to **UN Sustainable Development Goal 12**: Responsible Consumption and Production.

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     Frontend (React)                    │
│  • Review Input  • Language Selector  • Results Display │
│  • SHAP Visualization  • History Management             │
└────────────────────────┬────────────────────────────────┘
                         │ HTTP/REST API
┌────────────────────────▼────────────────────────────────┐
│                   Backend (FastAPI)                     │
│  • ML Model (Logistic Regression + TF-IDF)              │
│  • SHAP Explainer                                       │
│  • Gemini 3.5 Flash Lite (Multilingual Explanations)    │
└─────────────────────────────────────────────────────────┘
```

**Tech Stack**:
- **Backend**: Python 3.12, FastAPI, scikit-learn, SHAP, Gemini API
- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS, Recharts, i18next
- **Deployment**: Docker, Docker Compose, Nginx
- **Package Management**: uv (backend), npm (frontend)

## 🚀 Quick Start

### Option 1: Docker (Recommended)

```bash
# 1. Clone repository
git clone <repository-url>
cd fyp

# 2. Configure environment
cp .env.example .env
# Edit .env and add your GEMINI_API_KEY

# 3. Start with Docker
docker compose up -d

# 4. Access application
# Frontend: http://localhost:3000
# Backend: http://localhost:8000
# API Docs: http://localhost:8000/docs
```

### Option 2: Local Development

Configure the environment file at the **project root**:

```bash
cp .env.example .env
# Edit the root .env and add your GEMINI_API_KEY
```

**Backend**:
```bash
cd backend

# Install uv (if not installed)
curl -LsSf https://astral.sh/uv/install.sh | sh

# Install backend dependencies (backend deps live in a uv group)
uv sync --group backend

# Start backend (the root .env is loaded automatically)
uv run uvicorn app.main:app --reload
```

**Frontend**:
```bash
cd frontend

# Install dependencies
npm install

# Type-check the codebase
npm run typecheck

# Start development server
npm run dev
```

## 📋 Prerequisites

### For Docker Deployment
- Docker 20.10+
- Docker Compose 2.0+
- Gemini API key ([Get here](https://makersuite.google.com/app/apikey))

### For Local Development
- Python 3.12+
- Node.js 22+ (Node 24 used in Docker)
- uv package manager
- Gemini API key

### System Requirements
- **RAM**: 4GB minimum (8GB recommended)
- **Disk**: 2GB free space
- **CPU**: 2+ cores recommended

## 🧪 Testing

### Run All Tests

```bash
# Backend tests
cd backend
uv run pytest tests/ -v

# Frontend tests
cd frontend
npm test

# Integration tests (requires running services)
./test_integration.sh

# Docker tests
./test_docker.sh
```

### Test Coverage

```bash
# Backend coverage
cd backend
uv run pytest tests/ --cov=app --cov-report=html
open htmlcov/index.html

# Frontend coverage  
cd frontend
npm test -- --coverage
open coverage/index.html
```

## 🌐 API Documentation

Once running, visit:
- **Interactive API docs**: http://localhost:8000/docs
- **OpenAPI JSON**: http://localhost:8000/openapi.json

### Example API Request

```bash
curl -X POST http://localhost:8000/api/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "text": "This is an amazing product! I highly recommend it to everyone. Great quality and excellent value.",
    "language": "en"
  }'
```

### Example API Response

```json
{
  "prediction": "AI-generated",
  "confidence": 0.87,
  "confidence_percent": "87.0%",
  "shap_features": [
    {"feature": "highly recommend", "value": 0.42, "type": "CG"},
    {"feature": "great quality", "value": 0.31, "type": "CG"},
    {"feature": "anyone", "value": 0.28, "type": "CG"}
  ],
  "explanation": "This review appears AI-generated based on formulaic phrases like 'highly recommend' and generic patterns...",
  "model_version": "LogisticRegression",
  "timestamp": "2026-12-13T02:30:45.123Z",
  "processing_time_ms": 234
}
```

## 🔧 Configuration

### Environment Variables

Copy [`.env.example`](.env.example) to `.env` in the project root and fill in your values:

```bash
cp .env.example .env
```

### Port Configuration

Default ports:
- **Frontend**: 3000
- **Backend**: 8000

To change, edit `docker-compose.yml` or your own `.env` file.

## 📊 Model Information

**Classifier**: Logistic Regression with TF-IDF features  
**Training Dataset**: 40,432 Amazon reviews (Salminen et al., 2022)  
**Performance Metrics**:
- Accuracy: 90.80%
- Precision: 90.63%
- Recall: 91.08%
- F1-Score: 90.84%

**Explainability**: SHAP (SHapley Additive exPlanations)  
**Languages**: English, Malay, Chinese (Simplified), Tamil

## 🗂️ Project Structure

```
fyp/
├── backend/                    # FastAPI backend
│   ├── app/
│   │   ├── api/               # API routes and schemas
│   │   ├── core/              # Configuration and services
│   │   ├── models/            # ML model artifacts
│   │   ├── inference.py       # Model inference logic
│   │   └── main.py           # FastAPI application
│   ├── tests/                 # Backend tests
│   ├── Dockerfile            # Backend container
│   └── pyproject.toml        # Python dependencies
├── frontend/                  # React + TypeScript frontend
│   ├── src/
│   │   ├── components/       # React components (.tsx)
│   │   ├── i18n/            # Translations (.ts loader + JSON)
│   │   ├── services/        # API and storage services (.ts)
│   │   ├── App.tsx          # Main application
│   │   └── types.ts         # Shared frontend types
│   ├── Dockerfile           # Frontend container
│   ├── nginx.conf           # Nginx configuration
│   ├── package.json         # Node dependencies
│   └── tsconfig.json        # TypeScript configuration
├── docker-compose.yml       # Docker orchestration
├── test_integration.sh      # Integration tests
├── test_docker.sh          # Docker tests
└── README.md               # This file
```

## 🐛 Troubleshooting

### Backend won't start
```bash
# Check logs
docker compose logs backend

# Verify .env configuration
cat .env | grep GEMINI_API_KEY

# Verify model files exist
ls backend/app/models/champion/
```

### Frontend can't reach backend
```bash
# Check if backend is running
curl http://localhost:8000/api/health

# Check Docker network
docker network inspect clearreview-network

# Restart services
docker compose restart
```

### "Model not found" error
```bash
# Ensure model files are present
ls backend/app/models/champion/
# Should contain: champion_model.joblib, shap_explainer.joblib, champion_metadata.json
```
