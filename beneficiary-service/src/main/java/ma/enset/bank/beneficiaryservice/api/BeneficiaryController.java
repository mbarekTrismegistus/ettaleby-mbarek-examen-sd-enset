package ma.enset.bank.beneficiaryservice.api;

import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import jakarta.validation.Valid;
import ma.enset.bank.beneficiaryservice.domain.CreateBeneficiaryCommand;
import ma.enset.bank.beneficiaryservice.query.BeneficiaryRepository;
import ma.enset.bank.beneficiaryservice.query.BeneficiaryView;
import org.axonframework.messaging.commandhandling.gateway.CommandGateway;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/beneficiaries")
public class BeneficiaryController {
    private final CommandGateway commandGateway;
    private final BeneficiaryRepository repository;

    public BeneficiaryController(CommandGateway commandGateway, BeneficiaryRepository repository) {
        this.commandGateway = commandGateway;
        this.repository = repository;
    }

    @PostMapping
    @ApiResponses({
            @ApiResponse(responseCode = "202", description = "Beneficiary creation accepted"),
            @ApiResponse(responseCode = "400", description = "Invalid beneficiary data")
    })
    public ResponseEntity<Map<String, String>> create(@Valid @RequestBody NewBeneficiaryRequest request) {
        String id = UUID.randomUUID().toString();
        commandGateway.sendAndWait(new CreateBeneficiaryCommand(
                id, request.name(), request.firstName(), request.rib(), request.personType()));
        return ResponseEntity.accepted().body(Map.of("id", id));
    }

    @GetMapping
    public List<BeneficiaryView> list() {
        return repository.findAll();
    }

    @GetMapping("/{id}")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Beneficiary found"),
            @ApiResponse(responseCode = "404", description = "Beneficiary not found")
    })
    public ResponseEntity<BeneficiaryView> get(@PathVariable String id) {
        return repository.findById(id)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }
}
