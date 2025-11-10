export const gcpData = {
    "name": "My GCP Organization",
    "type": "organization",
    "id": "123456789012",
    "children": [
      {
        "name": "Billing Accounts",
        "type": "folder",
        "id": "folder-billing-123",
        "children": [
          { "name": "Billing Account 1", "type": "billing", "id": "01A2B3-C4D5E6-F7G8H9" }
        ]
      },
      {
        "name": "Production",
        "type": "folder",
        "id": "folder-prod-456",
        "children": [
          {
            "name": "Web Applications",
            "type": "folder",
            "id": "folder-webapps-789",
            "children": [
              { "name": "Frontend Project", "type": "project", "id": "gcp-project-frontend" },
              { "name": "Backend API Project", "type": "project", "id": "gcp-project-backend" }
            ]
          },
          {
            "name": "Data Processing",
            "type": "folder",
            "id": "folder-data-abc",
            "children": [
              { "name": "Data Warehouse Project", "type": "project", "id": "gcp-project-dwh" },
              { "name": "ETL Project", "type": "project", "id": "gcp-project-etl" }
            ]
          }
        ]
      },
      {
        "name": "Development",
        "type": "folder",
        "id": "folder-dev-def",
        "children": [
          { "name": "Sandbox Project", "type": "project", "id": "gcp-project-sandbox" },
          { "name": "CI/CD Project", "type": "project", "id": "gcp-project-cicd" }
        ]
      }
    ]
  };