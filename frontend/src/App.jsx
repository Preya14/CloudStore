import { useState, useRef, useCallback, useEffect } from "react";
import SparkMD5 from "spark-md5";
import * as pdfjsLib from "pdfjs-dist";
import pdfWorker from "pdfjs-dist/build/pdf.worker.min.mjs?url";

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;
// ── Icons ──────────────────────────────────────────────────────────────
function IconCloudLogo({ size = 26, color = "white" }) {
  return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill={color} xmlns="http://www.w3.org/2000/svg">
        <path d="M6.5 17.5C4.567 17.5 3 15.933 3 14C3 12.067 4.567 10.5 6.5 10.5C6.845 10.5 7.178 10.55 7.494 10.643C8.163 8.01 10.518 6 13.5 6C16.945 6 19.761 8.653 19.986 12.035C21.706 12.28 23 13.785 23 15.5C23 17.433 21.433 19 19.5 19H6.5V17.5Z" />
      </svg>
  );
}

const IconUser = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 4-7 8-7s8 3 8 7"/></svg>;
const IconLock = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/></svg>;
const IconEye = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/></svg>;
const IconEyeOff = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><path d="M1 1l22 22"/></svg>;
const IconTrash = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 6h18M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6M10 11v6M14 11v6"/></svg>;
const IconDownload = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>;
const IconClose = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>;
const IconMenu = () => <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>;

const IconUploadCloud = () => (
    <svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="#1b66f2" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242" />
      <path d="M12 12v9" />
      <path d="m16 16-4-4-4 4" />
    </svg>
);

const IconMoreVertical = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="1.5" />
      <circle cx="12" cy="5" r="1.5" />
      <circle cx="12" cy="19" r="1.5" />
    </svg>
);

// ── Vector File Icons ──────────────────────────────────────────────────
function VectorFileIcon({ color, text }) {
  return (
      <svg width="38" height="38" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="6" y="4" width="28" height="32" rx="4" fill={color} opacity="0.15" />
        <rect x="6" y="4" width="28" height="32" rx="4" stroke={color} strokeWidth="2" />
        <path d="M22 4L34 16H26C23.79 16 22 14.21 22 12V4Z" fill={color} opacity="0.3" />
        <text x="20" y="24" fontSize="10" fontWeight="bold" fill={color} textAnchor="middle" fontFamily="sans-serif">{text}</text>
      </svg>
  );
}

const FILE_TYPES = {
  pdf:  { type: "PDF",  color: "#ef4444" },
  jpg:  { type: "IMG",  color: "#3b82f6" },
  jpeg: { type: "IMG",  color: "#3b82f6" },
  png:  { type: "IMG",  color: "#3b82f6" },
  gif:  { type: "GIF",  color: "#f59e0b" },
  webp: { type: "IMG",  color: "#3b82f6" },
  doc:  { type: "DOC",  color: "#2563eb" },
  docx: { type: "DOC",  color: "#2563eb" },
  xls:  { type: "XLS",  color: "#16a34a" },
  xlsx: { type: "XLS",  color: "#16a34a" },
  ppt:  { type: "PPT",  color: "#ea580c" },
  pptx: { type: "PPT",  color: "#ea580c" },
  mp4:  { type: "VID",  color: "#9333ea" },
  mp3:  { type: "AUD",  color: "#06b6d4" },
  txt:  { type: "TXT",  color: "#64748b" },
  json: { type: "TXT",  color: "#64748b" },
  zip:  { type: "ZIP",  color: "#4b5563" },
};

function getFileType(name) {
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  return FILE_TYPES[ext] ?? { type: "FILE", color: "#6366f1" };
}

// ── Cross-Device Universal Downloader ──────────────────────────────────
async function triggerSecureDownload(file) {
  try {
    // 1. Fetch bytes through ngrok with the bypass header
    const response = await fetch(`/api/files/download/${file.id}`, {
      headers: { "ngrok-skip-browser-warning": "true" }
    });

    if (!response.ok) throw new Error("Download request failed");

    // 2. Read exact MIME content-type from Spring Boot response
    const contentType = response.headers.get("Content-Type") || "application/octet-stream";
    const blob = await response.blob();

    // 3. Create typed blob so phone OS knows it is a real document (not a zip or text)
    const typedBlob = new Blob([blob], { type: contentType });
    const blobUrl = window.URL.createObjectURL(typedBlob);

    // 4. Force exact original filename
    const link = document.createElement("a");
    link.href = blobUrl;
    link.setAttribute("download", file.name);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setTimeout(() => window.URL.revokeObjectURL(blobUrl), 2000);
  } catch (err) {
    // Fallback direct navigation
    window.location.href = `/api/files/download/${file.id}`;
  }
}

// ── Global Responsive CSS ──────────────────────────────────────────────────
const GLOBAL_STYLES = `
  *, *::before, *::after { box-sizing: border-box; }
  html, body, #root { width: 100%; min-height: 100%; margin: 0; padding: 0; overflow-x: hidden; }
  body { background: #f3f4f6; font-family: 'Inter', system-ui, -apple-system, sans-serif; }
  
  .login-split { display: flex; min-height: 100vh; width: 100%; margin: 0; padding: 0; }
  .login-left { flex: 1.1; background: linear-gradient(145deg, #1b66f2, #0f46c6); color: white; display: flex; flex-direction: column; padding: 48px; position: relative; overflow: hidden; }
  .login-right { flex: 1; width: 100%; min-height: 100vh; background: #ffffff; display: flex; align-items: center; justify-content: center; padding: 24px; }
  
  .auth-input-container { position: relative; margin-bottom: 16px; width: 100%; }
  .auth-input-icon { position: absolute; left: 14px; top: 50%; transform: translateY(-50%); color: #9ca3af; display: flex; pointer-events: none; }
  .auth-input { width: 100%; padding: 13px 14px 13px 42px; border: 1.5px solid #e5e7eb; border-radius: 8px; font-size: 14.5px; color: #111827; background: #fff; }
  .auth-input:focus { border-color: #1b66f2; box-shadow: 0 0 0 3px rgba(27,102,242,0.1); outline: none; }
  
  .auth-btn { width: 100%; padding: 13px; background: #1b66f2; color: white; border: none; border-radius: 8px; font-size: 15px; font-weight: 600; cursor: pointer; transition: background 0.2s; margin-top: 8px; }
  .auth-btn:hover { background: #1555d4; }
  
  .app-container { display: flex; min-height: 100vh; position: relative; width: 100%; overflow-x: hidden; }
  .sidebar { width: 250px; background: #0f172a; color: #94a3b8; display: flex; flex-direction: column; padding: 24px 16px; flex-shrink: 0; transition: transform 0.25s ease; z-index: 100; }
  .sidebar-logo { display: flex; align-items: center; gap: 10px; color: #fff; font-size: 19px; font-weight: 700; margin-bottom: 36px; padding-left: 8px; }
  .nav-btn { display: flex; align-items: center; gap: 12px; padding: 11px 14px; border-radius: 8px; border: none; background: transparent; color: #94a3b8; font-size: 14px; font-weight: 600; cursor: pointer; text-align: left; transition: all 0.2s; margin-bottom: 4px; width: 100%; }
  .nav-btn:hover { background: #1e293b; color: #f8fafc; }
  .nav-btn.active { background: #1b66f2; color: #ffffff; }
  
  .main-content { flex: 1; display: flex; flex-direction: column; min-width: 0; width: 100%; }
  .topbar { height: 65px; background: #fff; border-bottom: 1px solid #e2e8f0; display: flex; align-items: center; justify-content: space-between; padding: 0 24px; position: sticky; top: 0; z-index: 30; }
  .content-area { padding: 28px; flex: 1; overflow-y: auto; }
  
  .stat-card { background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 20px; box-shadow: 0 1px 3px rgba(0,0,0,0.04); }
  .file-card-new { background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px; display: flex; flex-direction: column; gap: 12px; transition: all 0.2s; position: relative; }
  .file-card-new:hover { border-color: #cbd5e1; box-shadow: 0 4px 12px rgba(0,0,0,0.06); }
  
  .primary-btn { background: #1b66f2; color: #fff; padding: 10px 18px; border-radius: 8px; border: none; font-weight: 600; font-size: 14px; cursor: pointer; display: inline-flex; align-items: center; gap: 8px; }
  .primary-btn:hover { background: #1555d4; }
  
  .upload-box { border: 2px dashed #cbd5e1; border-radius: 14px; padding: 32px 16px; text-align: center; cursor: pointer; transition: all 0.2s ease; background: #f8fafc; margin-bottom: 24px; display: flex; flex-direction: column; align-items: center; justify-content: center; }
  .upload-box:hover { border-color: #1b66f2; background: #eff6ff; }
  .upload-box.dragging { border-color: #1b66f2; background: #dbeafe; transform: scale(1.005); }

  .modal-overlay { position: fixed; inset: 0; background: rgba(15, 23, 42, 0.7); backdrop-filter: blur(4px); z-index: 1000; display: flex; align-items: center; justify-content: center; padding: 16px; }
  .modal-card { background: #ffffff; border-radius: 14px; max-width: 860px; width: 100%; max-height: 88vh; display: flex; flex-direction: column; overflow: hidden; box-shadow: 0 20px 40px -12px rgba(0,0,0,0.25); }
  .modal-header { padding: 14px 20px; border-bottom: 1px solid #e2e8f0; display: flex; justify-content: space-between; align-items: center; background: #f8fafc; }
  .modal-body { padding: 20px; flex: 1; overflow-y: auto; display: flex; justify-content: center; align-items: center; background: #f1f5f9; min-height: 300px; }

  .mobile-menu-btn { display: none; background: none; border: none; color: #0f172a; cursor: pointer; padding: 6px; border-radius: 6px; }
  .mobile-menu-btn:hover { background: #f1f5f9; }
  .sidebar-backdrop { display: none; }

  @media (max-width: 850px) {
    .login-left { display: none !important; }
    .login-right { flex: 1 1 100% !important; width: 100% !important; padding: 24px 16px !important; }
  }

  @media (max-width: 768px) {
    .mobile-menu-btn { display: flex; align-items: center; justify-content: center; }
    .sidebar { position: fixed; top: 0; bottom: 0; left: 0; width: 260px; transform: translateX(-100%); box-shadow: 8px 0 24px rgba(0,0,0,0.25); }
    .sidebar.mobile-open { transform: translateX(0); }
    .sidebar-backdrop.mobile-open { display: block; position: fixed; inset: 0; background: rgba(15, 23, 42, 0.55); backdrop-filter: blur(2px); z-index: 90; }
    .topbar { padding: 0 16px; }
    .content-area { padding: 16px; }
    .stats-grid { grid-template-columns: 1fr !important; gap: 16px !important; }
    .files-grid { grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)) !important; gap: 12px !important; }
    .modal-card {
      height: 88vh;
      max-height: 88vh;
      background: #ffffff;
      border-radius: 14px;
      max-width: 860px;
      width: 100%;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      box-shadow: 0 20px 40px -12px rgba(0,0,0,0.25);
    }

    .modal-body {
      padding: 20px;
      flex: 1;
      min-height: 0;
      overflow-y: auto;
      display: flex;
      justify-content: center;
      align-items: center;
      background: #f1f5f9;
    }

    @media (max-width: 768px) {
      .modal-card {
        width: 96%;
        height: 92vh;
        max-height: 92vh;
      }
    
      .modal-header {
        padding: 12px 14px;
      }
    
      .modal-body {
        padding: 10px;
        min-height: 0;
      }
    }
    .upload-box { padding: 24px 12px; }
  }
`;

function StyleTag() {
  return <style dangerouslySetInnerHTML={{ __html: GLOBAL_STYLES }} />;
}

// ── Login Screen ───────────────────────────────────────────────────────────
// ── Validated Username & Password Login Screen ─────────────────────────────
function LoginScreen({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: "", type: "" }); // 'error' or 'success'
  const [showPassword, setShowPassword] = useState(false);

  // Username Rule: 3-20 alphanumeric characters or underscores
  const isValidUsername = (val) => /^[a-zA-Z0-9_]{3,20}$/.test(val.trim());

  // Password Rules: 8+ chars, 1 uppercase, 1 lowercase, 1 number, 1 special char
  const hasMinLength = password.length >= 8;
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecial = /[@$!%*?&#^()_\-+=]/.test(password);
  const isStrongPassword = hasMinLength && hasUpper && hasLower && hasNumber && hasSpecial;

  async function handleSubmit(e) {
    e.preventDefault();
    const cleanUsername = username.trim();

    // 1. Username validation
    if (!isValidUsername(cleanUsername)) {
      setMessage({
        text: "Username must be 3-20 characters long and contain only letters, numbers, and underscores (no '@' or spaces).",
        type: "error"
      });
      return;
    }

    // 2. Strict password validation when registering
    if (isSignUp) {
      if (!isStrongPassword) {
        setMessage({
          text: "Password must be at least 8 characters and include uppercase, lowercase, a number, and a special symbol.",
          type: "error"
        });
        return;
      }
      if (password !== confirmPassword) {
        setMessage({ text: "Passwords do not match.", type: "error" });
        return;
      }
    }

    setLoading(true);
    setMessage({ text: "", type: "" });

    const endpoint = isSignUp ? "/api/auth/register" : "/api/auth/login";
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: cleanUsername, password: password })
      });
      const responseText = await response.text();
      setLoading(false);

      if (response.ok) {
        if (isSignUp) {
          setIsSignUp(false); // Switch to sign-in form
          setPassword("");
          setConfirmPassword("");
          // Green Success Alert!
          setMessage({ text: "Account created successfully! Please sign in.", type: "success" });
        } else {
          localStorage.setItem("myCloudUserId", responseText);
          onLogin();
        }
      } else {
        // Red Error Alert from Spring Boot
        setMessage({ text: responseText, type: "error" });
      }
    } catch (e) {
      setLoading(false);
      setMessage({ text: "Network error: Unable to reach server.", type: "error" });
    }
  }

  return (
      <div className="login-split">
        <StyleTag />

        {/* Left Branding */}
        <div className="login-left">
          <div style={{ display: "flex", alignItems: "center", gap: "10px", zIndex: 10 }}>
            <IconCloudLogo />
            <span style={{ fontSize: "21px", fontWeight: 700 }}>CloudStore</span>
          </div>
          <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", position: "relative" }}>
            <svg width="320" height="260" viewBox="0 0 340 280" fill="none" style={{ marginBottom: "20px", maxWidth: "100%" }}>
              <path d="M50 80 Q 50 60 70 60 Q 80 60 90 70 Q 110 65 120 80 Q 130 80 130 90 Q 130 110 110 110 L 60 110 Q 40 110 40 95 Q 40 80 50 80 Z" fill="rgba(255,255,255,0.1)" />
              <path d="M60 180 L 60 100 Q 60 90 70 90 L 140 90 L 160 110 L 280 110 Q 290 110 290 120 L 290 180 Z" fill="#60a5fa" />
              <rect x="80" y="70" width="130" height="100" rx="4" fill="#eff6ff" />
              <path d="M40 220 L 80 130 Q 85 120 95 120 L 305 120 Q 315 120 310 130 L 270 220 Q 265 230 255 230 L 55 230 Q 40 230 40 220 Z" fill="#93c5fd" />
              <path d="M130 220 C 130 190 160 160 190 160 C 200 130 250 130 270 160 C 290 160 300 190 280 220 Z" fill="#ffffff" />
            </svg>
            <h1 style={{ fontSize: "32px", fontWeight: 700, margin: "0 0 14px 0", letterSpacing: "-0.5px", textAlign: "center" }}>Your files, everywhere</h1>
            <p style={{ fontSize: "15px", color: "rgba(255,255,255,0.85)", margin: 0, textAlign: "center", maxWidth: "340px", lineHeight: 1.5 }}>
              Secure cloud storage for your important files. Upload, access and share from any device.
            </p>
          </div>
        </div>

        {/* Right Form */}
        <div className="login-right">
          <div style={{ width: "100%", maxWidth: "380px" }}>

            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "24px" }}>
              <IconCloudLogo size={28} color="#1b66f2" />
              <span style={{ fontSize: "22px", fontWeight: 700, color: "#0f172a" }}>CloudStore</span>
            </div>

            <h2 style={{ fontSize: "26px", fontWeight: 700, color: "#111827", margin: "0 0 6px 0" }}>
              {isSignUp ? "Create Unique Account" : "Welcome Back"}
            </h2>
            <p style={{ fontSize: "14px", color: "#6b7280", margin: "0 0 24px 0" }}>
              {isSignUp ? "Choose a unique username and a strong password" : "Sign in to your account to continue"}
            </p>

            <form onSubmit={handleSubmit}>
              {/* Username Input */}
              <div style={{ marginBottom: "18px" }}>
                <label style={{ display: "block", fontSize: "13px", fontWeight: 600, color: "#374151", marginBottom: "6px" }}>Username</label>
                <div className="auth-input-container">
                  <input
                      type="text"
                      className="auth-input"
                      placeholder="e.g. preya_01"
                      value={username}
                      onChange={e => setUsername(e.target.value)}
                      required
                  />
                  <div className="auth-input-icon"><IconUser /></div>
                </div>
              </div>

              {/* Password Input */}
              <div style={{ marginBottom: "18px" }}>
                <label style={{ display: "block", fontSize: "13px", fontWeight: 600, color: "#374151", marginBottom: "6px" }}>Password</label>
                <div className="auth-input-container">
                  <input
                      type={showPassword ? "text" : "password"}
                      className="auth-input"
                      placeholder={isSignUp ? "Create a strong password" : "Enter your password"}
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      required
                  />
                  <div className="auth-input-icon"><IconLock /></div>
                  <button type="button" onClick={() => setShowPassword(!showPassword)} style={{ position: "absolute", right: "12px", top: "50%", transform: "translateY(-50%)", background: "none", border: "none", color: "#9ca3af", cursor: "pointer", display: "flex" }}>
                    {showPassword ? <IconEyeOff /> : <IconEye />}
                  </button>
                </div>
              </div>

              {/* Password Rules Checklist (Only in Sign Up) */}
              {isSignUp && password.length > 0 && (
                  <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "8px", padding: "10px 12px", marginBottom: "16px", fontSize: "12px" }}>
                    <span style={{ fontWeight: 600, color: "#475569", display: "block", marginBottom: "4px" }}>Password requirements:</span>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "4px" }}>
                      <span style={{ color: hasMinLength ? "#16a34a" : "#94a3b8" }}>{hasMinLength ? "✓" : "○"} 8+ Characters</span>
                      <span style={{ color: hasUpper ? "#16a34a" : "#94a3b8" }}>{hasUpper ? "✓" : "○"} 1 Uppercase</span>
                      <span style={{ color: hasLower ? "#16a34a" : "#94a3b8" }}>{hasLower ? "✓" : "○"} 1 Lowercase</span>
                      <span style={{ color: hasNumber ? "#16a34a" : "#94a3b8" }}>{hasNumber ? "✓" : "○"} 1 Number</span>
                      <span style={{ color: hasSpecial ? "#16a34a" : "#94a3b8" }}>{hasSpecial ? "✓" : "○"} 1 Special Symbol</span>
                    </div>
                  </div>
              )}

              {/* Confirm Password (Only in Sign Up) */}
              {isSignUp && (
                  <div style={{ marginBottom: "20px" }}>
                    <label style={{ display: "block", fontSize: "13px", fontWeight: 600, color: "#374151", marginBottom: "6px" }}>Confirm Password</label>
                    <div className="auth-input-container">
                      <input
                          type={showPassword ? "text" : "password"}
                          className="auth-input"
                          placeholder="Repeat password"
                          value={confirmPassword}
                          onChange={e => setConfirmPassword(e.target.value)}
                          required
                      />
                      <div className="auth-input-icon"><IconLock /></div>
                    </div>
                  </div>
              )}

              {/* Smart Green / Red Alert Box */}
              {message.text && (
                  <div style={{
                    padding: "10px 14px",
                    borderRadius: "8px",
                    background: message.type === "success" ? "#f0fdf4" : "#fee2e2",
                    color: message.type === "success" ? "#166534" : "#991b1b",
                    border: `1px solid ${message.type === "success" ? "#bbf7d0" : "#fecaca"}`,
                    fontSize: "13px",
                    marginBottom: "16px",
                    display: "flex",
                    alignItems: "center",
                    gap: "8px"
                  }}>
                    <span>{message.type === "success" ? "✅" : "⚠️"}</span>
                    <span>{message.text}</span>
                  </div>
              )}

              <button type="submit" disabled={loading} className="auth-btn">
                {loading ? "Verifying..." : isSignUp ? "Create Unique Account" : "Sign In"}
              </button>
            </form>

            <p style={{ textAlign: "center", fontSize: "14px", color: "#6b7280", marginTop: "24px" }}>
              {isSignUp ? "Already have an account? " : "Don't have an account? "}
              <button
                  type="button"
                  onClick={() => {
                    setIsSignUp(!isSignUp);
                    setMessage({ text: "", type: "" });
                    setPassword("");
                    setConfirmPassword("");
                  }}
                  style={{ background: "none", border: "none", color: "#1b66f2", fontWeight: 600, cursor: "pointer", fontSize: "14px", padding: 0 }}
              >
                {isSignUp ? "Sign in" : "Register here"}
              </button>
            </p>
          </div>
        </div>
      </div>
  );
}


// ── PDF.js Viewer (Desktop + Mobile) ────────────────────────────────
function PdfJsViewer({ file }) {
  const containerRef = useRef(null);

  const [pdfDocument, setPdfDocument] = useState(null);
  const [status, setStatus] = useState("loading");
  const [zoom, setZoom] = useState(1);

  // Load PDF from Spring Boot API
  useEffect(() => {
    let cancelled = false;
    let loadingTask = null;
    let loadedDocument = null;

    async function loadPdf() {
      try {
        setStatus("loading");
        setPdfDocument(null);
        setZoom(1);

        const response = await fetch(
            `/api/files/preview/${file.id}`,
            {
              headers: {
                "ngrok-skip-browser-warning": "true"
              }
            }
        );

        if (!response.ok) {
          throw new Error(`PDF request failed: ${response.status}`);
        }

        const buffer = await response.arrayBuffer();

        // Verify that the response contains actual PDF data
        const signature = new TextDecoder().decode(
            buffer.slice(0, 5)
        );

        if (signature !== "%PDF-") {
          throw new Error("Server did not return a valid PDF");
        }

        if (cancelled) return;

        loadingTask = pdfjsLib.getDocument({
          data: new Uint8Array(buffer)
        });

        loadedDocument = await loadingTask.promise;

        if (cancelled) {
          await loadedDocument.destroy();
          return;
        }

        setPdfDocument(loadedDocument);
        setStatus("ready");

      } catch (error) {
        if (!cancelled) {
          console.error("PDF loading error:", error);
          setStatus("error");
        }
      }
    }

    loadPdf();

    return () => {
      cancelled = true;

      if (loadingTask) {
        loadingTask.destroy();
      }
    };
  }, [file.id]);

  // Render PDF pages on Canvas
  useEffect(() => {
    if (!pdfDocument || !containerRef.current) return;

    let cancelled = false;
    const container = containerRef.current;
    const renderTasks = [];

    async function renderPages() {
      container.replaceChildren();

      try {
        for (
            let pageNumber = 1;
            pageNumber <= pdfDocument.numPages;
            pageNumber++
        ) {
          if (cancelled) return;

          const page = await pdfDocument.getPage(pageNumber);

          if (cancelled) return;

          const originalViewport = page.getViewport({
            scale: 1
          });

          const availableWidth = Math.max(
              container.clientWidth - 24,
              250
          );

          const fitScale =
              availableWidth / originalViewport.width;

          const viewport = page.getViewport({
            scale: fitScale * zoom
          });

          const pixelRatio = Math.min(
              window.devicePixelRatio || 1,
              2
          );

          const canvas = document.createElement("canvas");
          const context = canvas.getContext("2d");

          if (!context) {
            throw new Error("Canvas rendering is unavailable");
          }

          canvas.width = Math.floor(
              viewport.width * pixelRatio
          );

          canvas.height = Math.floor(
              viewport.height * pixelRatio
          );

          canvas.style.width = `${viewport.width}px`;
          canvas.style.height = `${viewport.height}px`;
          canvas.style.maxWidth = "none";
          canvas.style.display = "block";
          canvas.style.background = "#ffffff";
          canvas.style.borderRadius = "4px";
          canvas.style.boxShadow =
              "0 1px 5px rgba(0,0,0,0.12)";

          const wrapper = document.createElement("div");

          wrapper.style.display = "flex";
          wrapper.style.justifyContent = "center";
          wrapper.style.width = "100%";
          wrapper.style.minWidth = "max-content";
          wrapper.style.marginBottom = "16px";

          wrapper.appendChild(canvas);
          container.appendChild(wrapper);

          const renderTask = page.render({
            canvasContext: context,
            viewport,
            transform: pixelRatio !== 1
                ? [pixelRatio, 0, 0, pixelRatio, 0, 0]
                : null
          });

          renderTasks.push(renderTask);

          await renderTask.promise;

          if (cancelled) return;

          page.cleanup();
        }

      } catch (error) {
        if (!cancelled) {
          console.error("PDF rendering error:", error);
          setStatus("error");
        }
      }
    }

    renderPages();

    return () => {
      cancelled = true;

      renderTasks.forEach(task => {
        try {
          task.cancel();
        } catch (error) {
          // Ignore already completed rendering tasks
        }
      });

      container.replaceChildren();
    };
  }, [pdfDocument, zoom]);

  return (
      <div style={{
        width: "100%",
        height: "65vh",
        minHeight: "300px",
        display: "flex",
        flexDirection: "column",
        background: "#e5e7eb",
        overflow: "hidden",
        borderRadius: "8px"
      }}>

        {/* Loading State */}
        {status === "loading" && (
            <div style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              color: "#64748b",
              background: "#ffffff"
            }}>
              <div style={{
                width: "36px",
                height: "36px",
                border: "3px solid #dbeafe",
                borderTopColor: "#1b66f2",
                borderRadius: "50%",
                animation: "pdfSpin 0.8s linear infinite"
              }} />

              <p style={{ fontSize: "14px" }}>
                Loading PDF preview...
              </p>
            </div>
        )}

        {/* Error State */}
        {status === "error" && (
            <div style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              padding: "24px",
              textAlign: "center",
              background: "#ffffff"
            }}>
              <div style={{
                width: "64px",
                height: "64px",
                borderRadius: "50%",
                background: "#fef2f2",
                color: "#dc2626",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                fontSize: "32px",
                marginBottom: "16px"
              }}>
                !
              </div>

              <h3 style={{
                color: "#1e293b",
                fontSize: "18px",
                margin: "0 0 8px"
              }}>
                Preview Unavailable
              </h3>

              <p style={{
                color: "#64748b",
                fontSize: "13px",
                lineHeight: 1.6,
                maxWidth: "340px",
                margin: 0
              }}>
                We couldn't load a preview of this PDF document.
                This may be due to a temporary connection issue
                or an unavailable preview service.
              </p>

              <p style={{
                color: "#94a3b8",
                fontSize: "12px",
                marginTop: "12px"
              }}>
                Your original file is safe. You can download it
                to view the document.
              </p>
            </div>
        )}

        {/* PDF Toolbar */}
        {status === "ready" && (
            <>
              <div style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "9px 12px",
                background: "#ffffff",
                borderBottom: "1px solid #e2e8f0",
                flexShrink: 0
              }}>
            <span style={{
              fontSize: "12px",
              color: "#64748b",
              fontWeight: 600
            }}>
              {pdfDocument.numPages} Pages
            </span>

                <div style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px"
                }}>
                  <button
                      disabled={zoom <= 0.6}
                      onClick={() =>
                          setZoom(z => Math.max(0.6, z - 0.2))
                      }
                      style={pdfZoomButtonStyle}
                  >
                    −
                  </button>

                  <span style={{
                    fontSize: "12px",
                    color: "#475569",
                    minWidth: "42px",
                    textAlign: "center"
                  }}>
                {Math.round(zoom * 100)}%
              </span>

                  <button
                      disabled={zoom >= 2.5}
                      onClick={() =>
                          setZoom(z => Math.min(2.5, z + 0.2))
                      }
                      style={pdfZoomButtonStyle}
                  >
                    +
                  </button>
                </div>
              </div>

              {/* PDF Pages */}
              <div
                  ref={containerRef}
                  style={{
                    flex: 1,
                    minHeight: 0,
                    overflow: "auto",
                    padding: "12px",
                    WebkitOverflowScrolling: "touch",
                    overscrollBehavior: "contain"
                  }}
              />
            </>
        )}

        <style>{`
        @keyframes pdfSpin {
          to { transform: rotate(360deg); }
        }
      `}</style>
      </div>
  );
}

const pdfZoomButtonStyle = {
  width: "30px",
  height: "30px",
  border: "1px solid #e2e8f0",
  borderRadius: "6px",
  background: "#f8fafc",
  color: "#1e293b",
  fontSize: "18px",
  cursor: "pointer"
};


// ── Preview Modal ───────────────────────────────────────────────────
function PreviewModal({ file, onClose }) {
  if (!file) return null;

  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  const previewUrl = `/api/files/preview/${file.id}`;

  const isImage = ["jpg", "jpeg", "png", "gif", "webp", "svg"].includes(ext);
  const isPdf = ext === "pdf";
  const isVideo = ["mp4", "webm"].includes(ext);
  const isAudio = ["mp3", "wav", "ogg"].includes(ext);
  const isText = ["txt", "json", "log", "md", "csv", "xml", "js", "java", "html", "css"].includes(ext);

  return (
      <div className="modal-overlay" onClick={onClose}>
        <div
            className="modal-card"
            onClick={e => e.stopPropagation()}
        >

          {/* Modal Header */}
          <div className="modal-header">
            <div style={{
              minWidth: 0,
              paddingRight: "10px"
            }}>
              <h3 style={{
                margin: 0,
                fontSize: "15px",
                color: "#0f172a",
                fontWeight: 600,
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis"
              }}>
                {file.name}
              </h3>

              <span style={{
                fontSize: "12px",
                color: "#64748b"
              }}>
              {file.size}
            </span>
            </div>

            <div style={{
              display: "flex",
              gap: "8px",
              alignItems: "center",
              flexShrink: 0
            }}>
              <button
                  onClick={() => triggerSecureDownload(file)}
                  style={{
                    background: "#1b66f2",
                    color: "#fff",
                    border: "none",
                    cursor: "pointer",
                    padding: "6px 12px",
                    borderRadius: "6px",
                    fontSize: "12.5px",
                    fontWeight: 600,
                    display: "flex",
                    alignItems: "center",
                    gap: "5px"
                  }}
              >
                <IconDownload /> Download
              </button>

              <button
                  onClick={onClose}
                  style={{
                    background: "none",
                    border: "none",
                    color: "#64748b",
                    cursor: "pointer",
                    display: "flex",
                    padding: "4px"
                  }}
              >
                <IconClose />
              </button>
            </div>
          </div>

          {/* Preview Body */}
          <div className="modal-body">

            {/* Image Preview */}
            {isImage && (
                <img
                    src={previewUrl}
                    alt={file.name}
                    style={{
                      maxWidth: "100%",
                      maxHeight: "65vh",
                      objectFit: "contain",
                      borderRadius: "8px"
                    }}
                />
            )}

            {/* PDF.js Preview */}
            {isPdf && (
                <PdfJsViewer file={file} />
            )}

            {/* Video Preview */}
            {isVideo && (
                <video
                    controls
                    src={previewUrl}
                    style={{
                      maxWidth: "100%",
                      maxHeight: "65vh",
                      borderRadius: "8px"
                    }}
                />
            )}

            {/* Audio Preview */}
            {isAudio && (
                <div style={{
                  background: "#fff",
                  padding: "24px",
                  borderRadius: "12px",
                  width: "100%",
                  maxWidth: "340px",
                  textAlign: "center"
                }}>
                  <audio
                      controls
                      src={previewUrl}
                      style={{ width: "100%" }}
                  />
                </div>
            )}

            {/* Text Preview */}
            {isText && (
                <iframe
                    src={previewUrl}
                    title={file.name}
                    style={{
                      width: "100%",
                      height: "65vh",
                      border: "1px solid #cbd5e1",
                      borderRadius: "8px",
                      background: "#fff"
                    }}
                />
            )}

            {/* Unsupported File Format */}
            {!isImage && !isPdf && !isVideo && !isAudio && !isText && (
                <div style={{
                  textAlign: "center",
                  padding: "30px 16px"
                }}>
                  <VectorFileIcon
                      color="#64748b"
                      text={ext.toUpperCase() || "FILE"}
                  />

                  <h3 style={{
                    margin: "14px 0 6px",
                    color: "#1e293b",
                    fontSize: "16px"
                  }}>
                    Preview Not Supported
                  </h3>

                  <p style={{
                    margin: "0 0 18px",
                    color: "#64748b",
                    fontSize: "13.5px"
                  }}>
                    This file format cannot be previewed directly
                    in the browser.
                  </p>

                  <button
                      onClick={() => triggerSecureDownload(file)}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "6px",
                        background: "#1b66f2",
                        color: "#fff",
                        border: "none",
                        cursor: "pointer",
                        padding: "8px 16px",
                        borderRadius: "8px",
                        fontWeight: 600,
                        fontSize: "13.5px"
                      }}
                  >
                    <IconDownload /> Download to View
                  </button>
                </div>
            )}

          </div>
        </div>
      </div>
  );
}


// ── File Card with 3-Dots Menu ─────────────────────────────────────────────
function FileCard({ file, onDelete, onPreview }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const ft = getFileType(file.name);

  useEffect(() => {
    if (!menuOpen) return;
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [menuOpen]);

  return (
      <div className="file-card-new">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <VectorFileIcon color={ft.color} text={ft.type} />

          <div style={{ position: "relative" }} ref={menuRef}>
            <button
                onClick={() => setMenuOpen(!menuOpen)}
                title="Options"
                style={{
                  background: menuOpen ? "#f1f5f9" : "transparent",
                  border: "none",
                  color: "#64748b",
                  cursor: "pointer",
                  borderRadius: "6px",
                  padding: "5px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center"
                }}
            >
              <IconMoreVertical />
            </button>

            {menuOpen && (
                <div style={{
                  position: "absolute",
                  right: 0,
                  top: "32px",
                  background: "#ffffff",
                  border: "1px solid #e2e8f0",
                  borderRadius: "8px",
                  boxShadow: "0 10px 20px -3px rgba(0,0,0,0.12), 0 4px 6px -4px rgba(0,0,0,0.06)",
                  zIndex: 50,
                  minWidth: "140px",
                  padding: "4px 0"
                }}>
                  <button
                      onClick={() => { setMenuOpen(false); onPreview(file); }}
                      style={{ width: "100%", padding: "8px 14px", border: "none", background: "transparent", color: "#334155", fontSize: "13px", fontWeight: 500, cursor: "pointer", display: "flex", alignItems: "center", gap: "8px", textAlign: "left" }}
                      onMouseEnter={e => e.currentTarget.style.background = "#f8fafc"}
                      onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                  >
                    <IconEye /> Preview
                  </button>

                  <button
                      onClick={() => { setMenuOpen(false); triggerSecureDownload(file); }}
                      style={{ width: "100%", padding: "8px 14px", border: "none", background: "transparent", color: "#334155", fontSize: "13px", fontWeight: 500, cursor: "pointer", display: "flex", alignItems: "center", gap: "8px", textAlign: "left" }}
                      onMouseEnter={e => e.currentTarget.style.background = "#f8fafc"}
                      onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                  >
                    <IconDownload /> Download
                  </button>

                  <div style={{ height: "1px", background: "#f1f5f9", margin: "4px 0" }} />

                  <button
                      onClick={() => { setMenuOpen(false); onDelete(file.id); }}
                      style={{ width: "100%", padding: "8px 14px", border: "none", background: "transparent", color: "#ef4444", fontSize: "13px", fontWeight: 500, cursor: "pointer", display: "flex", alignItems: "center", gap: "8px", textAlign: "left" }}
                      onMouseEnter={e => e.currentTarget.style.background = "#fef2f2"}
                      onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                  >
                    <IconTrash /> Delete
                  </button>
                </div>
            )}
          </div>
        </div>

        <div style={{ marginTop: "4px" }}>
          <p style={{ margin: "0 0 4px", fontSize: "13.5px", fontWeight: 600, color: "#1e293b", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }} title={file.name}>
            {file.name}
          </p>
          <p style={{ margin: 0, fontSize: "12px", color: "#64748b" }}>{file.size}</p>
        </div>
      </div>
  );
}

function StorageDonut({ usedMB }) {
  const pct = Math.min(usedMB / 10240, 1);
  const dash = pct * (2 * Math.PI * 36);
  return (
      <svg width="86" height="86" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="36" fill="none" stroke="#e2e8f0" strokeWidth="12" />
        <circle cx="50" cy="50" r="36" fill="none" stroke="#1b66f2" strokeWidth="12" strokeDasharray={`${dash} 226`} strokeLinecap="round" transform="rotate(-90 50 50)" />
        <text x="50" y="55" textAnchor="middle" fontSize="15" fontWeight="bold" fill="#1e293b">{Math.round(pct * 100)}%</text>
      </svg>
  );
}

// ── Dashboard Screen ───────────────────────────────────────────────────────
function DashboardScreen({ onLogout }) {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [previewTarget, setPreviewTarget] = useState(null);
  const inputRef = useRef(null);
  const userId = localStorage.getItem("myCloudUserId");

  // Global drag safety
  useEffect(() => {
    const handleWindowDragOver = (e) => e.preventDefault();
    const handleWindowDrop = (e) => e.preventDefault();

    window.addEventListener("dragover", handleWindowDragOver);
    window.addEventListener("drop", handleWindowDrop);

    return () => {
      window.removeEventListener("dragover", handleWindowDragOver);
      window.removeEventListener("drop", handleWindowDrop);
    };
  }, []);

  const fetchFiles = useCallback(async () => {
    try {
      const res = await fetch(`/api/files/list/${userId}`);
      if (res.ok) {
        const data = await res.json();
        setFiles(data.map(f => ({ id: f.id, name: f.originalFilename, size: f.sizeInBytes > 1048576 ? (f.sizeInBytes/1048576).toFixed(1) + ' MB' : Math.round(f.sizeInBytes/1024) + ' KB', rawSize: f.sizeInBytes })));
      }
    } catch (e) {}
  }, [userId]);

  useEffect(() => { fetchFiles(); }, [fetchFiles]);

  const handleDelete = async (id) => {
    await fetch(`/api/files/delete/${id}`, { method: "DELETE", headers: { "X-User-ID": userId } });
    fetchFiles();
  };

  const processUpload = async (rawFiles) => {
    if (!rawFiles || rawFiles.length === 0) return;
    setUploading(true);
    const file = rawFiles[0];

    // MD5 Smart Sync Check
    const reader = new FileReader();
    reader.readAsArrayBuffer(file);
    reader.onload = async (e) => {
      const spark = new SparkMD5.ArrayBuffer();
      spark.append(e.target.result);
      const localHash = spark.end();

      const syncRes = await fetch(`/api/files/check-sync?filename=${encodeURIComponent(file.name)}&localHash=${localHash}`, { headers: { "X-User-ID": userId } });
      const needsUpload = await syncRes.json();

      if (!needsUpload) { setUploading(false); alert("Smart Sync: File already exists!"); return; }

      const formData = new FormData(); formData.append("file", file);
      await fetch("/api/files/upload", { method: "POST", headers: { "X-User-ID": userId }, body: formData });
      setUploading(false);
      fetchFiles();
    };
  };

  const handleDragOver = (e) => { e.preventDefault(); e.stopPropagation(); };
  const handleDragEnter = (e) => { e.preventDefault(); e.stopPropagation(); setIsDragging(true); };
  const handleDragLeave = (e) => { e.preventDefault(); e.stopPropagation(); setIsDragging(false); };
  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processUpload(e.dataTransfer.files);
    }
  };

  const totalUsedMB = files.reduce((acc, f) => acc + (f.rawSize / 1048576), 0);

  const selectTab = (tab) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
  };

  return (
      <div className="app-container">
        <StyleTag />

        <div
            className={`sidebar-backdrop ${mobileMenuOpen ? "mobile-open" : ""}`}
            onClick={() => setMobileMenuOpen(false)}
        />

        <aside className={`sidebar ${mobileMenuOpen ? "mobile-open" : ""}`}>
          <div className="sidebar-logo">
            <IconCloudLogo size={22} color="#1b66f2" /> CloudStore
          </div>

          <div style={{ flex: 1 }}>
            <button className={`nav-btn ${activeTab === 'dashboard' ? 'active' : ''}`} onClick={() => selectTab('dashboard')}>
              Dashboard
            </button>
            <button className={`nav-btn ${activeTab === 'files' ? 'active' : ''}`} onClick={() => selectTab('files')}>
              My Files
            </button>
          </div>

          <button className="nav-btn" onClick={onLogout} style={{ color: "#ef4444" }}>
            Sign Out
          </button>
        </aside>

        <div className="main-content">
          <header className="topbar">
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <button
                  className="mobile-menu-btn"
                  onClick={() => setMobileMenuOpen(true)}
                  aria-label="Toggle Navigation"
              >
                <IconMenu />
              </button>
              <h2 style={{ fontSize: "17px", fontWeight: 700, margin: 0, color: "#0f172a" }}>
                {activeTab === 'dashboard' ? 'Dashboard Overview' : 'Manage Your Files'}
              </h2>
            </div>
          </header>

          <main className="content-area">
            {activeTab === 'dashboard' && (
                <div>
                  <div className="stats-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", marginBottom: "28px" }}>
                    <div className="stat-card">
                      <p style={{ margin: "0 0 6px", color: "#64748b", fontSize: "13.5px", fontWeight: 600 }}>Total Files</p>
                      <h1 style={{ margin: 0, fontSize: "32px", color: "#0f172a" }}>{files.length}</h1>
                    </div>

                    <div className="stat-card" style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <div>
                        <p style={{ margin: "0 0 6px", color: "#64748b", fontSize: "13.5px", fontWeight: 600 }}>Storage Used</p>
                        <h1 style={{ margin: 0, fontSize: "26px", color: "#0f172a" }}>{totalUsedMB.toFixed(1)} MB</h1>
                        <p style={{ margin: "4px 0 0", color: "#94a3b8", fontSize: "12px" }}>of 10 GB limit</p>
                      </div>
                      <StorageDonut usedMB={totalUsedMB} />
                    </div>
                  </div>

                  <button className="primary-btn" onClick={() => selectTab('files')}>
                    Go to Files & Upload
                  </button>
                </div>
            )}

            {activeTab === 'files' && (
                <div>
                  <div
                      className={`upload-box ${isDragging ? "dragging" : ""}`}
                      onDragOver={handleDragOver}
                      onDragEnter={handleDragEnter}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                      onClick={() => !uploading && inputRef.current?.click()}
                  >
                    <input ref={inputRef} type="file" style={{ display: "none" }} onChange={e => processUpload(e.target.files)} />
                    <div style={{ marginBottom: "10px" }}>
                      <IconUploadCloud />
                    </div>
                    <h3 style={{ margin: "0 0 4px", color: "#1e293b", fontSize: "15.5px" }}>
                      {uploading ? "Uploading file..." : isDragging ? "Release to drop file here!" : "Drag & drop files here"}
                    </h3>
                    <p style={{ margin: 0, color: "#64748b", fontSize: "13px" }}>
                      or <span style={{ color: "#1b66f2", fontWeight: 600 }}>browse files</span> from your computer
                    </p>
                  </div>

                  <div className="files-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: "16px" }}>
                    {files.map(f => (
                        <FileCard
                            key={f.id}
                            file={f}
                            onDelete={handleDelete}
                            onPreview={(file) => setPreviewTarget(file)}
                        />
                    ))}
                  </div>
                </div>
            )}
          </main>
        </div>

        <PreviewModal file={previewTarget} onClose={() => setPreviewTarget(null)} />
      </div>
  );
}

// ── Root App ───────────────────────────────────────────────────────────────
export default function App() {
  const [screen, setScreen] = useState("login");
  return screen === "login"
      ? <LoginScreen onLogin={() => setScreen("dashboard")} />
      : <DashboardScreen onLogout={() => setScreen("login")} />;
}