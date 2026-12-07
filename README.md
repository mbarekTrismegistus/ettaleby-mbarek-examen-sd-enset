# Banking microservices exam POC

This repository implements the two-page ENSET distributed systems exam. The Maven reactor has one module per required microservice: beneficiary, transfer, chatbot, gateway, discovery, and configuration. The responsive frontend lives separately under `frontend/`.

## Verified dependency versions

| Component | Pinned version | Official source |
| --- | --- | --- |
| Spring Boot | 4.2.0 | [Spring Boot stable docs](https://docs.spring.io/spring-boot/reference/index.html) |
| Spring Cloud | 2026.0.0 | [Spring Cloud release train](https://docs.spring.io/spring-cloud-release/reference/) |
| Spring AI | 2.1.0 | [Spring AI setup and compatibility](https://docs.spring.io/spring-ai/reference/2.1-SNAPSHOT/get-started/project-setup.html) |
| Axoniq Framework | 5.4.2 | [Maven Central BOM](https://central.sonatype.com/artifact/io.axoniq.framework/axoniq-framework-bom) |

Java 21 is used because Axon Framework 5 requires it. The Axoniq starter supplies the Axon Server connector. Axoniq Framework has separate terms of service; this exam POC uses its evaluation mode. See [Axoniq's migration notes](https://docs.axoniq.io/axon-framework-reference/5.4/advanced-migration/paths/5.0-to-5.1/) before using it beyond the POC.

## Intended architecture

The React frontend calls the reactive API Gateway. Eureka provides discovery and Config Server serves shared settings. Beneficiary and transfer services handle commands through event-sourced Axon entities, publish events to Axon Server, and project them into separate PostgreSQL read databases. Their read models are exposed as REST queries and read-only MCP tools. The chatbot is an MCP client to those tools and uses a configurable language model. Axon Server is the event store and asynchronous message router.

The implementation and test evidence will be added incrementally. The exam PDF is intentionally ignored; the submitted report PDF will be tracked.
