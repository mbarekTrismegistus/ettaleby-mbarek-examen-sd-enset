package ma.enset.bank.chatbotservice.api;

import com.openai.errors.UnauthorizedException;
import ma.enset.bank.chatbotservice.service.ChatService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.mockito.Mockito.mock;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(ChatController.class)
class ChatControllerTest {
    @Autowired
    private MockMvc mvc;

    @MockitoBean
    private ChatService service;

    @Test
    void answersQuestion() throws Exception {
        when(service.ask("Quels sont mes bénéficiaires ?")).thenReturn("Vous avez un bénéficiaire.");

        mvc.perform(post("/api/chat")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"message":"Quels sont mes bénéficiaires ?"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.answer").value("Vous avez un bénéficiaire."));

        verify(service).ask("Quels sont mes bénéficiaires ?");
    }

    @Test
    void rejectsEmptyQuestion() throws Exception {
        mvc.perform(post("/api/chat")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"message":" "}
                                """))
                .andExpect(status().isBadRequest());

        verifyNoInteractions(service);
    }

    @Test
    void reportsInvalidProviderKey() throws Exception {
        when(service.ask("Quels sont mes bénéficiaires ?"))
                .thenThrow(mock(UnauthorizedException.class));

        mvc.perform(post("/api/chat")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"message":"Quels sont mes bénéficiaires ?"}
                                """))
                .andExpect(status().isServiceUnavailable())
                .andExpect(jsonPath("$.error").value("AI provider rejected the configured API key"));
    }
}
