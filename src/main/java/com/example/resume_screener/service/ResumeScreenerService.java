package com.example.resume_screener.service;

import com.example.resume_screener.dto.CandidateScoreDto;
import com.example.resume_screener.model.Candidate;
import com.example.resume_screener.model.JobDescription;
import com.example.resume_screener.repository.CandidateRepository;
import com.example.resume_screener.repository.InterviewQuestionRepository;
import com.example.resume_screener.repository.JobDescriptionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Collectors;

import com.example.resume_screener.dto.InterviewQuestionDto;
import com.example.resume_screener.dto.JobProgressDto;
import com.example.resume_screener.model.CandidateStatus;
import com.example.resume_screener.model.InterviewQuestion;

@Service
public class ResumeScreenerService {

    private final JobDescriptionRepository jobDescriptionRepository;
    private final CandidateRepository candidateRepository;
    private final InterviewQuestionRepository interviewQuestionRepository;
    private final PdfParserService pdfParserService;
    private final AiScoringService aiScoringService;

    public record FileData(String filename, byte[] content) {
    }

    // Store progress per jobId
    private final Map<Long, JobProgressDto> jobProgressMap = new ConcurrentHashMap<>();

    public ResumeScreenerService(JobDescriptionRepository jobDescriptionRepository,
            CandidateRepository candidateRepository,
            InterviewQuestionRepository interviewQuestionRepository,
            PdfParserService pdfParserService,
            AiScoringService aiScoringService) {
        this.jobDescriptionRepository = jobDescriptionRepository;
        this.candidateRepository = candidateRepository;
        this.interviewQuestionRepository = interviewQuestionRepository;
        this.pdfParserService = pdfParserService;
        this.aiScoringService = aiScoringService;
    }

    @Transactional
    public JobDescription saveJobDescription(String title, String text) {
        JobDescription jd = new JobDescription();
        jd.setTitle(title);
        jd.setDescriptionText(text);
        return jobDescriptionRepository.save(jd);
    }

    @Transactional
    public Candidate processAndScoreResume(Long jobId, String name, String email, byte[] resumeBytes) {
        JobDescription jd = jobDescriptionRepository.findById(jobId)
                .orElseThrow(() -> new IllegalArgumentException("Invalid Job ID"));

        // Create candidate
        Candidate candidate = new Candidate();
        candidate.setName(name);
        candidate.setEmail(email);
        candidate.setJobDescription(jd);
        candidate.setStatus(CandidateStatus.PROCESSING);
        candidate = candidateRepository.save(candidate);

        try {
            String resumeText = pdfParserService.extractTextFromPdfBytes(resumeBytes);
            CandidateScoreDto scoreDto = aiScoringService.scoreResume(jd.getDescriptionText(), resumeText);

            if (scoreDto.getName() != null && !scoreDto.getName().trim().isEmpty()
                    && !scoreDto.getName().equalsIgnoreCase("Unknown")
                    && !scoreDto.getName().equalsIgnoreCase("null")) {
                candidate.setName(scoreDto.getName());
            }

            candidate.setResumeText(resumeText);
            candidate.setMatchScore(scoreDto.getScore());
            candidate.setKeySkillGaps(scoreDto.getGaps());
            candidate.setStatus(CandidateStatus.COMPLETED);
        } catch (Exception e) {
            e.printStackTrace();
            candidate.setStatus(CandidateStatus.FAILED);
        }

        return candidateRepository.save(candidate);
    }

    @Async
    public void processBulkResumesAsync(Long jobId, List<FileData> files) {
        JobProgressDto progress = new JobProgressDto(files.size(), 0, 0, "");
        jobProgressMap.put(jobId, progress);

        for (FileData file : files) {
            String filename = file.filename();
            if (filename == null)
                filename = "Unknown_Resume";

            progress.setProcessing(filename);

            String name = filename.replaceAll("(?i)\\.pdf$", "").replaceAll("[_\\-]", " ");
            String email = name.replaceAll("\\s+", ".").toLowerCase() + "@example.com";

            // Process same way as individual file but without transactional boundaries
            // spanning the loop
            processAndScoreResume(jobId, name, email, file.content());

            // Check status to update progress correctly
            // Note: Since processAndScoreResume is transactional, it commits per file.
            // Ideally we could check if it failed, but currently processAndScoreResume
            // catches and updates status.
            progress.setCompleted(progress.getCompleted() + 1);
        }

        progress.setProcessing(""); // indicate done
    }

    public JobProgressDto getJobProgress(Long jobId) {
        return jobProgressMap.getOrDefault(jobId, new JobProgressDto(0, 0, 0, ""));
    }

    public List<Candidate> getRankedCandidates(Long jobId) {
        return candidateRepository.findByJobDescriptionIdOrderByMatchScoreDesc(jobId);
    }

    @Transactional
    public List<InterviewQuestionDto> generateOrGetInterviewQuestions(Long candidateId) {
        Candidate candidate = candidateRepository.findById(candidateId)
                .orElseThrow(() -> new IllegalArgumentException("Candidate not found"));

        // Check if already generated
        List<InterviewQuestion> existingQuestions = interviewQuestionRepository.findByCandidateId(candidateId);
        if (!existingQuestions.isEmpty()) {
            return existingQuestions.stream().map(q -> {
                InterviewQuestionDto dto = new InterviewQuestionDto();
                dto.setQuestion(q.getQuestion());
                dto.setCategory(q.getCategory());
                dto.setRationale(q.getRationale());
                return dto;
            }).collect(Collectors.toList());
        }

        // Run Generation logic
        List<InterviewQuestionDto> generatedDets = aiScoringService.generateInterviewQuestions(
                candidate.getJobDescription().getDescriptionText(),
                candidate.getResumeText());

        // Process and save
        List<InterviewQuestion> toSave = generatedDets.stream().map(dto -> {
            InterviewQuestion q = new InterviewQuestion();
            q.setQuestion(dto.getQuestion());
            q.setCategory(dto.getCategory());
            q.setRationale(dto.getRationale());
            q.setCandidate(candidate);
            return q;
        }).collect(Collectors.toList());

        interviewQuestionRepository.saveAll(toSave);
        return generatedDets;
    }

    public List<JobDescription> getAllJobs() {
        return jobDescriptionRepository.findAll();
    }
}
