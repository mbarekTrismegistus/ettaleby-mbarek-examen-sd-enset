package ma.enset.bank.beneficiaryservice.domain;

import org.axonframework.messaging.eventhandling.gateway.EventAppender;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;

class BeneficiaryAggregateTest {
    private final EventAppender appender = mock(EventAppender.class);

    @Test
    void acceptsValidBeneficiaryAndAppendsEvent() {
        CreateBeneficiaryCommand command = new CreateBeneficiaryCommand(
                "id-1", "Doe", "Jane", "123456789012345678901234", PersonType.PHYSICAL);

        BeneficiaryAggregate.handle(command, appender);

        verify(appender).append(any(BeneficiaryCreatedEvent.class));
    }

    @Test
    void rejectsInvalidRibWithoutEvent() {
        CreateBeneficiaryCommand command = new CreateBeneficiaryCommand(
                "id-2", "Doe", "Jane", "bad-rib", PersonType.PHYSICAL);

        assertThrows(IllegalArgumentException.class, () -> BeneficiaryAggregate.handle(command, appender));
        verifyNoInteractions(appender);
    }

    @Test
    void rejectsMissingRequiredFields() {
        CreateBeneficiaryCommand command = new CreateBeneficiaryCommand(
                "id-3", " ", "Jane", "123456789012345678901234", PersonType.PHYSICAL);

        assertThrows(IllegalArgumentException.class, () -> BeneficiaryAggregate.handle(command, appender));
        verifyNoInteractions(appender);
    }
}
