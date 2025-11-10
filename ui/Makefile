# Makefile for gcp-folder-viewer

.PHONY: all install run build deploy clean

all: run

# Install dependencies
install:
	@echo "Installing Node.js dependencies..."
	npm install

# Run the development server
run: install
	@echo "Starting the development server..."
	npm start

# Build the Docker image
build:
	@echo "Building the Docker image..."
	docker build -t gcp-folder-viewer .

# Deploy to Google Cloud Run (placeholder)
# Replace <PROJECT_ID> and <REGION> with your GCP project details.
deploy: build
	@echo "Deploying to Google Cloud Run..."
	# gcloud run deploy gcp-folder-viewer \
	#   --image gcr.io/<PROJECT_ID>/gcp-folder-viewer \
	#   --platform managed \
	#   --region <REGION> \
	#   --allow-unauthenticated

# Clean up generated files
clean:
	@echo "Cleaning up..."
	rm -rf node_modules
	rm -f package-lock.json

