package ma.enset.bank.beneficiaryservice.domain;

import org.axonframework.eventsourcing.annotation.EventSourcingHandler;
import org.axonframework.eventsourcing.annotation.reflection.EntityCreator;
import org.axonframework.extension.spring.stereotype.EventSourced;
import org.axonframework.messaging.commandhandling.annotation.CommandHandler;
import org.axonframework.messaging.eventhandling.gateway.EventAppender;

@EventSourced(tagKey = "id")
public class BeneficiaryAggregate {
    private String id;

    @EntityCreator
    protected BeneficiaryAggregate() {
    }

    @CommandHandler
    public static BeneficiaryAggregate handle(CreateBeneficiaryCommand command, EventAppender appender) {
        if (command.id() == null || command.id().isBlank()
                || command.name() == null || command.name().isBlank()
                || command.firstName() == null || command.firstName().isBlank()
                || command.personType() == null) {
            throw new IllegalArgumentException("Beneficiary fields are required");
        }
        if (!simulateRibValidationService(command.rib())) {
            throw new IllegalArgumentException("Invalid beneficiary RIB");
        }

        appender.append(new BeneficiaryCreatedEvent(
                command.id(), command.name().trim(), command.firstName().trim(),
                command.rib(), command.personType()));
        return new BeneficiaryAggregate();
    }

    @EventSourcingHandler
    private void on(BeneficiaryCreatedEvent event) {
        this.id = event.id();
    }

    // POC stand-in for a REST RIB-validation service response.
    private static boolean simulateRibValidationService(String rib) {
        return rib != null && rib.matches("[0-9]{24}");
    }
}
