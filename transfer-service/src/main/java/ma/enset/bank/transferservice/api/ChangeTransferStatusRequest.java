package ma.enset.bank.transferservice.api;

import jakarta.validation.constraints.NotNull;
import ma.enset.bank.transferservice.domain.TransferStatus;

public record ChangeTransferStatusRequest(@NotNull TransferStatus status) {
}
