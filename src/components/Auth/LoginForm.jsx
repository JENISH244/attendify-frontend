import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import {
  TextField,
  Button,
  Box,
  Typography,
  Alert,
  InputAdornment,
  IconButton,
  CircularProgress,
  Fade,
  Collapse,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import {
  Visibility,
  VisibilityOff,
  Email,
  Lock,
  ArrowForward,
} from "@mui/icons-material";
import { useNavigate, useLocation } from "react-router-dom";
import { useLoginMutation } from "../../apiService";
import { useAuth } from "../../utils/AuthContext";
import { ToastContainer, toast } from "react-toastify";
import { useAuthImage } from "./AuthImageProvider";

// ─── Styled Components ────────────────────────────────────────────────────────

const StyledTextField = styled(TextField)(({ theme }) => ({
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
    "&:hover fieldset": {
      borderColor: "#0d9488",
    },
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
  "&:focus-within .MuiInputAdornment-root svg": {
    color: "#0d9488",
  },
  "& .MuiFormHelperText-root": {
    marginLeft: 0,
    fontSize: "0.78rem",
    color: "#ef4444",
  },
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
  boxShadow: "0 6px 20px -4px rgba(13, 148, 136, 0.45)",
  transition: "all 0.3s ease",
  "&:hover": {
    background: "linear-gradient(135deg, #0d9488 0%, #14b8a6 50%, #34d399 100%)",
    boxShadow: "0 8px 24px -4px rgba(13, 148, 136, 0.55)",
    transform: "translateY(-1px)",
  },
  "&:active": {
    transform: "translateY(0px)",
  },
  "&:disabled": {
    background: "linear-gradient(135deg, #0f766e 0%, #0d9488 100%)",
    color: "#ffffff",
    opacity: 0.75,
  },
}));

// ─── Component ────────────────────────────────────────────────────────────────

function LoginForm() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();
  const [errorMessage, setErrorMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const [loginMutation, { isLoading, error }] = useLoginMutation();
  const { login: authLogin } = useAuth();
  const bgImage = useAuthImage();

  const onSubmit = async (formData) => {
    try {
      const payload = {
        ...formData,
        deviceId: "F871D669-3D86-4D93-B883-9BFA87065A64",
      };
      const result = await loginMutation(payload).unwrap();
      if (result.responseData?.authToken) {
        authLogin(result);
      }
      if (
        result?.responseMessage === "Invalid password. Please try again." ||
        result?.responseMessage === "Invalid Credentials"
      ) {
        toast.error("Invalid email or password");
      }
    } catch (err) {
      setErrorMessage(err.data?.responseMessage || "An unexpected error occurred");
    }
  };

  useEffect(() => {
    if (error) {
      const msg = error?.data?.responseMessage || "An unexpected error occurred";
      setErrorMessage(msg);
    }
  }, [error]);

  const togglePasswordVisibility = () => setShowPassword(!showPassword);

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
      <ToastContainer position="top-right" />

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
          height: { xs: "100dvh", md: "620px" },
          display: "flex",
          borderRadius: { xs: 0, md: "24px" },
          overflow: "hidden",
          boxShadow: { xs: "none", md: "0 24px 60px -12px rgba(15,23,42,0.18), 0 8px 24px -6px rgba(0,0,0,0.08)" },
          margin: "auto",
          position: "relative",
          zIndex: 1,
        }}
      >
        {/* Left Panel – Visual */}
        <Box
          sx={{
            flex: { xs: 0, md: 1.1 },
            display: { xs: "none", md: "flex" },
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            background: bgImage
              ? `linear-gradient(160deg, rgba(15,118,110,0.80) 0%, rgba(13,148,136,0.60) 100%), url('${bgImage}') center center/cover no-repeat`
              : "linear-gradient(160deg, #0f172a 0%, #134e4a 60%, #0d9488 100%)",
            position: "relative",
            overflow: "hidden",
            padding: "48px 40px",
          }}
        >
          {/* Overlay pattern */}
          <Box
            sx={{
              position: "absolute",
              inset: 0,
              backgroundImage:
                "radial-gradient(circle at 20% 80%, rgba(52,211,153,0.15) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(13,148,136,0.20) 0%, transparent 50%)",
              pointerEvents: "none",
            }}
          />

          {/* Content */}
          <Box sx={{ position: "relative", zIndex: 1, textAlign: "center" }}>
            {/* Floating icon ring */}
            <Box
              sx={{
                width: 80,
                height: 80,
                borderRadius: "50%",
                background: "rgba(255,255,255,0.15)",
                backdropFilter: "blur(10px)",
                border: "1px solid rgba(255,255,255,0.25)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 28px",
                animation: "float 4s ease-in-out infinite",
              }}
            >
              <Box
                component="img"
                src="/logo1.png"
                alt="Attendify"
                sx={{ height: 52, width: "auto", objectFit: "contain", filter: "brightness(0) invert(1)" }}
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
              Attendify
            </Typography>
            <Typography
              variant="body1"
              sx={{
                color: "rgba(255,255,255,0.75)",
                maxWidth: 280,
                margin: "0 auto",
                lineHeight: 1.7,
                fontSize: "0.95rem",
              }}
            >
              Smart attendance management for modern teams. Track, manage, and grow effortlessly.
            </Typography>

            {/* Stats pills */}
            <Box
              sx={{
                display: "flex",
                gap: 1.5,
                mt: 4,
                justifyContent: "center",
                flexWrap: "wrap",
              }}
            >
              {["✓ Real-time Tracking", "✓ Leave Management", "✓ Smart Reports"].map((feat) => (
                <Box
                  key={feat}
                  sx={{
                    px: 2,
                    py: 0.7,
                    background: "rgba(255,255,255,0.12)",
                    backdropFilter: "blur(8px)",
                    border: "1px solid rgba(255,255,255,0.20)",
                    borderRadius: "20px",
                    color: "rgba(255,255,255,0.90)",
                    fontSize: "0.78rem",
                    fontWeight: 500,
                    whiteSpace: "nowrap",
                  }}
                >
                  {feat}
                </Box>
              ))}
            </Box>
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
            <Box sx={{ width: "100%", maxWidth: "400px", animation: "fadeInUp 0.5s ease" }}>
              {/* Logo (mobile) */}
              <Box
                sx={{
                  display: { xs: "flex", md: "none" },
                  justifyContent: "center",
                  mb: 3,
                }}
              >
                <Box
                  component="img"
                  src="/logo1.png"
                  alt="Attendify"
                  sx={{ height: 56, objectFit: "contain" }}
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
                      animation: "pulseRing 1.5s ease-out infinite",
                    }}
                  />
                  <Typography sx={{ fontSize: "0.78rem", color: "#0f766e", fontWeight: 600 }}>
                    Secure Login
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
                  Welcome back 👋
                </Typography>
                <Typography
                  variant="body2"
                  sx={{ color: "#64748b", lineHeight: 1.6 }}
                >
                  Sign in to your Attendify account to continue.
                </Typography>
              </Box>

              {/* Error Alert */}
              <Collapse in={!!errorMessage}>
                <Alert
                  severity="error"
                  sx={{
                    mb: 2.5,
                    borderRadius: "12px",
                    border: "1px solid #fecaca",
                    "& .MuiAlert-icon": { color: "#ef4444" },
                  }}
                  onClose={() => setErrorMessage("")}
                >
                  {errorMessage}
                </Alert>
              </Collapse>

              {/* Form */}
              <Box
                component="form"
                onSubmit={handleSubmit(onSubmit)}
                sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}
              >
                {/* Email */}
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
                    {...register("email", {
                      required: "Email is required",
                      pattern: {
                        value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                        message: "Invalid email address",
                      },
                    })}
                    error={!!errors.email}
                    helperText={errors.email?.message}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Email />
                        </InputAdornment>
                      ),
                    }}
                  />
                </Box>

                {/* Password */}
                <Box>
                  <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 0.75 }}>
                    <Typography
                      variant="subtitle2"
                      sx={{ color: "#374151", fontWeight: 600, fontSize: "0.85rem" }}
                    >
                      Password
                    </Typography>
                    <Typography
                      component="a"
                      href="/forgot-password"
                      variant="body2"
                      sx={{
                        color: "#0d9488",
                        fontWeight: 500,
                        fontSize: "0.82rem",
                        textDecoration: "none",
                        "&:hover": { color: "#0f766e", textDecoration: "underline" },
                        transition: "color 0.2s",
                      }}
                    >
                      Forgot password?
                    </Typography>
                  </Box>
                  <StyledTextField
                    fullWidth
                    placeholder="Enter your password"
                    type={showPassword ? "text" : "password"}
                    {...register("password", {
                      required: "Password is required",
                      minLength: {
                        value: 6,
                        message: "Password must be at least 6 characters",
                      },
                    })}
                    error={!!errors.password}
                    helperText={errors.password?.message}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Lock />
                        </InputAdornment>
                      ),
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            onClick={togglePasswordVisibility}
                            edge="end"
                            sx={{
                              color: showPassword ? "#0d9488" : "#94a3b8",
                              transition: "color 0.2s",
                              "&:hover": { color: "#0d9488" },
                            }}
                            aria-label={showPassword ? "Hide password" : "Show password"}
                          >
                            {showPassword ? <Visibility /> : <VisibilityOff />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                  />
                </Box>

                {/* Submit */}
                <SubmitButton
                  type="submit"
                  fullWidth
                  disabled={isLoading}
                  endIcon={
                    isLoading ? (
                      <CircularProgress size={18} sx={{ color: "#ffffff" }} />
                    ) : (
                      <ArrowForward />
                    )
                  }
                  sx={{ mt: 0.5, height: 50 }}
                >
                  {isLoading ? "Signing in..." : "Sign In"}
                </SubmitButton>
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

export default LoginForm;
