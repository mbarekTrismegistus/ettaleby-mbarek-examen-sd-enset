package ma.enset.bank.transferservice.domain;

import org.axonframework.eventsourcing.annotation.EventTag;

public record TransferStatusChangedEvent(
        @EventTag String id,
        TransferStatus status
) {
}
