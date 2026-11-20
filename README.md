# ☁️ CloudStore — Private Cloud Storage System

A self-hosted private cloud storage application that allows users to upload, manage, preview, and access their personal files remotely over the internet.

Built with **Spring Boot**, **React**, **SQLite**, and **ngrok**.

---

## ✨ Features

* 🌐 **Remote Access:** Access your private cloud from anywhere via an encrypted ngrok tunnel.
* 🔐 **User Isolation & Security:** Multi-tenant user isolation with BCrypt password hashing and strict validation.
* 👁️ **In-Browser File Preview:** Live preview for Images, PDFs (in-memory blob reader), Videos, Audio, and Code/Text files.
* 🛡️ **Cross-Device Format Preservation:** Automatic MIME detection and UTF-8 encoding ensures files (.docx, .pptx, .xlsx, .pdf, images) download with their exact extension on all devices.
* ⚡ **Smart Sync (MD5 Deduplication):** Client-side hashing (`spark-md5`) checks file signatures before upload to block duplicate files.
* 📤 **Drag-and-Drop Uploads:** Drag-and-drop zone with visual feedback and drop protection.
* 📱 **Responsive UI:** Clean dashboard with an adaptive sliding mobile drawer.
* 📦 **Single-Port Deployment:** React frontend is bundled directly inside Spring Boot's static resources on port `8080`.

---

## 🛠️ Tech Stack

* **Backend:** Java 17+, Spring Boot 3, Spring Data JPA, Spring Security Crypto
* **Frontend:** React, Vite, SparkMD5
* **Database:** SQLite
* **Remote Access:** ngrok

---

## 🚀 Quick Start

### 1. Build Frontend
```bash
cd frontend
npm install
npm run build
```
Copy all files from `frontend/dist` into:
```text
src/main/resources/static/
```

### 2. Configure Backend (`application.properties`)
```properties
spring.datasource.url=jdbc:sqlite:cloudstorage.db
spring.datasource.driver-class-name=org.sqlite.JDBC
spring.jpa.database-platform=org.hibernate.community.dialect.SQLiteDialect
spring.jpa.hibernate.ddl-auto=update

spring.servlet.multipart.max-file-size=50MB
spring.servlet.multipart.max-request-size=50MB
```

### 3. Run Backend
```bash
mvn spring-boot:run
```
Available locally at: `http://localhost:8080`

### 4. Enable Remote Access (ngrok)
```bash
ngrok http 8080
```
Open the generated HTTPS URL on any mobile phone or external computer.

---

## 📡 API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Register user account |
| `POST` | `/api/auth/login` | Authenticate user |
| `GET` | `/api/files/list/{userId}` | List user files |
| `POST` | `/api/files/upload` | Upload file |
| `GET` | `/api/files/download/{id}` | Download file |
| `GET` | `/api/files/preview/{id}` | Stream file for inline preview |
| `DELETE`| `/api/files/delete/{id}` | Delete file |
| `GET` | `/api/files/check-sync` | Check MD5 hash duplicate |