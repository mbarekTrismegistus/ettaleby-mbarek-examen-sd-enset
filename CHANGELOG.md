# Journal des changements

Chaque commit de réalisation ajoute ici une entrée décrivant les modifications et la vérification effectuée.

## En cours

- Projection de lecture PostgreSQL des bénéficiaires, dépôt JPA et API REST de création et consultation. Sept tests passent avec `mvn -pl beneficiary-service -am test`, dont un test JPA sur H2 et trois tests des contrats HTTP.
- Modèle de commande des bénéficiaires : événement de création, contrôle des champs obligatoires et méthode privée simulant la validation du RIB. Trois tests unitaires passent avec `mvn -pl beneficiary-service -am test`.
- Documentation du projet traduite en français ; diagrammes d'architecture, de classes et de transitions au format Mermaid, également intégrés au README pour l'affichage sur GitHub.

## Commits précédents

- Configuration centralisée de Config Server, Eureka et des routes de la passerelle ; fichiers YAML vérifiés.
- Création des six modules Maven avec les versions compatibles documentées ; `mvn validate` et `mvn package` réussis.
- Ajout de `.gitignore`, y compris la règle spécifique au sujet PDF.
