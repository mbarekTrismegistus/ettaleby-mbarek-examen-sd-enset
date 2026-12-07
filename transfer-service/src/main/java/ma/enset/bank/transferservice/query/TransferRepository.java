package ma.enset.bank.transferservice.query;

import org.springframework.data.jpa.repository.JpaRepository;

public interface TransferRepository extends JpaRepository<TransferView, String> {
}
