package ma.enset.bank.transferservice.domain;

import org.axonframework.messaging.commandhandling.annotation.Command;
import org.axonframework.modelling.annotation.TargetEntityId;

@Command(routingKey = "id")
public record ChangeTransferStatusCommand(
        @TargetEntityId String id,
        TransferStatus status
) {
}
