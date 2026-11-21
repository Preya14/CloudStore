package com.privatecloud.storage.controller;

import org.springframework.core.io.Resource;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.MediaTypeFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import com.privatecloud.storage.entity.FileMetadata;
import com.privatecloud.storage.service.FileStorageService;

import java.nio.charset.StandardCharsets;

@RestController
@RequestMapping("/api/files")
public class FileController {

    private final FileStorageService storageService;

    public FileController(FileStorageService storageService) {
        this.storageService = storageService;
    }

    // Helper: Maps file extensions to their official MIME types (prevents phones from renaming .docx/.pptx to .zip or .txt)
    private MediaType getMediaTypeForFilename(String filename) {
        if (filename == null) return MediaType.APPLICATION_OCTET_STREAM;
        String lower = filename.toLowerCase();

        if (lower.endsWith(".docx")) {
            return MediaType.parseMediaType("application/vnd.openxmlformats-officedocument.wordprocessingml.document");
        } else if (lower.endsWith(".pptx")) {
            return MediaType.parseMediaType("application/vnd.openxmlformats-officedocument.presentationml.presentation");
        } else if (lower.endsWith(".xlsx")) {
            return MediaType.parseMediaType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
        } else if (lower.endsWith(".doc")) {
            return MediaType.parseMediaType("application/msword");
        } else if (lower.endsWith(".ppt")) {
            return MediaType.parseMediaType("application/vnd.ms-powerpoint");
        } else if (lower.endsWith(".xls")) {
            return MediaType.parseMediaType("application/vnd.ms-excel");
        } else if (lower.endsWith(".pdf")) {
            return MediaType.APPLICATION_PDF;
        }

        return MediaTypeFactory.getMediaType(filename).orElse(MediaType.APPLICATION_OCTET_STREAM);
    }

    @PostMapping("/upload")
    public ResponseEntity<String> uploadFile(
            @RequestParam("file") MultipartFile file,
            @RequestHeader("X-User-ID") Long userId) {
        try {
            FileMetadata savedFile = storageService.storeFile(file, userId);
            return ResponseEntity.ok("File uploaded successfully with ID: " + savedFile.getId());
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Failed to upload file");
        }
    }

    // DOWNLOAD ENDPOINT: Guaranteed format preservation across all devices
    @GetMapping("/download/{id}")
    public ResponseEntity<Resource> downloadFile(@PathVariable Long id) {
        try {
            FileMetadata metadata = storageService.getFileMetadata(id);
            Resource resource = storageService.loadFileAsResource(metadata.getStoragePath());

            MediaType mediaType = getMediaTypeForFilename(metadata.getOriginalFilename());

            // Preserves spaces and Unicode characters (e.g., "UNIT 7 MPI.docx")
            ContentDisposition disposition = ContentDisposition.attachment()
                    .filename(metadata.getOriginalFilename(), StandardCharsets.UTF_8)
                    .build();

            return ResponseEntity.ok()
                    .contentType(mediaType)
                    .header(HttpHeaders.CONTENT_DISPOSITION, disposition.toString())
                    .body(resource);

        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    // PREVIEW ENDPOINT
    @GetMapping("/preview/{id}")
    public ResponseEntity<Resource> previewFile(@PathVariable Long id) {
        try {
            FileMetadata metadata = storageService.getFileMetadata(id);
            Resource resource = storageService.loadFileAsResource(metadata.getStoragePath());

            MediaType mediaType = getMediaTypeForFilename(metadata.getOriginalFilename());

            ContentDisposition disposition = ContentDisposition.inline()
                    .filename(metadata.getOriginalFilename(), StandardCharsets.UTF_8)
                    .build();

            return ResponseEntity.ok()
                    .contentType(mediaType)
                    .header(HttpHeaders.CONTENT_DISPOSITION, disposition.toString())
                    .body(resource);

        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    @GetMapping("/list/{userId}")
    public ResponseEntity<java.util.List<FileMetadata>> listFiles(@PathVariable Long userId) {
        java.util.List<FileMetadata> files = storageService.getAllFilesForUser(userId);
        return ResponseEntity.ok(files);
    }

    @DeleteMapping("/delete/{id}")
    public ResponseEntity<String> deleteFile(
            @PathVariable Long id,
            @RequestHeader("X-User-ID") Long userId) {
        try {
            storageService.deleteFile(id, userId);
            return ResponseEntity.ok("File deleted successfully!");
        } catch (SecurityException e) {
            return ResponseEntity.status(403).body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("Failed to delete file. Reason: " + e.getMessage());
        }
    }

    @GetMapping("/check-sync")
    public ResponseEntity<Boolean> checkSync(
            @RequestParam String filename,
            @RequestParam String localHash,
            @RequestHeader("X-User-ID") Long userId) {
        boolean needsUpload = storageService.needsSync(userId, filename, localHash);
        return ResponseEntity.ok(needsUpload);
    }
}