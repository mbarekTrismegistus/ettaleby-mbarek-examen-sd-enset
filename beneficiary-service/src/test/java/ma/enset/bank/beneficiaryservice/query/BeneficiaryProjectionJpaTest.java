package ma.enset.bank.beneficiaryservice.query;

import ma.enset.bank.beneficiaryservice.domain.BeneficiaryCreatedEvent;
import ma.enset.bank.beneficiaryservice.domain.PersonType;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.context.annotation.Import;

import static org.junit.jupiter.api.Assertions.assertEquals;

@DataJpaTest
@Import(BeneficiaryProjection.class)
class BeneficiaryProjectionJpaTest {
    @Autowired
    private BeneficiaryProjection projection;

    @Autowired
    private BeneficiaryRepository repository;

    @Test
    void createdEventIsAvailableInReadModel() {
        projection.on(new BeneficiaryCreatedEvent(
                "id-1", "Doe", "Jane", "123456789012345678901234", PersonType.PHYSICAL));

        BeneficiaryView view = repository.findById("id-1").orElseThrow();
        assertEquals("Doe", view.getName());
        assertEquals("Jane", view.getFirstName());
        assertEquals("123456789012345678901234", view.getRib());
        assertEquals(PersonType.PHYSICAL, view.getPersonType());
    }
}
