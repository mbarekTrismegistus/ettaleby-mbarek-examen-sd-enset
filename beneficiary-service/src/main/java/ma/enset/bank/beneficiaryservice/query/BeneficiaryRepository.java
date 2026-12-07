package ma.enset.bank.beneficiaryservice.query;

import org.springframework.data.jpa.repository.JpaRepository;

public interface BeneficiaryRepository extends JpaRepository<BeneficiaryView, String> {
}
