package ma.enset.bank.beneficiaryservice.query;

import ma.enset.bank.beneficiaryservice.domain.BeneficiaryCreatedEvent;
import org.axonframework.messaging.eventhandling.annotation.EventHandler;
import org.springframework.stereotype.Component;

@Component
public class BeneficiaryProjection {
    private final BeneficiaryRepository repository;

    public BeneficiaryProjection(BeneficiaryRepository repository) {
        this.repository = repository;
    }

    @EventHandler
    public void on(BeneficiaryCreatedEvent event) {
        repository.save(new BeneficiaryView(
                event.id(), event.name(), event.firstName(), event.rib(), event.personType()));
    }
}
