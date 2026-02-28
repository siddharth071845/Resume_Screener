package com.example.resume_screener.dto;

import java.util.List;

public class ResumeImprovementDto {

    private List<LineFixDto> lineFixes;
    private List<MissingSkillDto> missingSkills;
    private String summaryRewrite;
    private Double atsScore;
    private List<String> generalFlaws;

    public ResumeImprovementDto() {
    }

    public List<LineFixDto> getLineFixes() {
        return lineFixes;
    }

    public void setLineFixes(List<LineFixDto> lineFixes) {
        this.lineFixes = lineFixes;
    }

    public List<MissingSkillDto> getMissingSkills() {
        return missingSkills;
    }

    public void setMissingSkills(List<MissingSkillDto> missingSkills) {
        this.missingSkills = missingSkills;
    }

    public String getSummaryRewrite() {
        return summaryRewrite;
    }

    public void setSummaryRewrite(String summaryRewrite) {
        this.summaryRewrite = summaryRewrite;
    }

    public Double getAtsScore() {
        return atsScore;
    }

    public void setAtsScore(Double atsScore) {
        this.atsScore = atsScore;
    }

    public List<String> getGeneralFlaws() {
        return generalFlaws;
    }

    public void setGeneralFlaws(List<String> generalFlaws) {
        this.generalFlaws = generalFlaws;
    }

    public static class LineFixDto {
        private String original;
        private String suggested;

        public LineFixDto() {
        }

        public String getOriginal() {
            return original;
        }

        public void setOriginal(String original) {
            this.original = original;
        }

        public String getSuggested() {
            return suggested;
        }

        public void setSuggested(String suggested) {
            this.suggested = suggested;
        }
    }

    public static class MissingSkillDto {
        private String skill;
        private String suggestion;

        public MissingSkillDto() {
        }

        public String getSkill() {
            return skill;
        }

        public void setSkill(String skill) {
            this.skill = skill;
        }

        public String getSuggestion() {
            return suggestion;
        }

        public void setSuggestion(String suggestion) {
            this.suggestion = suggestion;
        }
    }
}
