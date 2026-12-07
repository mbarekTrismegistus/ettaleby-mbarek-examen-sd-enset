package ma.enset.bank.transferservice.query;

import org.springframework.ai.mcp.annotation.McpTool;
import org.springframework.ai.mcp.annotation.McpToolParam;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class TransferReadTools {
    private final TransferRepository repository;

    public TransferReadTools(TransferRepository repository) {
        this.repository = repository;
    }

    @McpTool(name = "list_transfers", description = "List registered transfers",
            annotations = @McpTool.McpAnnotations(readOnlyHint = true, destructiveHint = false, openWorldHint = false))
    public List<TransferView> listTransfers() {
        return repository.findAll();
    }

    @McpTool(name = "get_transfer", description = "Find a transfer by ID",
            annotations = @McpTool.McpAnnotations(readOnlyHint = true, destructiveHint = false, openWorldHint = false))
    public TransferView getTransfer(@McpToolParam(description = "Transfer ID", required = true) String id) {
        return repository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Transfer not found: " + id));
    }
}
