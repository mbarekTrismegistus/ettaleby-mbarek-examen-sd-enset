package ma.enset.bank.transferservice.domain;

import org.axonframework.eventsourcing.annotation.EventTag;

import java.math.BigDecimal;
import java.time.Instant;

public record TransferCreatedEvent(
        @EventTag String id,
        String beneficiaryId,
        String sourceRib,
        BigDecimal amount,
        String description,
        Instant date,
        TransferType type,
        TransferStatus status
) {
}
