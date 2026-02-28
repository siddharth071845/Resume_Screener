package com.example.resume_screener.dto;

import lombok.Data;

@Data
public class CandidateScoreDto {
    private Double score;
    private String gaps;
    private String name;

    public Double getScore() {
        return score;
    }

    public void setScore(Double score) {
        this.score = score;
    }

    public String getGaps() {
        return gaps;
    }

    public void setGaps(String gaps) {
        this.gaps = gaps;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }
}
