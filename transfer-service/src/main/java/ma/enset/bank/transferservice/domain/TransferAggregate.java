package ma.enset.bank.transferservice.domain;

import org.axonframework.eventsourcing.annotation.EventSourcingHandler;
import org.axonframework.eventsourcing.annotation.reflection.EntityCreator;
import org.axonframework.extension.spring.stereotype.EventSourced;
import org.axonframework.messaging.commandhandling.annotation.CommandHandler;
import org.axonframework.messaging.eventhandling.gateway.EventAppender;

import java.math.BigDecimal;

@EventSourced(tagKey = "id")
public class TransferAggregate {
    private static final BigDecimal MINIMUM_AMOUNT = new BigDecimal("100");
    private static final BigDecimal SIMULATED_BALANCE = new BigDecimal("10000");

    private String id;
    private TransferStatus status;

    @EntityCreator
    protected TransferAggregate() {
    }

    @CommandHandler
    public static TransferAggregate handle(CreateTransferCommand command, EventAppender appender) {
        if (command.id() == null || command.id().isBlank()
                || command.beneficiaryId() == null || command.beneficiaryId().isBlank()
                || command.sourceRib() == null || command.sourceRib().isBlank()
                || command.amount() == null || command.description() == null
                || command.date() == null || command.type() == null) {
            throw new IllegalArgumentException("Transfer fields are required");
        }
        if (command.amount().compareTo(MINIMUM_AMOUNT) <= 0) {
            throw new IllegalArgumentException("Amount must be greater than 100 DH");
        }
        if (!simulateBalanceCheck(command.sourceRib(), command.amount())) {
            throw new IllegalArgumentException("Insufficient source account balance");
        }

        appender.append(new TransferCreatedEvent(
                command.id(), command.beneficiaryId(), command.sourceRib(), command.amount(),
                command.description(), command.date(), command.type(), TransferStatus.PENDING));
        return new TransferAggregate();
    }

    @CommandHandler
    public void handle(ChangeTransferStatusCommand command, EventAppender appender) {
        if (status != TransferStatus.PENDING) {
            throw new IllegalStateException("Only pending transfers can change status");
        }
        if (command.status() != TransferStatus.EXECUTED
                && command.status() != TransferStatus.REJECTED
                && command.status() != TransferStatus.CANCELED) {
            throw new IllegalArgumentException("Invalid target status");
        }

        appender.append(new TransferStatusChangedEvent(id, command.status()));
    }

    @EventSourcingHandler
    private void on(TransferCreatedEvent event) {
        id = event.id();
        status = event.status();
    }

    @EventSourcingHandler
    private void on(TransferStatusChangedEvent event) {
        status = event.status();
    }

    private static boolean simulateBalanceCheck(String sourceRib, BigDecimal amount) {
        return sourceRib != null && !sourceRib.isBlank()
                && SIMULATED_BALANCE.compareTo(amount) >= 0;
    }
}
