package com.example.resume_screener.controller;

import com.example.resume_screener.dto.ResumeImprovementDto;
import com.example.resume_screener.service.AiScoringService;
import com.example.resume_screener.service.PdfParserService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*") // For local frontend development
public class CandidatePortalController {

    private final AiScoringService aiScoringService;
    private final PdfParserService pdfParserService;

    public CandidatePortalController(AiScoringService aiScoringService, PdfParserService pdfParserService) {
        this.aiScoringService = aiScoringService;
        this.pdfParserService = pdfParserService;
    }

    @PostMapping("/improve")
    public ResponseEntity<ResumeImprovementDto> getImprovements(
            @RequestParam("jobDescriptionText") String jobDescriptionText,
            @RequestParam("resume") MultipartFile resumeFile) {

        String resumeText = pdfParserService.extractTextFromPdf(resumeFile);
        ResumeImprovementDto improvementDto = aiScoringService.generateImprovements(jobDescriptionText, resumeText);

        return ResponseEntity.ok(improvementDto);
    }
}
