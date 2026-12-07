package ma.enset.bank.chatbotservice.service;

import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.mcp.SyncMcpToolCallbackProvider;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class ChatConfiguration {
    @Bean
    ChatClient chatClient(ChatClient.Builder builder, SyncMcpToolCallbackProvider tools) {
        return builder
                .defaultSystem("Tu aides les clients de la banque en français. "
                        + "Pour les questions sur les bénéficiaires et les virements, utilise les outils MCP. "
                        + "Tu peux seulement consulter les données, pas créer ni modifier d'opérations.")
                .defaultTools(tools)
                .build();
    }
}
