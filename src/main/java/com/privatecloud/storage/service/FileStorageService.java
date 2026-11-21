package com.privatecloud.storage.service;

import com.privatecloud.storage.entity.FileMetadata;
import com.privatecloud.storage.entity.User;
import com.privatecloud.storage.repository.FileMetadataRepository;
import com.privatecloud.storage.repository.UserRepository;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;

@Service
public class FileStorageService {

    // These are our database connectors
    private final FileMetadataRepository fileRepository;
    private final UserRepository userRepository;

    // This grabs the "./cloud-storage-data" setting from application.properties
    @Value("${storage.location}")
    private String storageLocation;

    public FileStorageService(FileMetadataRepository fileRepository, UserRepository userRepository) {
        this.fileRepository = fileRepository;
        this.userRepository = userRepository;
    }

    // @PostConstruct means "Run this setup method exactly once when the server starts"
    @PostConstruct
    public void setup() throws IOException {
        // 1. Create the physical folder on the hard drive if it doesn't exist yet
        Path storageFolder = Paths.get(storageLocation);
        if (!Files.exists(storageFolder)) {
            Files.createDirectories(storageFolder);
        }
    }


    // Method A: Get the database receipt
    public FileMetadata getFileMetadata(Long id) {
        // Look up the file by its ID. If it doesn't exist, throw an error.
        return fileRepository.findById(id).orElseThrow(() -> new RuntimeException("File not found in database"));
    }

    // Method B: Load the physical file from the hard drive
    public Resource loadFileAsResource(String storagePath) throws Exception {
        Path filePath = Paths.get(storageLocation).resolve(storagePath).normalize();

        // A "Resource" is a Spring object designed specifically for streaming files over a network
        Resource resource = new UrlResource(filePath.toUri());

        if (resource.exists() || resource.isReadable()) {
            return resource;
        } else {
            throw new Exception("Could not read the file from the hard drive!");
        }
    }
    // The main method that does the uploading
    public FileMetadata storeFile(MultipartFile file,Long userId) throws IOException {
        // 1. Grab the dummy user (ID 1) from the database
        User owner = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // 2. Figure out the physical path: ./cloud-storage-data/myphoto.jpg
        String originalFileName = file.getOriginalFilename();
        Path destinationFile = Paths.get(storageLocation).resolve(Paths.get(originalFileName)).normalize().toAbsolutePath();

        // 3. Copy the bytes from the internet directly to the hard drive
        Files.copy(file.getInputStream(), destinationFile, StandardCopyOption.REPLACE_EXISTING);

        String fingerprint = org.springframework.util.DigestUtils.md5DigestAsHex(file.getInputStream());
        // ------------------------------------
        // 4. Create the Metadata blueprint
        FileMetadata metadata = new FileMetadata();
        metadata.setOriginalFilename(originalFileName);
        metadata.setStoragePath(destinationFile.toString());
        metadata.setSizeInBytes(file.getSize());
        metadata.setOwner(owner); // Attach to our dummy user

        // Save the fingerprint to the database!
        metadata.setFileHash(fingerprint);

        // 5. Save the metadata into SQLite!
        return fileRepository.save(metadata);
    }

    public java.util.List<FileMetadata> getAllFilesForUser(Long userId) {
        return fileRepository.findByOwnerId(userId);
    }

    // Notice we now require the userId of the person trying to delete it!
    public void deleteFile(Long fileId, Long userIdTryingToDelete) throws IOException {

        FileMetadata metadata = getFileMetadata(fileId);

        // --- AUTHORIZATION CHECK ---
        // If the owner's ID does not match the ID of the person trying to delete it...
        if (!metadata.getOwner().getId().equals(userIdTryingToDelete)) {
            throw new SecurityException("You do not have permission to delete this file!");
        }

        Path filePath = Paths.get(storageLocation).resolve(metadata.getStoragePath()).normalize();
        Files.deleteIfExists(filePath);
        fileRepository.delete(metadata);
    }

    public boolean needsSync(Long userId, String filename, String localFingerprint) {
        // 1. Ask the database if this user even has a file with this name
        FileMetadata serverFile = fileRepository.findByOwnerIdAndOriginalFilename(userId, filename);

        // 2. If the server has never seen this file before, it DEFINITELY needs to be synced (uploaded)!
        if (serverFile == null) {
            return true;
        }

        // 3. The file exists! Let's compare the fingerprints.
        // If they equal each other, return false (No sync needed). If they are different, return true (Sync needed).
        return !serverFile.getFileHash().equals(localFingerprint);
    }
}