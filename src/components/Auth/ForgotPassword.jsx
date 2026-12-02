import React, { useState, useEffect } from "react";
import {
  TextField,
  Button,
  Box,
  Typography,
  Alert,
  InputAdornment,
  Fade,
  Collapse,
  CircularProgress,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import { Email, Lock, ArrowForward, ArrowBack } from "@mui/icons-material";
import { useNavigate, useLocation } from "react-router-dom";
import { useForgotPasswordMutation, useResetPasswordMutation } from "../../apiService";
import { useAuthImage } from "./AuthImageProvider";

// ─── Styled Components ────────────────────────────────────────────────────────

const StyledTextField = styled(TextField)(() => ({
  marginBottom: 0,
  "& .MuiOutlinedInput-root": {
    borderRadius: "12px",
    backgroundColor: "#f8fafc",
    color: "#0f172a",
    transition: "all 0.25s ease",
    height: "48px",
    "& input": {
      height: "48px",
      boxSizing: "border-box",
      padding: "0 14px",
      fontSize: "0.95rem",
    },
    "& fieldset": {
      borderWidth: "1.5px",
      borderColor: "#e2e8f0",
      transition: "border-color 0.25s ease",
    },
    "&:hover fieldset": { borderColor: "#0d9488" },
    "&.Mui-focused": {
      backgroundColor: "#f0fdfa",
      "& fieldset": {
        borderColor: "#0d9488",
        borderWidth: "2px",
        boxShadow: "0 0 0 3px rgba(13,148,136,0.10)",
      },
    },
  },
  "& .MuiInputAdornment-root svg": {
    color: "#94a3b8",
    fontSize: "1.2rem",
    transition: "color 0.25s ease",
  },
  "&:focus-within .MuiInputAdornment-root svg": { color: "#0d9488" },
  "& .MuiFormHelperText-root": { marginLeft: 0, fontSize: "0.78rem", color: "#ef4444" },
}));

const SubmitButton = styled(Button)(() => ({
  borderRadius: "12px",
  padding: "13px 24px",
  textTransform: "none",
  fontSize: "0.97rem",
  fontWeight: 600,
  letterSpacing: "0.3px",
  background: "linear-gradient(135deg, #0f766e 0%, #0d9488 50%, #14b8a6 100%)",
  color: "#fff",
  boxShadow: "0 6px 20px -4px rgba(13,148,136,0.45)",
  transition: "all 0.3s ease",
  "&:hover": {
    background: "linear-gradient(135deg, #0d9488 0%, #14b8a6 50%, #34d399 100%)",
    boxShadow: "0 8px 24px -4px rgba(13,148,136,0.55)",
    transform: "translateY(-1px)",
  },
  "&:disabled": {
    background: "linear-gradient(135deg, #0f766e 0%, #0d9488 100%)",
    color: "#ffffff",
    opacity: 0.75,
  },
}));

// ─── Component ────────────────────────────────────────────────────────────────

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [forgotPassword, { isLoading: isRequesting }] = useForgotPasswordMutation();
  const [resetPassword, { isLoading: isResetting }] = useResetPasswordMutation();
  const navigate = useNavigate();
  const location = useLocation();
  const bgImage = useAuthImage();

  const params = new URLSearchParams(location.search);
  const token = params.get("token");

  const handleRequestReset = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");
    try {
      const res = await forgotPassword({ email }).unwrap();
      setSuccessMessage(res?.message || "Password reset link sent to your email.");
    } catch (err) {
      setErrorMessage(
        err?.data?.message || err?.error || "Failed to send reset link. Please try again."
      );
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");
    if (newPassword !== confirmPassword) {
      setErrorMessage("Passwords do not match.");
      return;
    }
    try {
      const res = await resetPassword({ token, newPassword }).unwrap();
      setSuccessMessage(res?.message || "Password has been reset successfully!");
      if (res?.success && res?.statusCode === 200) {
        setTimeout(() => navigate("/"), 1500);
      }
    } catch (err) {
      setErrorMessage(
        err?.data?.message || err?.error || "Failed to reset password. Please try again."
      );
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100dvh",
        width: "100vw",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #f0fdfa 0%, #f8fafc 50%, #ecfdf5 100%)",
        overflow: "hidden",
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
      }}
    >
      {/* Decorative blobs */}
      <Box
        sx={{
          position: "absolute",
          top: -120,
          right: -120,
          width: 400,
          height: 400,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(13,148,136,0.12) 0%, transparent 70%)",
          pointerEvents: "none",
        }}
      />
      <Box
        sx={{
          position: "absolute",
          bottom: -100,
          left: -100,
          width: 350,
          height: 350,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(16,185,129,0.10) 0%, transparent 70%)",
          pointerEvents: "none",
        }}
      />

      {/* Main Card */}
      <Box
        sx={{
          width: { xs: "100%", md: "1080px" },
          maxWidth: "100vw",
          height: { xs: "100dvh", md: "580px" },
          display: "flex",
          borderRadius: { xs: 0, md: "24px" },
          overflow: "hidden",
          boxShadow: { xs: "none", md: "0 24px 60px -12px rgba(15,23,42,0.18)" },
          margin: "auto",
          position: "relative",
          zIndex: 1,
        }}
      >
        {/* Left Panel */}
        <Box
          sx={{
            flex: { xs: 0, md: 1.1 },
            display: { xs: "none", md: "flex" },
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            background: bgImage
              ? `linear-gradient(160deg, rgba(15,118,110,0.85) 0%, rgba(13,148,136,0.65) 100%), url('${bgImage}') center center/cover no-repeat`
              : "linear-gradient(160deg, #0f172a 0%, #134e4a 60%, #0d9488 100%)",
            position: "relative",
            overflow: "hidden",
            padding: "48px 40px",
          }}
        >
          <Box
            sx={{
              position: "absolute",
              inset: 0,
              backgroundImage:
                "radial-gradient(circle at 20% 80%, rgba(52,211,153,0.15) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(13,148,136,0.20) 0%, transparent 50%)",
              pointerEvents: "none",
            }}
          />
          <Box sx={{ position: "relative", zIndex: 1, textAlign: "center" }}>
            <Box
              sx={{
                width: 72,
                height: 72,
                borderRadius: "50%",
                background: "rgba(255,255,255,0.15)",
                backdropFilter: "blur(10px)",
                border: "1px solid rgba(255,255,255,0.25)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 24px",
                animation: "float 4s ease-in-out infinite",
              }}
            >
              <Box
                component="img"
                src="/logo1.png"
                alt="Attendify"
                sx={{
                  height: 46,
                  width: "auto",
                  objectFit: "contain",
                  filter: "brightness(0) invert(1)",
                }}
              />
            </Box>
            <Typography
              variant="h4"
              sx={{
                fontWeight: 800,
                color: "#ffffff",
                letterSpacing: "-0.5px",
                mb: 1.5,
                fontFamily: "'Plus Jakarta Sans', sans-serif",
              }}
            >
              {token ? "Reset Password" : "Account Recovery"}
            </Typography>
            <Typography
              variant="body1"
              sx={{ color: "rgba(255,255,255,0.75)", maxWidth: 260, margin: "0 auto", lineHeight: 1.7, fontSize: "0.93rem" }}
            >
              {token
                ? "Create a strong new password for your account."
                : "We'll help you get back into your account securely."}
            </Typography>
          </Box>
        </Box>

        {/* Right Panel – Form */}
        <Box
          sx={{
            flex: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "#ffffff",
            p: { xs: 3, sm: 4, md: 5 },
            overflow: "auto",
          }}
        >
          <Fade in timeout={700}>
            <Box sx={{ width: "100%", maxWidth: "400px" }}>
              {/* Logo (mobile) */}
              <Box sx={{ display: { xs: "flex", md: "none" }, justifyContent: "center", mb: 3 }}>
                <Box
                  component="img"
                  src="/logo1.png"
                  alt="Attendify"
                  sx={{ height: 52, objectFit: "contain" }}
                />
              </Box>

              {/* Header */}
              <Box sx={{ mb: 3.5 }}>
                <Box
                  sx={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 1,
                    px: 1.5,
                    py: 0.5,
                    background: "linear-gradient(135deg, #f0fdfa, #ccfbf1)",
                    borderRadius: "20px",
                    border: "1px solid #99f6e4",
                    mb: 2,
                  }}
                >
                  <Box
                    sx={{
                      width: 7,
                      height: 7,
                      borderRadius: "50%",
                      background: "#0d9488",
                    }}
                  />
                  <Typography sx={{ fontSize: "0.78rem", color: "#0f766e", fontWeight: 600 }}>
                    {token ? "Reset Password" : "Password Recovery"}
                  </Typography>
                </Box>

                <Typography
                  variant="h5"
                  sx={{
                    fontWeight: 800,
                    color: "#0f172a",
                    letterSpacing: "-0.3px",
                    mb: 0.5,
                    fontFamily: "'Plus Jakarta Sans', sans-serif",
                  }}
                >
                  {token ? "Create new password" : "Forgot your password?"}
                </Typography>
                <Typography variant="body2" sx={{ color: "#64748b", lineHeight: 1.6 }}>
                  {token
                    ? "Enter your new password below to regain access."
                    : "Enter your email address and we'll send you a reset link."}
                </Typography>
              </Box>

              {/* Alerts */}
              <Collapse in={!!errorMessage}>
                <Alert
                  severity="error"
                  sx={{ mb: 2.5, borderRadius: "12px", border: "1px solid #fecaca" }}
                  onClose={() => setErrorMessage("")}
                >
                  {errorMessage}
                </Alert>
              </Collapse>
              <Collapse in={!!successMessage}>
                <Alert
                  severity="success"
                  sx={{ mb: 2.5, borderRadius: "12px", border: "1px solid #a7f3d0" }}
                  onClose={() => setSuccessMessage("")}
                >
                  {successMessage}
                </Alert>
              </Collapse>

              {/* Form */}
              <Box
                component="form"
                onSubmit={token ? handleResetPassword : handleRequestReset}
                sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}
              >
                {!token ? (
                  <Box>
                    <Typography
                      variant="subtitle2"
                      sx={{ color: "#374151", fontWeight: 600, mb: 0.75, fontSize: "0.85rem" }}
                    >
                      Email address
                    </Typography>
                    <StyledTextField
                      fullWidth
                      placeholder="you@company.com"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <Email />
                          </InputAdornment>
                        ),
                      }}
                      required
                    />
                  </Box>
                ) : (
                  <>
                    <Box>
                      <Typography
                        variant="subtitle2"
                        sx={{ color: "#374151", fontWeight: 600, mb: 0.75, fontSize: "0.85rem" }}
                      >
                        New Password
                      </Typography>
                      <StyledTextField
                        fullWidth
                        placeholder="At least 6 characters"
                        type="password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        InputProps={{
                          startAdornment: (
                            <InputAdornment position="start">
                              <Lock />
                            </InputAdornment>
                          ),
                        }}
                        required
                      />
                    </Box>
                    <Box>
                      <Typography
                        variant="subtitle2"
                        sx={{ color: "#374151", fontWeight: 600, mb: 0.75, fontSize: "0.85rem" }}
                      >
                        Confirm Password
                      </Typography>
                      <StyledTextField
                        fullWidth
                        placeholder="Repeat your password"
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        InputProps={{
                          startAdornment: (
                            <InputAdornment position="start">
                              <Lock />
                            </InputAdornment>
                          ),
                        }}
                        required
                      />
                    </Box>
                  </>
                )}

                <SubmitButton
                  type="submit"
                  fullWidth
                  disabled={isRequesting || isResetting}
                  endIcon={
                    isRequesting || isResetting ? (
                      <CircularProgress size={18} sx={{ color: "#ffffff" }} />
                    ) : (
                      <ArrowForward />
                    )
                  }
                  sx={{ mt: 0.5, height: 50 }}
                >
                  {token
                    ? isResetting ? "Resetting..." : "Reset Password"
                    : isRequesting ? "Sending..." : "Send Reset Link"}
                </SubmitButton>

                {/* Back to login */}
                <Box sx={{ display: "flex", justifyContent: "center" }}>
                  <Typography
                    component="a"
                    href="/"
                    variant="body2"
                    sx={{
                      color: "#0d9488",
                      fontWeight: 500,
                      fontSize: "0.85rem",
                      textDecoration: "none",
                      display: "flex",
                      alignItems: "center",
                      gap: 0.5,
                      "&:hover": { color: "#0f766e", textDecoration: "underline" },
                      transition: "color 0.2s",
                    }}
                  >
                    <ArrowBack sx={{ fontSize: 16 }} />
                    Back to Sign In
                  </Typography>
                </Box>
              </Box>

              {/* Footer */}
              <Box sx={{ mt: 4, pt: 3, borderTop: "1px solid #f1f5f9", textAlign: "center" }}>
                <Typography variant="body2" sx={{ color: "#94a3b8", fontSize: "0.78rem" }}>
                  © {new Date().getFullYear()} Attendify · All rights reserved
                </Typography>
              </Box>
            </Box>
          </Fade>
        </Box>
      </Box>
    </Box>
  );
}

export default ForgotPassword;