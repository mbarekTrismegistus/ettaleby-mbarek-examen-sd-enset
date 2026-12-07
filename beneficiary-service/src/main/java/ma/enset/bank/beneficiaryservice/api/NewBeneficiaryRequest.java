package ma.enset.bank.beneficiaryservice.api;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import ma.enset.bank.beneficiaryservice.domain.PersonType;

public record NewBeneficiaryRequest(
        @NotBlank String name,
        @NotBlank String firstName,
        @NotBlank @Pattern(regexp = "[0-9]{24}") String rib,
        @NotNull PersonType personType
) {
}
