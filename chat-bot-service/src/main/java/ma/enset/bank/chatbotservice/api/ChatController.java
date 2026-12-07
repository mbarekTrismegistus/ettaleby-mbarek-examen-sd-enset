package ma.enset.bank.chatbotservice.api;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import jakarta.validation.Valid;
import ma.enset.bank.chatbotservice.service.ChatService;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/chat")
public class ChatController {
    private final ChatService service;

    public ChatController(ChatService service) {
        this.service = service;
    }

    @PostMapping
    @Operation(summary = "Ask a question about beneficiaries or transfers")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Answer generated"),
            @ApiResponse(responseCode = "400", description = "Message is empty"),
            @ApiResponse(responseCode = "502", description = "AI provider request failed"),
            @ApiResponse(responseCode = "503", description = "AI provider credentials are invalid")
    })
    public ChatResponse ask(@Valid @RequestBody ChatRequest request) {
        return new ChatResponse(service.ask(request.message()));
    }
}
