
package com.documind.documind.controller;

import java.io.IOException;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.documind.documind.entity.Document;
import com.documind.documind.service.DocumentService;

@RestController
@RequestMapping("/api/documents")
@CrossOrigin(origins = "http://localhost:5173")
public class DocumentController {

    private final DocumentService documentService;

    public DocumentController(DocumentService documentService) {
        this.documentService = documentService;
    }





    @PostMapping("/upload")
    public ResponseEntity<?> uploadDocument(
            @RequestParam("file") MultipartFile file) {

        try {
            Document document =
                    documentService.uploadDocument(file);

            return ResponseEntity.ok(Map.of(
                    "message", "PDF uploaded successfully",
                    "id", document.getId(),
                    "fileName", document.getFileName()
            ));

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(
                    Map.of("error", e.getMessage()));

        } catch (IOException e) {
            return ResponseEntity.internalServerError().body(
                    Map.of("error", "Unable to process PDF"));
        }
    }

    @GetMapping
public ResponseEntity<?> getAllDocuments() {

    return ResponseEntity.ok(
        documentService.getAllDocuments()
    );
}
}
