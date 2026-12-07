package ma.enset.bank.beneficiaryservice.query;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import ma.enset.bank.beneficiaryservice.domain.PersonType;

@Entity
@Table(name = "beneficiaries")
public class BeneficiaryView {
    @Id
    private String id;

    @Column(nullable = false)
    private String name;

    @Column(name = "first_name", nullable = false)
    private String firstName;

    @Column(nullable = false, length = 24)
    private String rib;

    @Enumerated(EnumType.STRING)
    @Column(name = "person_type", nullable = false)
    private PersonType personType;

    protected BeneficiaryView() {
    }

    public BeneficiaryView(String id, String name, String firstName, String rib, PersonType personType) {
        this.id = id;
        this.name = name;
        this.firstName = firstName;
        this.rib = rib;
        this.personType = personType;
    }

    public String getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getFirstName() {
        return firstName;
    }

    public String getRib() {
        return rib;
    }

    public PersonType getPersonType() {
        return personType;
    }
}
