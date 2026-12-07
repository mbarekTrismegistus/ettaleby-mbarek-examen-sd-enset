# Gestion des bénéficiaires et des virements

Application web permettant de gérer des bénéficiaires et des virements. Elle repose sur des microservices Spring Boot, Spring Cloud et Axon Framework, avec une interface React utilisable sur ordinateur et sur mobile.

## Fonctionnalités

- Création et consultation des bénéficiaires.
- Création et suivi des virements.
- Assistant conversationnel qui consulte les données métier avec MCP.
- Tableau de bord et interface adaptée aux écrans d'ordinateur et de mobile.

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
