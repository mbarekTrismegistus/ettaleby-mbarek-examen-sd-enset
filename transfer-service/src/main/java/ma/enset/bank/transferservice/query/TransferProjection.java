package ma.enset.bank.transferservice.query;

import ma.enset.bank.transferservice.domain.TransferCreatedEvent;
import ma.enset.bank.transferservice.domain.TransferStatusChangedEvent;
import org.axonframework.messaging.eventhandling.annotation.EventHandler;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class TransferProjection {
    private final TransferRepository repository;

    public TransferProjection(TransferRepository repository) {
        this.repository = repository;
    }

    @EventHandler
    public void on(TransferCreatedEvent event) {
        repository.save(new TransferView(
                event.id(), event.beneficiaryId(), event.sourceRib(), event.amount(),
                event.description(), event.date(), event.type(), event.status()));
    }

    @EventHandler
    @Transactional
    public void on(TransferStatusChangedEvent event) {
        TransferView transfer = repository.findById(event.id())
                .orElseThrow(() -> new IllegalStateException("Transfer not found: " + event.id()));
        transfer.setStatus(event.status());
        repository.save(transfer);
    }
}
