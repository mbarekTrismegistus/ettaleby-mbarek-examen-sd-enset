package ma.enset.bank.transferservice.api;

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
    public ResponseEntity<TransferView> get(@PathVariable String id) {
        return repository.findById(id)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<Void> changeStatus(@PathVariable String id,
                                             @Valid @RequestBody ChangeTransferStatusRequest request) {
        commandGateway.sendAndWait(new ChangeTransferStatusCommand(id, request.status()));
        return ResponseEntity.accepted().build();
    }
}
