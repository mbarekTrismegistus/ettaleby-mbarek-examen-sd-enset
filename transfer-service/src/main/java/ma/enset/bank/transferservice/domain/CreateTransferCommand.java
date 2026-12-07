package ma.enset.bank.transferservice.domain;

import org.axonframework.messaging.commandhandling.annotation.Command;

import java.math.BigDecimal;
import java.time.Instant;

@Command(routingKey = "id")
public record CreateTransferCommand(
        String id,
        String beneficiaryId,
        String sourceRib,
        BigDecimal amount,
        String description,
        Instant date,
        TransferType type
) {
}
