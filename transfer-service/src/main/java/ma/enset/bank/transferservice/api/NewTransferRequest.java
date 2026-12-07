package ma.enset.bank.transferservice.api;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import ma.enset.bank.transferservice.domain.TransferType;

import java.math.BigDecimal;

public record NewTransferRequest(
        @NotBlank String beneficiaryId,
        @NotBlank String sourceRib,
        @NotNull @DecimalMin(value = "100", inclusive = false) BigDecimal amount,
        @NotBlank String description,
        @NotNull TransferType type
) {
}
