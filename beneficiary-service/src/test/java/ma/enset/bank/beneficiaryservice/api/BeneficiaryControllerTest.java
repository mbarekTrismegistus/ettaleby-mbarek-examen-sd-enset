package ma.enset.bank.beneficiaryservice.api;

import ma.enset.bank.beneficiaryservice.domain.CreateBeneficiaryCommand;
import ma.enset.bank.beneficiaryservice.domain.PersonType;
import ma.enset.bank.beneficiaryservice.query.BeneficiaryRepository;
import ma.enset.bank.beneficiaryservice.query.BeneficiaryView;
import org.axonframework.messaging.commandhandling.gateway.CommandGateway;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Optional;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(BeneficiaryController.class)
class BeneficiaryControllerTest {
    @Autowired
    private MockMvc mvc;

    @MockitoBean
    private CommandGateway commandGateway;

    @MockitoBean
    private BeneficiaryRepository repository;

    @Test
    void rejectsInvalidRibBeforeSendingCommand() throws Exception {
        mvc.perform(post("/api/beneficiaries")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"Doe","firstName":"Jane","rib":"bad","personType":"PHYSICAL"}
                                """))
                .andExpect(status().isBadRequest());

        verifyNoInteractions(commandGateway);
    }

    @Test
    void acceptsCreationCommand() throws Exception {
        mvc.perform(post("/api/beneficiaries")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"Doe","firstName":"Jane","rib":"123456789012345678901234","personType":"PHYSICAL"}
                                """))
                .andExpect(status().isAccepted())
                .andExpect(jsonPath("$.id").isNotEmpty());

        verify(commandGateway).sendAndWait(any(CreateBeneficiaryCommand.class));
    }

    @Test
    void readsProjectedBeneficiary() throws Exception {
        when(repository.findById("id-1")).thenReturn(Optional.of(new BeneficiaryView(
                "id-1", "Doe", "Jane", "123456789012345678901234", PersonType.PHYSICAL)));

        mvc.perform(get("/api/beneficiaries/id-1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Doe"))
                .andExpect(jsonPath("$.personType").value("PHYSICAL"));
    }
}
