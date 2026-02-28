package com.example.resume_screener.service;

import com.example.resume_screener.dto.CandidateScoreDto;
import com.example.resume_screener.dto.InterviewQuestionDto;
import com.example.resume_screener.dto.ResumeImprovementDto;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class AiScoringService {

    @Value("${gemini.api.key}")
    private String geminiApiKey;

    // Use a widely accessible model
    private static final String GEMINI_API_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=";

    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper = new ObjectMapper();

    public CandidateScoreDto scoreResume(String jobDescription, String resumeText) {
        try {
            // Apply 4 second delay to respect Gemini's 15 req/min free tier limit
            Thread.sleep(4000);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }

        String prompt = buildPrompt(jobDescription, resumeText);
        String url = GEMINI_API_URL + geminiApiKey;

        Map<String, Object> requestBody = new HashMap<>();
        requestBody.put("contents", List.of(
                Map.of("parts", List.of(
                        Map.of("text", prompt)))));

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);

        try {
            ResponseEntity<String> response = restTemplate.postForEntity(url, entity, String.class);
            String responseBody = response.getBody();
            // Parse Gemini response
            String textResponse = extractTextFromGeminiResponse(responseBody);
            return objectMapper.readValue(textResponse, CandidateScoreDto.class);
        } catch (Exception e) {
            e.printStackTrace();
            CandidateScoreDto fallback = new CandidateScoreDto();
            fallback.setScore(0.0);
            fallback.setGaps("Error calling AI service: " + e.getMessage());
            return fallback;
        }
    }

    public ResumeImprovementDto generateImprovements(String jobDescription, String resumeText) {
        String prompt = "You are an expert resume writer and technical recruiter. Review the following resume against the job description.\n"
                +
                "Job Description:\n" + jobDescription + "\n\n" +
                "Resume:\n" + resumeText + "\n\n" +
                "Provide actionable improvements strictly as a raw JSON object with exactly the following structure (no markdown tags, just the raw JSON object):\n"
                +
                "{\n" +
                "  \"atsScore\": 85.5,\n" +
                "  \"generalFlaws\": [ \"Formatting is inconsistent\", \"Too many generic buzzwords\" ],\n" +
                "  \"lineFixes\": [ { \"original\": \"old bullet\", \"suggested\": \"stronger rewritten bullet\" } ],\n"
                +
                "  \"missingSkills\": [ { \"skill\": \"Skill Name\", \"suggestion\": \"How to incorporate this naturally\" } ],\n"
                +
                "  \"summaryRewrite\": \"A completely rewritten highly impactful professional summary\"\n" +
                "}";

        String url = GEMINI_API_URL + geminiApiKey;
        Map<String, Object> requestBody = new HashMap<>();
        requestBody.put("contents", List.of(Map.of("parts", List.of(Map.of("text", prompt)))));

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);

        try {
            ResponseEntity<String> response = restTemplate.postForEntity(url, entity, String.class);
            String textResponse = extractTextFromGeminiResponse(response.getBody());
            return objectMapper.readValue(textResponse, ResumeImprovementDto.class);
        } catch (Exception e) {
            e.printStackTrace();
            return new ResumeImprovementDto(); // Return empty object on error
        }
    }

    public List<InterviewQuestionDto> generateInterviewQuestions(String jobDescription, String resumeText) {
        String prompt = "You are an expert technical interviewer preparing to interview a candidate.\n" +
                "Job Description:\n" + jobDescription + "\n\n" +
                "Resume:\n" + resumeText + "\n\n" +
                "Generate exactly 10 interview questions tailored to this candidate and job. Categorize them into 3 types: 'Technical', 'Behavioral', and 'Gap Probing'.\n"
                +
                "Respond strictly in the following JSON format without any markdown blocks or extra text:\n" +
                "{\n" +
                "  \"questions\": [\n" +
                "    {\n" +
                "      \"question\": \"How did you implement X?\",\n" +
                "      \"category\": \"Technical\",\n" +
                "      \"rationale\": \"Candidate claims experience with X, need to verify depth of knowledge.\"\n" +
                "    }\n" +
                "  ]\n" +
                "}";

        String url = GEMINI_API_URL + geminiApiKey;
        Map<String, Object> requestBody = new HashMap<>();
        requestBody.put("contents", List.of(Map.of("parts", List.of(Map.of("text", prompt)))));

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);

        try {
            ResponseEntity<String> response = restTemplate.postForEntity(url, entity, String.class);
            String textResponse = extractTextFromGeminiResponse(response.getBody());
            InterviewQuestionDto.QuestionList result = objectMapper.readValue(textResponse,
                    InterviewQuestionDto.QuestionList.class);
            return result.getQuestions();
        } catch (Exception e) {
            e.printStackTrace();
            return List.of(); // Return empty list on error
        }
    }

    private String buildPrompt(String jd, String resume) {
        return "You are an expert technical recruiter analyzing a resume against a job description.\n" +
                "Job Description:\n" + jd + "\n\n" +
                "Resume:\n" + resume + "\n\n" +
                "Analyze the resume and provide a match score out of 100 based on how well the candidate's skills and experience match the job description. "
                +
                "Also identify the top 3 key skill gaps.\n" +
                "Also extract the candidate's full name from the resume.\n" +
                "Respond strictly in the following JSON format without any markdown blocks or extra text:\n" +
                "{\n" +
                "  \"score\": 85.5,\n" +
                "  \"gaps\": \"Missing React experience, no AWS knowledge, light on testing\",\n" +
                "  \"name\": \"John Doe\"\n" +
                "}";
    }

    private String extractTextFromGeminiResponse(String json) {
        try {
            com.fasterxml.jackson.databind.JsonNode root = objectMapper.readTree(json);
            String text = root.path("candidates").get(0).path("content").path("parts").get(0).path("text").asText();
            // remove markdown formatting if Gemini includes it
            if (text.startsWith("```json")) {
                text = text.substring(7);
                if (text.endsWith("```")) {
                    text = text.substring(0, text.length() - 3);
                }
            } else if (text.startsWith("```")) {
                text = text.substring(3);
                if (text.endsWith("```")) {
                    text = text.substring(0, text.length() - 3);
                }
            }
            return text.trim();
        } catch (Exception e) {
            System.err.println("Failed to parse Gemini response: " + json);
            return "{\"score\": 0.0, \"gaps\": \"Failed to parse response\"}";
        }
    }
}
