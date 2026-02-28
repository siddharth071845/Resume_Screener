package com.example.resume_screener.dto;

public class JobProgressDto {
    private int total;
    private int completed;
    private int failed;
    private String processing;

    public JobProgressDto() {
    }

    public JobProgressDto(int total, int completed, int failed, String processing) {
        this.total = total;
        this.completed = completed;
        this.failed = failed;
        this.processing = processing;
    }

    public int getTotal() {
        return total;
    }

    public void setTotal(int total) {
        this.total = total;
    }

    public int getCompleted() {
        return completed;
    }

    public void setCompleted(int completed) {
        this.completed = completed;
    }

    public int getFailed() {
        return failed;
    }

    public void setFailed(int failed) {
        this.failed = failed;
    }

    public String getProcessing() {
        return processing;
    }

    public void setProcessing(String processing) {
        this.processing = processing;
    }
}
