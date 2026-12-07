package ma.enset.bank.transferservice.domain;

import org.axonframework.eventsourcing.configuration.EventSourcedEntityModule;
import org.axonframework.eventsourcing.configuration.EventSourcingConfigurer;
import org.axonframework.test.fixture.AxonTestFixture;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;

import java.math.BigDecimal;
import java.time.Instant;

class TransferAggregateTest {
    private static final Instant DATE = Instant.parse("2026-01-01T00:00:00Z");

    private AxonTestFixture fixture;

    @BeforeEach
    void setUp() {
        EventSourcingConfigurer configurer = EventSourcingConfigurer.create()
                .registerEntity(EventSourcedEntityModule.autodetected(String.class, TransferAggregate.class));
        fixture = AxonTestFixture.with(configurer);
    }

    @AfterEach
    void tearDown() {
        fixture.stop();
    }

    @Test
    void createsPendingTransfer() {
        fixture.given().noPriorActivity()
                .when().command(create("100.01"))
                .then().success().events(created("100.01"));
    }

    @Test
    void acceptsAmountEqualToBalance() {
        fixture.given().noPriorActivity()
                .when().command(create("10000"))
                .then().success().events(created("10000"));
    }

    @Test
    void rejectsAmountAtThreshold() {
        fixture.given().noPriorActivity()
                .when().command(create("100"))
                .then().exception(IllegalArgumentException.class).noEvents();
    }

    @Test
    void rejectsInsufficientBalance() {
        fixture.given().noPriorActivity()
                .when().command(create("10000.01"))
                .then().exception(IllegalArgumentException.class).noEvents();
    }

    @ParameterizedTest
    @EnumSource(value = TransferStatus.class, names = {"EXECUTED", "REJECTED", "CANCELED"})
    void acceptsTransitionsFromPending(TransferStatus target) {
        fixture.given().event(created("250"))
                .when().command(new ChangeTransferStatusCommand("transfer-1", target))
                .then().success().events(new TransferStatusChangedEvent("transfer-1", target));
    }

    @Test
    void rejectsTransitionBackToPending() {
        fixture.given().event(created("250"))
                .when().command(new ChangeTransferStatusCommand("transfer-1", TransferStatus.PENDING))
                .then().exception(IllegalArgumentException.class).noEvents();
    }

    @Test
    void rejectsTransitionFromFinalState() {
        fixture.given().events(created("250"),
                        new TransferStatusChangedEvent("transfer-1", TransferStatus.EXECUTED))
                .when().command(new ChangeTransferStatusCommand("transfer-1", TransferStatus.CANCELED))
                .then().exception(IllegalStateException.class).noEvents();
    }

    private CreateTransferCommand create(String amount) {
        return new CreateTransferCommand("transfer-1", "beneficiary-1", "123456789012345678901234",
                new BigDecimal(amount), "Test transfer", DATE, TransferType.NORMAL);
    }

    private TransferCreatedEvent created(String amount) {
        return new TransferCreatedEvent("transfer-1", "beneficiary-1", "123456789012345678901234",
                new BigDecimal(amount), "Test transfer", DATE, TransferType.NORMAL, TransferStatus.PENDING);
    }
}
