# ==============================================================================
# Single-Container Production Dockerfile for Hugging Face Spaces (Port 7860)
# Bundles React/Vite Frontend + Spring Boot/Tribuo Backend + PyTorch Inception-V3
# ==============================================================================

# --- Stage 1: Build React + TypeScript Frontend ---
FROM node:20-alpine AS frontend-builder
WORKDIR /frontend

COPY frontend/package*.json ./
RUN npm ci

COPY frontend/ ./
RUN npm run build

# --- Stage 2: Package Spring Boot Backend with Embedded Frontend Static Assets ---
FROM maven:3.9.6-eclipse-temurin-17 AS backend-builder
WORKDIR /backend

COPY backend/pom.xml ./
RUN mvn dependency:go-offline -B

COPY backend/src ./src
# Embed built React SPA (including Thesis_Document.pdf) into Spring Boot static resources
COPY --from=frontend-builder /frontend/dist ./src/main/resources/static

RUN mvn clean package -DskipTests -B

# --- Stage 3: Runtime Image (Java 17 JRE + Python 3 + PyTorch CPU + Models) ---
FROM eclipse-temurin:17-jre-jammy
WORKDIR /app

# Install Python 3 and headless OpenCV system libs
RUN apt-get update && apt-get install -y --no-install-recommends \
    python3 \
    python3-pip \
    libglib2.0-0 \
    && rm -rf /var/lib/apt/lists/*

# Shared cache dirs (writable for non-root containers; Railway injects PORT automatically)
ENV PORT=8080 \
    PYTHON_CMD=python3 \
    TORCH_HOME=/app/.cache/torch \
    HF_HOME=/app/.cache/huggingface \
    MPLCONFIGDIR=/tmp

# Install Python ML dependencies (CPU PyTorch + timm + headless OpenCV)
RUN pip3 install --no-cache-dir torch torchvision --index-url https://download.pytorch.org/whl/cpu && \
    pip3 install --no-cache-dir timm pillow opencv-python-headless numpy scipy

# Pre-download Inception-V3 weights at build time so the first leaf upload is instant
RUN mkdir -p /app/.cache/torch /app/.cache/huggingface /app/scratch && \
    python3 -c "import timm; timm.create_model('inception_v3.tf_in1k', pretrained=True, num_classes=0)" && \
    chmod -R 777 /app/.cache /app/scratch

# Copy Spring Boot executable JAR
COPY --from=backend-builder /backend/target/FeatureSelection_BlackHole_Optimizer-1.0-SNAPSHOT.jar /app/app.jar

# Copy serialized Tribuo models, Python extractor, and 8,003-leaf reference embeddings cache
COPY backend/models/ /app/models/
COPY backend/extractor/extract_features.py /app/extractor/extract_features.py
COPY backend/scratch/dataset_embeddings_cache.npz /app/scratch/dataset_embeddings_cache.npz

RUN chmod -R 777 /app/scratch

EXPOSE 8080

ENTRYPOINT ["java", "-XX:MaxRAMPercentage=55.0", "-jar", "/app/app.jar"]
