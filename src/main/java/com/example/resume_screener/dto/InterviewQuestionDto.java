package com.example.resume_screener.dto;

import java.util.List;

public class InterviewQuestionDto {
    private String question;
    private String category;
    private String rationale;

    public InterviewQuestionDto() {
    }

    public String getQuestion() {
        return question;
    }

    public void setQuestion(String question) {
        this.question = question;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public String getRationale() {
        return rationale;
    }

    public void setRationale(String rationale) {
        this.rationale = rationale;
    }

    public static class QuestionList {
        private List<InterviewQuestionDto> questions;

        public QuestionList() {
        }

        public List<InterviewQuestionDto> getQuestions() {
            return questions;
        }

        public void setQuestions(List<InterviewQuestionDto> questions) {
            this.questions = questions;
        }
    }
}
