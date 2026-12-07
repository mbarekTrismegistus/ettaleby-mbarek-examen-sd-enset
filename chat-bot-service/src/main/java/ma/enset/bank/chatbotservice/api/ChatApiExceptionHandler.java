package ma.enset.bank.chatbotservice.api;

import com.openai.errors.OpenAIServiceException;
import com.openai.errors.UnauthorizedException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.Map;

@RestControllerAdvice(assignableTypes = ChatController.class)
public class ChatApiExceptionHandler {
    @ExceptionHandler(UnauthorizedException.class)
    public ResponseEntity<Map<String, String>> invalidProviderKey() {
        return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                .body(Map.of("error", "AI provider rejected the configured API key"));
    }

    @ExceptionHandler(OpenAIServiceException.class)
    public ResponseEntity<Map<String, String>> providerError() {
        return ResponseEntity.status(HttpStatus.BAD_GATEWAY)
                .body(Map.of("error", "AI provider request failed"));
    }
}
