package ma.enset.bank.beneficiaryservice.domain;

import org.axonframework.messaging.commandhandling.annotation.Command;

@Command(routingKey = "id")
public record CreateBeneficiaryCommand(
        String id,
        String name,
        String firstName,
        String rib,
        PersonType personType
) {}
