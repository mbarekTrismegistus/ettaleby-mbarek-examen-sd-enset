package ma.enset.bank.transferservice.query;

import ma.enset.bank.transferservice.domain.TransferStatus;
import ma.enset.bank.transferservice.domain.TransferType;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.context.annotation.Import;

import java.math.BigDecimal;
import java.time.Instant;

import static org.junit.jupiter.api.Assertions.assertEquals;

@DataJpaTest
@Import(TransferReadTools.class)
class TransferReadToolsJpaTest {
    @Autowired
    private TransferReadTools tools;

    @Autowired
    private TransferRepository repository;

    @Test
    void readsSavedTransfer() {
        repository.save(new TransferView(
                "t-1", "b-1", "123456789012345678901234", new BigDecimal("250"),
                "Rent", Instant.parse("2026-01-01T00:00:00Z"), TransferType.NORMAL, TransferStatus.PENDING));

        assertEquals(1, tools.listTransfers().size());
        assertEquals(TransferStatus.PENDING, tools.getTransfer("t-1").getStatus());
    }
}
