package com.privatecloud.storage.repository;

import com.privatecloud.storage.entity.FileMetadata;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface FileMetadataRepository extends JpaRepository<FileMetadata, Long> {
    java.util.List<FileMetadata> findByOwnerId(Long ownerId);
    // Translates to: SELECT * FROM files WHERE user_id = ? AND original_filename = ?
    FileMetadata findByOwnerIdAndOriginalFilename(Long ownerId, String originalFilename);
}
