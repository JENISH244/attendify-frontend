import React, { useState, useEffect } from "react";
import { BrowserRouter as Router } from "react-router-dom";
import AppRoutes from "./routes";
import "./App.css";
import Navigation from "./components/Layout/Navigation";
import { AuthProvider, useAuth } from "./utils/AuthContext";
import { Box, CircularProgress } from "@mui/material";
import ErrorBoundary from "./ErrorBoundary";
import { EmployeeProvider } from "./utils/EmployeeContext";
import {
  connectSocket,
  disconnectSocket,
  isSocketConnected,
  getSocket,
} from "./utils/socketManager";
import { SnackbarProvider, useGlobalSnackbar } from "./utils/SnackbarContext";

function App() {
  return (
    <Router>
      <ErrorBoundary>
        <AuthProvider>
          <EmployeeProvider>
            <SnackbarProvider>
              <AppContent />
            </SnackbarProvider>
          </EmployeeProvider>
        </AuthProvider>
      </ErrorBoundary>
    </Router>
  );
}

// Separate this into its own component
const AppContent = () => {
  const { isLoading, isAuthenticated, user } = useAuth();
  const showSnackbar = useGlobalSnackbar();

  // Show notifications from localStorage on mount
  useEffect(() => {
    const notifications = JSON.parse(
      localStorage.getItem("leaveNotifications") || "[]"
    );
    if (notifications.length > 0) {
      // Show the latest notification
      const latest = notifications[notifications.length - 1];
      showSnackbar(
        latest.message,
        latest.status === "approved" ? "success" : "error"
      );
    }
  }, [showSnackbar]);

  useEffect(() => {
    if (isAuthenticated && user?._id) {
      connectSocket(user._id, (data) => {
        showSnackbar(
          data.message,
          data.status === "approved" ? "success" : "error"
        );
        setFaviconBadge(true); // <-- Show badge on favicon when notification received
      });
      const interval = setInterval(() => {
        if (isSocketConnected()) clearInterval(interval);
      }, 200);
    }
    return () => {
      if (isSocketConnected()) {
        disconnectSocket();
      }
    };
  }, [isAuthenticated, user, showSnackbar]);

  useEffect(() => {
    const userStr = localStorage.getItem("user");
    const user = userStr ? JSON.parse(userStr) : null;
    if (!user?._id) return;

    connectSocket(user._id);
    const socket = getSocket();
    if (!socket) return;

    // Debug: log all events
    socket.onAny((event, ...args) => {
      console.log("Socket.io: Received event:", event, args);
    });

    socket.on("birthday", (data) => {
      console.log("Socket.io: birthday event received:", data);
      showSnackbar(
        data?.message || "It's someone's birthday today!",
        "info"
      );
      setFaviconBadge(true);
    });

    socket.on("festival", (data) => {
      console.log("Socket.io: festival event received:", data);
      showSnackbar(
        data?.message || "A festival is being celebrated today!",
        "info"
      );
      setFaviconBadge(true);
    });

    socket.on("anniversary", (data) => {
      console.log("Socket.io: anniversary event received:", data);
      showSnackbar(
        data?.message || "It's someone's anniversary today!",
        "info"
      );
      setFaviconBadge(true);
    });

    socket.on("leaveApplied", (data) => {
      console.log("Socket.io: leaveApplied event received:", data);
      if (data?.message) {
        showSnackbar(data.message, "info");
        setFaviconBadge(true);
      }
    });

    socket.on("leaveStatusUpdate", (data) => {
      console.log("Socket.io: leaveStatusUpdate event received:", data);
      if (data?.message) {
        showSnackbar(
          data.message,
          data.status === "approved" ? "success" : "error"
        );
        setFaviconBadge(true);
      }
    });
    socket.on("workFromHomeApplied", (data) => {
      console.log("Socket.io: workFromHomeApplied event received:", data);
      if (data?.message) {
        showSnackbar(
          data.message,
          data.status === "approved" ? "success" : "info"
        );
        setFaviconBadge(true);
      }
    });
       socket.on("workFromHomeStatus", (data) => {
      console.log("Socket.io: workFromHomeStatus event received:", data);
      if (data?.message) {
        showSnackbar(
          data.message,
          data.status === "approved" ? "success" : "info"
        );
        setFaviconBadge(true);
      }
    });
    socket.on("punchout_correction_request", (data) => {
      console.log("Socket.io: punchout_correction_request event received:", data);
      if (data?.message) {
        showSnackbar(
          data.message,
          "warning" // Use warning for requests to admin
        );
        setFaviconBadge(true);
      }
    });

    socket.on("user_punchout_correction_status", (data) => {
      console.log("Socket.io: user_punchout_correction_status event received:", data);
      if (data?.message) {
        showSnackbar(
          data.message,
          data.type === "approved" ? "success" : "error"
        );
        setFaviconBadge(true);
      }
    });
    return () => {
      socket.off("birthday");
      socket.off("leaveApplied");
      socket.off("festival");
      socket.off("anniversary");
      socket.off("leaveStatusUpdate");
      socket.off("workFromHomeApplied");
      socket.off("workFromHomeStatus");
      socket.off("punchout_correction_request");
      socket.off("user_punchout_correction_status");
      socket.offAny();
    };
  }, [showSnackbar]);

  useEffect(() => {
    setFaviconBadge(false);
  }, []);

  return (
    <>
      {isLoading ? (
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            height: "calc(100vh - 64px)",
          }}
        >
          <CircularProgress />
        </Box>
      ) : (
        <AppRoutes />
      )}
    </>
  );
};

function setFaviconBadge(showBadge) {
  console.log("setFaviconBadge called with:", showBadge);

  const favicon = document.querySelector("link[rel~='icon']");
  if (!favicon) return;

  const size = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");

  const img = new Image();
  img.src = favicon.href;
  img.crossOrigin = "anonymous";

  img.onload = () => {
    ctx.clearRect(0, 0, size, size);
    ctx.drawImage(img, 0, 0, size, size);

    if (showBadge) {
      // Bigger red badge (bottom-right)
      const outerRadius = 7.5;
      const outerX = size - outerRadius - 2;
      const outerY = size - outerRadius - 2;

      ctx.beginPath();
      ctx.arc(outerX, outerY, outerRadius, 0, 2 * Math.PI);
      ctx.fillStyle = "#f23f42"; // Discord red
      ctx.fill();

      // Inner white dot
      const innerRadius = 3;
      ctx.beginPath();
      ctx.arc(outerX, outerY, innerRadius, 0, 2 * Math.PI);
      ctx.fillStyle = "#ffffff";
      ctx.fill();
    }

    favicon.href = canvas.toDataURL("image/png");
  };

  img.onerror = () => {
    console.error("Failed to load favicon image.");
  };
}

export default App;
