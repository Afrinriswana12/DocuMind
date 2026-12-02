
package com.documind.documind.service;

import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

@Service
public class AIService {

    private final RestClient restClient;
    private final String model;

    public AIService(
            @Value("${groq.api.url}") String apiUrl,
            @Value("${groq.api.key}") String apiKey,
            @Value("${groq.api.model}") String model) {

        this.restClient = RestClient.builder()
                .baseUrl(apiUrl)
                .defaultHeader("Authorization", "Bearer " + apiKey)
                .defaultHeader("Content-Type", "application/json")
                .build();

        this.model = model;
    }

    public String askQuestion(String documentText, String question) {

        Map<String, Object> systemMessage = Map.of(
                "role", "system",
                "content", """
                        You are DocuMind, an AI document assistant.
                        Answer questions using only the supplied document.
                        If the answer is not available in the document,
                        clearly say that the information is not present.
                        """
        );

        Map<String, Object> userMessage = Map.of(
                "role", "user",
                "content", "Document:\n" + documentText
                        + "\n\nQuestion: " + question
        );

        Map<String, Object> requestBody = Map.of(
                "model", model,
                "messages", List.of(systemMessage, userMessage),
                "max_completion_tokens", 1000
        );

        Map<?, ?> response = restClient.post()
                .body(requestBody)
                .retrieve()
                .body(Map.class);

        if (response == null) {
            throw new IllegalStateException(
                    "No response received from Groq API"
            );
        }

        List<?> choices = (List<?>) response.get("choices");

        if (choices == null || choices.isEmpty()) {
            throw new IllegalStateException(
                    "Groq returned no answer"
            );
        }

        Map<?, ?> firstChoice = (Map<?, ?>) choices.get(0);
        Map<?, ?> message = (Map<?, ?>) firstChoice.get("message");

        if (message == null || message.get("content") == null) {
            throw new IllegalStateException(
                    "AI response content is empty"
            );
        }

        return message.get("content").toString();
    }

public String summarizeDocument(String documentText) {

    Map<String, Object> systemMessage = Map.of(
        "role", "system",
        "content", """
            You are DocuMind, an AI document assistant.
            Summarize the given document in simple English.
            Include the main points and important information.
            Use clear headings and bullet points.
            Do not add information that is not in the document.
            """
    );

    Map<String, Object> userMessage = Map.of(
        "role", "user",
        "content", "Summarize this document:\n" + documentText
    );

    Map<String, Object> requestBody = Map.of(
        "model", model,
        "messages", List.of(systemMessage, userMessage),
        "max_completion_tokens", 1000
    );

    Map<?, ?> response = restClient.post()
        .body(requestBody)
        .retrieve()
        .body(Map.class);

    if (response == null) {
        throw new IllegalStateException("No response received from Groq API");
    }

    List<?> choices = (List<?>) response.get("choices");

    if (choices == null || choices.isEmpty()) {
        throw new IllegalStateException("Groq returned no summary");
    }

    Map<?, ?> firstChoice = (Map<?, ?>) choices.get(0);
    Map<?, ?> message = (Map<?, ?>) firstChoice.get("message");

    if (message == null || message.get("content") == null) {
        throw new IllegalStateException("Summary content is empty");
    }

    return message.get("content").toString();
}

}
