# POC bancaire — systèmes distribués agentiques

Ce dépôt réalise l'examen ENSET de systèmes distribués agentiques. Le projet Maven contient un module par microservice demandé : `beneficiary-service`, `transfer-service`, `chat-bot-service`, `gateway-service`, `discovery-service` et `config-service`. Une interface React adaptée aux écrans mobiles sera placée dans `frontend/`.

## Versions vérifiées

| Composant | Version | Documentation officielle |
| --- | --- | --- |
| Spring Boot | 4.2.0 | [Versions stables](https://docs.spring.io/spring-boot/reference/index.html) |
| Spring Cloud | 2026.0.0 | [Compatibilité avec Spring Boot 4.2.0](https://docs.spring.io/spring-cloud-release/reference/) |
| Spring AI | 2.1.0 | [Compatibilité avec Spring Boot 4.2](https://docs.spring.io/spring-ai/reference/2.1-SNAPSHOT/get-started/project-setup.html) |
| Axoniq Framework | 5.4.2 | [BOM sur Maven Central](https://central.sonatype.com/artifact/io.axoniq.framework/axoniq-framework-bom) |

Java 21 est requis par Axon Framework 5. Le démarreur Axoniq fournit la connexion à Axon Server. Axoniq Framework est soumis à ses propres conditions d'utilisation ; ce POC d'examen utilise le mode d'évaluation. Consulter les [notes de migration Axoniq](https://docs.axoniq.io/axon-framework-reference/5.4/advanced-migration/paths/5.0-to-5.1/) avant tout autre usage.

## Architecture

Les fichiers Mermaid [architecture](docs/architecture.mmd), [classes](docs/classes.mmd) et [transitions](docs/transitions.mmd) décrivent le système. L'interface appelle la passerelle réactive. Eureka découvre les services et Config Server centralise leur configuration. Les services métier publient leurs événements dans Axon Server et construisent chacun leur modèle de lecture PostgreSQL. L'assistant accède exclusivement à ces modèles de lecture via MCP.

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

## État actuel

Les six modules Maven compilent avec les versions indiquées. La configuration centralisée, Eureka et les routes de la passerelle sont en place. Le service des bénéficiaires possède son modèle de commande, sa projection PostgreSQL et ses API REST. Sept tests passent : règles de création, persistance du modèle de lecture avec H2 et contrats HTTP. Le test d'intégration avec Axon Server et PostgreSQL reste à faire. Les autres services métier restent à réaliser.

L'API des bénéficiaires propose `POST /api/beneficiaries`, `GET /api/beneficiaries` et `GET /api/beneficiaries/{id}`. La création renvoie `202 Accepted` et l'identifiant généré ; la projection de lecture peut apparaître avec un léger délai. Cette séparation suit le fonctionnement des [gestionnaires d'événements Axon](https://docs.axoniq.io/axon-framework-reference/5.4/events/event-handlers/) et des [dépôts Spring Data JPA](https://docs.spring.io/spring-data/jpa/reference/repositories/core-concepts.html).

La méthode privée de simulation accepte les RIB marocains composés de 24 chiffres, conformément à la [description de Bank Al-Maghrib](https://www.bkam.ma/fr/content/download/360384/3029676/R%C3%A8glement%20des%20achats.pdf#page=194). Elle ne prétend pas vérifier l'existence du compte ni remplacer un véritable service bancaire.

Le [journal des changements](CHANGELOG.md) est mis à jour à chaque commit. Le sujet d'examen PDF est ignoré par Git ; le futur rapport PDF pourra être suivi dans le dépôt.
