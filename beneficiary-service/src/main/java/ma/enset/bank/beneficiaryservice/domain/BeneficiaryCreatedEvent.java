package ma.enset.bank.beneficiaryservice.domain;

import org.axonframework.eventsourcing.annotation.EventTag;

public record BeneficiaryCreatedEvent(
        @EventTag String id,
        String name,
        String firstName,
        String rib,
        PersonType personType
) {}
