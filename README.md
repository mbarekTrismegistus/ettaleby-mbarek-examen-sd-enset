# Gestion des bénéficiaires et des virements

Application bancaire de gestion des bénéficiaires et des virements, accessible sur ordinateur et sur mobile. Le backend repose sur des microservices Spring Boot, Spring Cloud et Axon Framework. L'interface est développée avec React et shadcn/ui.

## Fonctionnalités

- Enregistrement, recherche et consultation des bénéficiaires.
- Création des virements et suivi de leurs changements d'état.
- Tableau de bord avec indicateurs, graphiques d'activité et répartition par état.
- Assistant conversationnel qui consulte les données métier via MCP.

## Interface web

L'interface utilise les composants shadcn/ui pour la navigation, les formulaires, les tableaux, les fiches détaillées et la conversation. Les graphiques sont alimentés par les virements enregistrés. La présentation sombre s'adapte aux écrans d'ordinateur et de mobile.

## Déploiement

Les services et l'interface disposent d'images Docker. Docker Compose démarre l'application avec Axon Server et les bases PostgreSQL. Un pipeline GitHub Actions compile le projet, exécute les tests, construit les images et vérifie le déploiement de la pile.

## Architecture

La passerelle API distribue les requêtes aux services. Eureka assure leur découverte et Config Server centralise leur configuration. Les services métier utilisent CQRS et Event Sourcing : Axon Server conserve les événements, tandis que PostgreSQL contient les modèles de lecture.

### Architecture technique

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

### Diagramme global des classes

```mermaid
classDiagram
  class Beneficiary {
    String id
    String name
    String firstName
    String rib
    PersonType personType
  }
  class PersonType {
    <<enumeration>>
    PHYSICAL
    LEGAL
  }
  class Transfer {
    String id
    String beneficiaryId
    String sourceRib
    BigDecimal amount
    String description
    Instant date
    TransferType type
    TransferStatus status
  }
  class TransferType {
    <<enumeration>>
    NORMAL
    INSTANT
  }
  class TransferStatus {
    <<enumeration>>
    PENDING
    EXECUTED
    REJECTED
    CANCELED
  }
  Beneficiary --> PersonType : type de personne
  Transfer --> TransferType : type de virement
  Transfer --> TransferStatus : état
  Transfer --> Beneficiary : beneficiaryId
```

### Transitions des virements

```mermaid
stateDiagram-v2
  [*] --> PENDING : création valide
  PENDING --> EXECUTED : exécution
  PENDING --> REJECTED : rejet
  PENDING --> CANCELED : annulation
  EXECUTED --> [*]
  REJECTED --> [*]
  CANCELED --> [*]
```
