package ma.enset.bank.transferservice.query;

import ma.enset.bank.transferservice.domain.TransferCreatedEvent;
import ma.enset.bank.transferservice.domain.TransferStatus;
import ma.enset.bank.transferservice.domain.TransferStatusChangedEvent;
import ma.enset.bank.transferservice.domain.TransferType;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.context.annotation.Import;

import java.math.BigDecimal;
import java.time.Instant;

import static org.junit.jupiter.api.Assertions.assertEquals;

@DataJpaTest
@Import(TransferProjection.class)
class TransferProjectionJpaTest {
    @Autowired
    private TransferProjection projection;

    @Autowired
    private TransferRepository repository;

    @Test
    void creationAndStatusEventsUpdateReadModel() {
        projection.on(new TransferCreatedEvent(
                "transfer-1", "beneficiary-1", "123456789012345678901234",
                new BigDecimal("250.00"), "Rent", Instant.parse("2026-01-01T00:00:00Z"),
                TransferType.NORMAL, TransferStatus.PENDING));

        TransferView created = repository.findById("transfer-1").orElseThrow();
        assertEquals("beneficiary-1", created.getBeneficiaryId());
        assertEquals(new BigDecimal("250.00"), created.getAmount());
        assertEquals(TransferStatus.PENDING, created.getStatus());

        projection.on(new TransferStatusChangedEvent("transfer-1", TransferStatus.EXECUTED));

        TransferView updated = repository.findById("transfer-1").orElseThrow();
        assertEquals(TransferStatus.EXECUTED, updated.getStatus());
    }
}
