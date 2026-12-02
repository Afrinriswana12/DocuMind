
package com.documind.documind.service;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.documind.documind.entity.Document;
import com.documind.documind.repository.DocumentRepository;

@Service
public class DocumentService {

    private final DocumentRepository documentRepository;
    private final PdfService pdfService;

    public DocumentService(DocumentRepository documentRepository,
                           PdfService pdfService) {
        this.documentRepository = documentRepository;
        this.pdfService = pdfService;
    }

    public Document uploadDocument(MultipartFile file)
            throws IOException {

        if (file.isEmpty()) {
            throw new IllegalArgumentException("Please upload a PDF file");
        }

        String fileName = file.getOriginalFilename();

        if (fileName == null ||
                !fileName.toLowerCase().endsWith(".pdf")) {
            throw new IllegalArgumentException("Only PDF files are allowed");
        }

        String extractedText = pdfService.extractText(file.getBytes());

        if (extractedText.isBlank()) {
            throw new IllegalArgumentException(
                    "No readable text found in this PDF");
        }

        Document document = new Document();

        document.setFileName(fileName);
        document.setExtractedText(extractedText);
        document.setUploadedAt(LocalDateTime.now());

        return documentRepository.save(document);
    }

    public List<Document> getAllDocuments() {
    return documentRepository.findAll();
}
}
