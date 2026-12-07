# Gestion des bénéficiaires et des virements

Cette application bancaire réunit la gestion des bénéficiaires, le suivi des virements et un assistant conversationnel dans une interface web adaptée aux ordinateurs et aux mobiles. Le projet s'appuie sur des microservices et sépare les opérations d'écriture des consultations avec CQRS et Event Sourcing.

## Fonctionnalités

- **Bénéficiaires** : création, recherche et consultation des fiches. Le RIB est validé avant l'enregistrement.
- **Virements** : création, consultation et changement d'état d'une opération en attente.
- **Tableau de bord** : indicateurs, activité des sept derniers jours et répartition des virements par état.
- **Assistant** : conversation en langage naturel avec accès en lecture aux données des bénéficiaires et des virements via MCP.

## Interface

L'interface React utilise shadcn/ui pour les formulaires, les tableaux, la navigation et la conversation. Les graphiques présentent les virements enregistrés.

### Vue d'ensemble

Le tableau de bord rassemble les indicateurs et les graphiques d'activité.

![Tableau de bord](screenshots/frontend-dashboard.png)

### Bénéficiaires

La page permet d'ajouter un bénéficiaire et de retrouver les fiches enregistrées.

![Gestion des bénéficiaires](screenshots/frontend-beneficiaries.png)

### Virements

La liste présente les opérations, leurs montants et leurs états. Un formulaire permet de créer un virement.

![Gestion des virements](screenshots/frontend-transfers.png)

### Assistant

La conversation permet d'interroger les données métier depuis l'interface.

![Conversation avec l'assistant](screenshots/frontend-chat.png)

## Architecture technique

La passerelle API reçoit les requêtes de l'interface et les transmet aux services. Eureka assure la découverte des services et Config Server centralise leur configuration. Axon Server conserve les événements et transporte les messages ; chaque service métier dispose d'une projection PostgreSQL pour les lectures.

| Service | Rôle |
| --- | --- |
| Bénéficiaires | Enregistrement et consultation des bénéficiaires |
| Virements | Création, consultation et suivi des virements |
| Assistant | Conversation et outils MCP de lecture |
| Passerelle API | Routage des requêtes vers les services |
| Eureka | Découverte des services |
| Config Server | Configuration centralisée |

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

## Modèle métier

Un bénéficiaire contient ses informations d'identité, son RIB et son type de personne. Un virement référence un bénéficiaire et conserve son montant, sa date, son type et son état. Les commandes validées produisent des événements, puis les projections mettent à jour les données consultables.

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

Un virement valide commence à l'état `PENDING`. Il peut ensuite être exécuté, rejeté ou annulé. Une fois cet état changé, aucune autre transition n'est autorisée.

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

## Déploiement

Les services et l'interface disposent d'images Docker. Docker Compose assemble l'application avec Axon Server et PostgreSQL. Le pipeline GitHub Actions compile le projet, exécute les tests et vérifie le démarrage de la pile.
