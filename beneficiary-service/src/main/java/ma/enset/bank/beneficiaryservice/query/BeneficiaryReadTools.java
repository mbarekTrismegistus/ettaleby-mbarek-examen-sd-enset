package ma.enset.bank.beneficiaryservice.query;

import org.springframework.ai.mcp.annotation.McpTool;
import org.springframework.ai.mcp.annotation.McpToolParam;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class BeneficiaryReadTools {
    private final BeneficiaryRepository repository;

    public BeneficiaryReadTools(BeneficiaryRepository repository) {
        this.repository = repository;
    }

    @McpTool(name = "list_beneficiaries", description = "List registered beneficiaries")
    public List<BeneficiaryView> listBeneficiaries() {
        return repository.findAll();
    }

    @McpTool(name = "get_beneficiary", description = "Find a beneficiary by ID")
    public BeneficiaryView getBeneficiary(
            @McpToolParam(description = "Beneficiary ID", required = true) String id) {
        return repository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Beneficiary not found: " + id));
    }
}
