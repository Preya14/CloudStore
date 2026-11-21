package com.privatecloud.storage.repository;

import com.privatecloud.storage.entity.User; // Make sure this matches your package name!
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    // Spring Boot automatically translates this to: SELECT * FROM users WHERE username = ?
    User findByUsername(String username);
}
