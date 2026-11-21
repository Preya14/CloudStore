package com.privatecloud.storage.controller;

import com.privatecloud.storage.entity.User;
import com.privatecloud.storage.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.regex.Pattern;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    // Username: 3 to 20 characters, only letters, numbers, and underscores
    private static final Pattern USERNAME_PATTERN =
            Pattern.compile("^[a-zA-Z0-9_]{3,20}$");

    // Password: 8+ chars, at least 1 uppercase, 1 lowercase, 1 number, and 1 special symbol
    private static final Pattern PASSWORD_PATTERN =
            Pattern.compile("^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&#^()_\\-+=]).{8,}$");

    public AuthController(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @PostMapping("/register")
    public ResponseEntity<String> register(@RequestBody User user) {
        if (user == null) {
            return ResponseEntity.badRequest().body("Request body cannot be empty.");
        }

        String username = user.getUsername() != null ? user.getUsername().trim() : "";
        String rawPassword = user.getPassword();

        // 1. Validate Username format
        if (!USERNAME_PATTERN.matcher(username).matches()) {
            return ResponseEntity.badRequest().body(
                    "Invalid Username! Must be 3 to 20 characters long and contain only letters, numbers, and underscores (no spaces or '@' symbols)."
            );
        }

        // 2. Validate Password strength
        if (rawPassword == null || !PASSWORD_PATTERN.matcher(rawPassword).matches()) {
            return ResponseEntity.badRequest().body(
                    "Password must be at least 8 characters long and contain at least one uppercase letter, one lowercase letter, one number, and one special character (@$!%*?&#)."
            );
        }

        // 3. Check for unique username (no Optional needed, check != null)
        if (userRepository.findByUsername(username) != null ||
                userRepository.findByUsername(username.toLowerCase()) != null) {
            return ResponseEntity.badRequest().body("Username '" + username + "' is already taken! Please choose another.");
        }

        // 4. Create and save new user
        User newUser = new User();
        newUser.setUsername(username);
        newUser.setPassword(passwordEncoder.encode(rawPassword));
        userRepository.save(newUser);

        System.out.println("===> [AUTH] New user registered: " + username);
        return ResponseEntity.ok("Account created successfully! Please sign in.");
    }

    @PostMapping("/login")
    public ResponseEntity<String> login(@RequestBody User user) {
        if (user == null) {
            return ResponseEntity.badRequest().body("Request body cannot be empty.");
        }

        String username = user.getUsername() != null ? user.getUsername().trim() : "";
        String rawPassword = user.getPassword();

        if (username.isEmpty() || !USERNAME_PATTERN.matcher(username).matches()) {
            return ResponseEntity.badRequest().body("Please enter a valid username.");
        }

        if (rawPassword == null || rawPassword.isEmpty()) {
            return ResponseEntity.badRequest().body("Password cannot be empty.");
        }

        // Find user directly (without Optional)
        User existingUser = userRepository.findByUsername(username);
        if (existingUser == null) {
            existingUser = userRepository.findByUsername(username.toLowerCase());
        }

        if (existingUser == null || !passwordEncoder.matches(rawPassword, existingUser.getPassword())) {
            return ResponseEntity.status(401).body("Invalid username or password.");
        }

        System.out.println("===> [AUTH] User logged in: " + username + " (ID: " + existingUser.getId() + ")");
        return ResponseEntity.ok(existingUser.getId().toString());
    }
}