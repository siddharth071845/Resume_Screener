package com.example.resume_screener.controller;

import com.example.resume_screener.model.Candidate;
import com.example.resume_screener.dto.InterviewQuestionDto;
import com.example.resume_screener.dto.JobProgressDto;
import com.example.resume_screener.model.JobDescription;
import com.example.resume_screener.service.ResumeScreenerService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*") // For local frontend development
public class ScreenerController {

    private final ResumeScreenerService resumeScreenerService;

    public ScreenerController(ResumeScreenerService resumeScreenerService) {
        this.resumeScreenerService = resumeScreenerService;
    }

    @PostMapping("/jobs")
    public ResponseEntity<JobDescription> createJob(@RequestParam("title") String title,
            @RequestParam("descriptionText") String descriptionText) {
        return ResponseEntity.ok(resumeScreenerService.saveJobDescription(title, descriptionText));
    }

    @GetMapping("/jobs")
    public ResponseEntity<List<JobDescription>> getJobs() {
        return ResponseEntity.ok(resumeScreenerService.getAllJobs());
    }

    @PostMapping("/jobs/{jobId}/resumes")
    public ResponseEntity<Map<String, String>> processResumes(@PathVariable Long jobId,
            @RequestParam("resumes") List<MultipartFile> resumeFiles) {

        List<ResumeScreenerService.FileData> fileDataList = resumeFiles.stream().map(file -> {
            try {
                return new ResumeScreenerService.FileData(file.getOriginalFilename(), file.getBytes());
            } catch (Exception e) {
                throw new RuntimeException("Error reading file", e);
            }
        }).toList();

        resumeScreenerService.processBulkResumesAsync(jobId, fileDataList);
        return ResponseEntity.ok(Map.of("message", "Processing started for " + resumeFiles.size() + " resumes"));
    }

    @GetMapping("/jobs/{jobId}/progress")
    public ResponseEntity<JobProgressDto> getJobProgress(@PathVariable Long jobId) {
        return ResponseEntity.ok(resumeScreenerService.getJobProgress(jobId));
    }

    @GetMapping("/jobs/{jobId}/candidates")
    public ResponseEntity<List<Candidate>> getRankedCandidates(@PathVariable Long jobId) {
        return ResponseEntity.ok(resumeScreenerService.getRankedCandidates(jobId));
    }

    @PostMapping("/candidates/{candidateId}/questions")
    public ResponseEntity<List<InterviewQuestionDto>> generateOrGetInterviewQuestions(@PathVariable Long candidateId) {
        return ResponseEntity.ok(resumeScreenerService.generateOrGetInterviewQuestions(candidateId));
    }
}
