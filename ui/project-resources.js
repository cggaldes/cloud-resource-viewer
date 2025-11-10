export const projectResources = {
    "gcp-project-frontend": {
      "children": [
        {
          "name": "Storage",
          "type": "category",
          "children": [
            { 
              "name": "frontend-assets-bucket", 
              "type": "resource", 
              "resourceType": "GCS_BUCKET", 
              "id": "frontend-assets-bucket-123",
              "links": ["gcp-project-backend/Compute/backend-service"]
            }
          ]
        }
      ]
    },
    "gcp-project-backend": {
        "children": [
          {
            "name": "Storage",
            "type": "category",
            "children": [
              { "name": "backend-api-logs", "type": "resource", "resourceType": "GCS_BUCKET", "id": "backend-api-logs-456" }
            ]
          },
          {
            "name": "Compute",
            "type": "category",
            "children": [
              { "name": "backend-service", "type": "resource", "resourceType": "CLOUD_RUN", "id": "backend-service-abc" }
            ]
          }
        ]
    },
    "gcp-project-dwh": {
        "children": [
          {
            "name": "Storage",
            "type": "category",
            "children": [
              { "name": "data-warehouse-landing", "type": "resource", "resourceType": "GCS_BUCKET", "id": "data-warehouse-landing-789" }
            ]
          }
        ]
    },
    "gcp-project-etl": {
        "children": [
          {
            "name": "Storage",
            "type": "category",
            "children": [
              { "name": "etl-staging-bucket", "type": "resource", "resourceType": "GCS_BUCKET", "id": "etl-staging-bucket-abc" }
            ]
          }
        ]
    },
    "gcp-project-sandbox": {
        "children": [
          {
            "name": "Storage",
            "type": "category",
            "children": [
              { "name": "sandbox-test-data", "type": "resource", "resourceType": "GCS_BUCKET", "id": "sandbox-test-data-def" },
              { "name": "sandbox-test-data-2", "type": "resource", "resourceType": "GCS_BUCKET", "id": "sandbox-test-data-2-def" }
            ]
          }
        ]
    },
    "gcp-project-cicd": {
        "children": [
          {
            "name": "Storage",
            "type": "category",
            "children": [
              { "name": "cicd-build-artifacts", "type": "resource", "resourceType": "GCS_BUCKET", "id": "cicd-build-artifacts-ghi" }
            ]
          }
        ]
    }
  };
