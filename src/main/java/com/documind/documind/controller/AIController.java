package com.documind.documind.controller;

import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.documind.documind.dto.QuestionRequest;
import com.documind.documind.entity.Document;
import com.documind.documind.repository.DocumentRepository;
import com.documind.documind.service.AIService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/ai")
@CrossOrigin(origins = "http://localhost:5173")
public class AIController {

    private final AIService aiService;
    private final DocumentRepository documentRepository;

    public AIController(AIService aiService,
                        DocumentRepository documentRepository) {
        this.aiService = aiService;
        this.documentRepository = documentRepository;
    }


@PostMapping("/summary/{id}")
public ResponseEntity<?> summarizeDocument(@PathVariable Long id) {

    Document document = documentRepository.findById(id).orElse(null);

    if (document == null) {
        return ResponseEntity.notFound().build();
    }

    String summary = aiService.summarizeDocument(
        document.getExtractedText()
    );

    return ResponseEntity.ok(Map.of(
        "documentId", id,
        "fileName", document.getFileName(),
        "summary", summary
    ));
}

    @GetMapping("/test")
public String test() {
    return "AI Controller is working!";
}
    @PostMapping("/ask/{id}")
    public ResponseEntity<?> askQuestion(
            @PathVariable Long id,
            @Valid @RequestBody QuestionRequest request) {

        Document document = documentRepository.findById(id)
                .orElse(null);

        if (document == null) {
            return ResponseEntity.notFound().build();
        }

        String answer = aiService.askQuestion(
                document.getExtractedText(),
                request.getQuestion()
        );

        return ResponseEntity.ok(Map.of(
                "documentId", id,
                "question", request.getQuestion(),
                "answer", answer
        ));
    }
}