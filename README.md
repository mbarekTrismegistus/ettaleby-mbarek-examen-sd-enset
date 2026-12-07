# Gestion des bénéficiaires et des virements

Application bancaire permettant de gérer des bénéficiaires, de créer et suivre des virements, et de consulter ces données avec un assistant conversationnel. L'interface web s'adapte aussi aux écrans mobiles.

## Interface

| Vue d'ensemble | Bénéficiaires |
| --- | --- |
| ![Tableau de bord](screenshots/frontend-dashboard.png) | ![Gestion des bénéficiaires](screenshots/frontend-beneficiaries.png) |
| Virements | Assistant |
| ![Gestion des virements](screenshots/frontend-transfers.png) | ![Conversation avec l'assistant](screenshots/frontend-chat.png) |

## Architecture

Le backend est composé de microservices Spring Boot. La passerelle distribue les requêtes, Eureka découvre les services et Config Server centralise leur configuration. Les services métier utilisent CQRS et Event Sourcing avec Axon Server ; PostgreSQL stocke leurs modèles de lecture. L'assistant consulte les données via MCP.

```mermaid
flowchart LR
  Navigateur["Interface React : ordinateur et mobile"] --> Passerelle["Passerelle API réactive"]
  Passerelle --> Beneficiaires["Service bénéficiaires"]
  Passerelle --> Virements["Service virements"]
  Passerelle --> Assistant["Service assistant"]
  Assistant -- "Outils MCP de lecture" --> Beneficiaires
  Assistant -- "Outils MCP de lecture" --> Virements
  Beneficiaires <--> Axon["Axon Server : événements et messages"]
  Virements <--> Axon
  Beneficiaires --> BaseBeneficiaires[("Projection PostgreSQL bénéficiaires")]
  Virements --> BaseVirements[("Projection PostgreSQL virements")]
  Passerelle -. découverte .-> Eureka["Eureka"]
  Beneficiaires -. découverte .-> Eureka
  Virements -. découverte .-> Eureka
  Assistant -. découverte .-> Eureka
  Configuration["Config Server"] -. configuration .-> Passerelle
  Configuration -. configuration .-> Beneficiaires
  Configuration -. configuration .-> Virements
  Configuration -. configuration .-> Assistant
```

Le projet fournit des images Docker, une configuration Docker Compose et un pipeline GitHub Actions pour la compilation, les tests et le déploiement.
