package ma.enset.bank.transferservice.api;

import ma.enset.bank.transferservice.domain.CreateTransferCommand;
import ma.enset.bank.transferservice.domain.ChangeTransferStatusCommand;
import ma.enset.bank.transferservice.domain.TransferStatus;
import ma.enset.bank.transferservice.domain.TransferType;
import ma.enset.bank.transferservice.query.TransferRepository;
import ma.enset.bank.transferservice.query.TransferView;
import org.axonframework.messaging.commandhandling.gateway.CommandGateway;
import org.axonframework.modelling.repository.EntityNotFoundException;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.Optional;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(TransferController.class)
class TransferControllerTest {
    @Autowired
    private MockMvc mvc;

    @MockitoBean
    private CommandGateway commandGateway;

    @MockitoBean
    private TransferRepository repository;

    @Test
    void rejectsAmountOfOneHundredBeforeSendingCommand() throws Exception {
        mvc.perform(post("/api/transfers")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"beneficiaryId":"b-1","sourceRib":"123456789012345678901234","amount":100,"description":"Rent","type":"NORMAL"}
                                """))
                .andExpect(status().isBadRequest());

        verifyNoInteractions(commandGateway);
    }

    @Test
    void acceptsTransferCreation() throws Exception {
        mvc.perform(post("/api/transfers")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"beneficiaryId":"b-1","sourceRib":"123456789012345678901234","amount":250,"description":"Rent","type":"NORMAL"}
                                """))
                .andExpect(status().isAccepted())
                .andExpect(jsonPath("$.id").isNotEmpty());

        verify(commandGateway).sendAndWait(any(CreateTransferCommand.class));
    }

    @Test
    void readsProjectedTransfer() throws Exception {
        when(repository.findById("t-1")).thenReturn(Optional.of(new TransferView(
                "t-1", "b-1", "123456789012345678901234", new BigDecimal("250"),
                "Rent", Instant.parse("2026-01-01T00:00:00Z"), TransferType.NORMAL, TransferStatus.PENDING)));

        mvc.perform(get("/api/transfers/t-1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.beneficiaryId").value("b-1"))
                .andExpect(jsonPath("$.status").value("PENDING"));
    }

    @Test
    void acceptsStatusChange() throws Exception {
        mvc.perform(patch("/api/transfers/t-1/status")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"status":"EXECUTED"}
                                """))
                .andExpect(status().isAccepted());

        verify(commandGateway).sendAndWait(new ChangeTransferStatusCommand("t-1", TransferStatus.EXECUTED));
    }

    @Test
    void rejectsMissingStatus() throws Exception {
        mvc.perform(patch("/api/transfers/t-1/status")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isBadRequest());

        verifyNoInteractions(commandGateway);
    }

    @Test
    void reportsConflictForFinalState() throws Exception {
        when(commandGateway.sendAndWait(any(ChangeTransferStatusCommand.class)))
                .thenThrow(new IllegalStateException("Only pending transfers can change status"));

        mvc.perform(patch("/api/transfers/t-1/status")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"status":"EXECUTED"}
                                """))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.error").value("Only pending transfers can change status"));
    }

    @Test
    void reportsMissingTransfer() throws Exception {
        when(commandGateway.sendAndWait(any(ChangeTransferStatusCommand.class)))
                .thenThrow(new EntityNotFoundException("missing"));

        mvc.perform(patch("/api/transfers/missing/status")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"status":"EXECUTED"}
                                """))
                .andExpect(status().isNotFound());
    }
}
