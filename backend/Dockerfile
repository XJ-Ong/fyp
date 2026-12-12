FROM python:3.12-slim

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    gcc \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Install uv
RUN curl -LsSf https://astral.sh/uv/install.sh | sh
ENV PATH="/root/.local/bin:$PATH"

# Copy dependency files from root
COPY pyproject.toml uv.lock* ./

# Install dependencies with backend group (includes FastAPI, SHAP, scikit-learn, google-genai)
RUN uv sync --frozen --group backend --no-dev || uv sync --group backend --no-dev

# Copy application code from backend subdirectory
COPY backend/app ./app

# Expose port
EXPOSE 8000

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
    CMD curl -f http://localhost:8000/api/health || exit 1

# Run the application
# Use the synced environment directly so no dev dependencies are installed at runtime
CMD ["/app/.venv/bin/uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
