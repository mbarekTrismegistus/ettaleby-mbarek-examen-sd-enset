package ma.enset.bank.beneficiaryservice.query;

import ma.enset.bank.beneficiaryservice.domain.PersonType;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.context.annotation.Import;

import static org.junit.jupiter.api.Assertions.assertEquals;

@DataJpaTest
@Import(BeneficiaryReadTools.class)
class BeneficiaryReadToolsJpaTest {
    @Autowired
    private BeneficiaryReadTools tools;

    @Autowired
    private BeneficiaryRepository repository;

    @Test
    void readsSavedBeneficiary() {
        repository.save(new BeneficiaryView(
                "b-1", "Doe", "Jane", "123456789012345678901234", PersonType.PHYSICAL));

        assertEquals(1, tools.listBeneficiaries().size());
        assertEquals("Doe", tools.getBeneficiary("b-1").getName());
    }
}
