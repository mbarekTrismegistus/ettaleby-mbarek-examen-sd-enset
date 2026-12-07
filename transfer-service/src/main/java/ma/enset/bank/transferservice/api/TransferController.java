package ma.enset.bank.transferservice.api;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import jakarta.validation.Valid;
import ma.enset.bank.transferservice.domain.ChangeTransferStatusCommand;
import ma.enset.bank.transferservice.domain.CreateTransferCommand;
import ma.enset.bank.transferservice.query.TransferRepository;
import ma.enset.bank.transferservice.query.TransferView;
import org.axonframework.messaging.commandhandling.gateway.CommandGateway;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/transfers")
public class TransferController {
    private final CommandGateway commandGateway;
    private final TransferRepository repository;

    public TransferController(CommandGateway commandGateway, TransferRepository repository) {
        this.commandGateway = commandGateway;
        this.repository = repository;
    }

    @PostMapping
    @ApiResponses({
            @ApiResponse(responseCode = "202", description = "Transfer creation accepted"),
            @ApiResponse(responseCode = "400", description = "Invalid transfer data")
    })
    public ResponseEntity<Map<String, String>> create(@Valid @RequestBody NewTransferRequest request) {
        String id = UUID.randomUUID().toString();
        commandGateway.sendAndWait(new CreateTransferCommand(
                id, request.beneficiaryId(), request.sourceRib(), request.amount(),
                request.description(), Instant.now(), request.type()));
        return ResponseEntity.accepted().body(Map.of("id", id));
    }

    @GetMapping
    public List<TransferView> list() {
        return repository.findAll();
    }

    @GetMapping("/{id}")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Transfer found"),
            @ApiResponse(responseCode = "404", description = "Transfer not found")
    })
    public ResponseEntity<TransferView> get(@PathVariable String id) {
        return repository.findById(id)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PatchMapping("/{id}/status")
    @Operation(summary = "Change the status of a pending transfer")
    @ApiResponses({
            @ApiResponse(responseCode = "202", description = "Status change accepted"),
            @ApiResponse(responseCode = "400", description = "Invalid target status"),
            @ApiResponse(responseCode = "404", description = "Transfer not found"),
            @ApiResponse(responseCode = "409", description = "Transfer is no longer pending")
    })
    public ResponseEntity<Void> changeStatus(@PathVariable String id,
                                             @Valid @RequestBody ChangeTransferStatusRequest request) {
        commandGateway.sendAndWait(new ChangeTransferStatusCommand(id, request.status()));
        return ResponseEntity.accepted().build();
    }
}
