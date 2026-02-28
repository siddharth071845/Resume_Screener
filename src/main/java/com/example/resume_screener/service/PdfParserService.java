package com.example.resume_screener.service;

import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

@Service
public class PdfParserService {

    public String extractTextFromPdf(MultipartFile file) {
        try {
            return extractTextFromPdfBytes(file.getBytes());
        } catch (IOException e) {
            throw new RuntimeException("Error reading file bytes", e);
        }
    }

    public String extractTextFromPdfBytes(byte[] fileBytes) {
        try (PDDocument document = Loader.loadPDF(fileBytes)) {
            PDFTextStripper stripper = new PDFTextStripper();
            String text = stripper.getText(document);
            return text == null ? "" : text.trim();
        } catch (IOException e) {
            throw new RuntimeException("Error occurred while parsing PDF document", e);
        }
    }
}
