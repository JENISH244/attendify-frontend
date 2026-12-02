import React, { useState, useEffect } from "react";
import NotificationCard from "./Layout/NotificationCard";

import {
  Box,
  Typography,
  Paper,
  Grid,
  Chip,
  Stack,
  Snackbar,
  Alert,
  Button,
  IconButton,
  Tooltip,
  Card,
  CardContent,
  Avatar,
  useTheme,
} from "@mui/material";
import {
  CalendarClock,
  UserCheck,
  UserX,
  Calendar,
  AlertCircle,
  ClipboardList,
  UserMinus,
  FileX,
  CalendarX,
  ClipboardX,
  MessageSquare,
  Icon,
  Cake,
  CalendarHeart,
  Gift,
  ChevronRight,
  ChevronDown,
} from "lucide-react";
import {
  useGetDashboardInfoQuery,
  useUpdateLeaveStatusMutation,
  usePunchInMutation,
  usePunchOutMutation,
  usePendingWorkFromHomeQuery,
  useUpdateWorkFromHomeStatusMutation,
  useGetPendingPunchoutRequestsQuery,
  useUpdatePunchCorrectionStatusMutation, // Updated name
} from "../apiService";
import { CustomLoader, LoaderContainer } from "./Layout/CustomLoader";
import { ConfirmationDialog } from "./Layout/ConfirmationDialog";

import { Check, Close } from "@mui/icons-material";
import { useAuth } from "../utils/AuthContext";
import { IoMdNotifications, IoMdNotificationsOff } from "react-icons/io";
import { connectSocket, getSocket } from "../utils/socketManager";
import { useGetNotificationsByUserIdQuery } from "../API/notification";
import { useSoftDeleteNotificationMutation } from "../API/notification";
import { X } from "lucide-react"; // or use @mui/icons-material/Close

const truncateText = (text, maxLength) => {
  if (!text) return "";
  if (text.length <= maxLength) return text;
  return `${text.substring(0, maxLength)}...`;
};

function NoDataMessage({ icon: Icon, message }) {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        flex: 1,
        gap: 1,
        paddingTop: 6, // decreased from 11 to 6
      }}
    >
      <Box
        sx={{
          width: 56, // decreased from 80 to 56
          height: 56, // decreased from 80 to 56
          borderRadius: "50%",
          background: "linear-gradient(135deg, #e0e0e0 0%, #bdbdbd 100%)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          mb: 1.5, // decreased from 2 to 1.5
          opacity: 0.8,
        }}
      >
        <Icon size={24} color="#757575" /> {/* decreased from 32 to 24 */}
      </Box>
      <Typography variant="body2" color="text.secondary" align="center">
        {message}
      </Typography>
    </Box>
  );
}

function StatusChip({ status }) {
  let chipProps = { label: status, size: "small" };
  if (status === "Punch-In") {
    chipProps = {
      ...chipProps,
      sx: {
        bgcolor: "var(--successBgColor)",
        color: "var(--successTextColor)",
        fontWeight: 600,
        borderRadius: "10px", // match notification/attendance card
        px: 2,
        py: 0.5,
        fontSize: "0.95em",
        minWidth: 70,
        textAlign: "center",
        textTransform: "capitalize",
      },
    };
  } else if (status === "Punch-Out") {
    chipProps = {
      ...chipProps,
      sx: {
        bgcolor: "var(--yellowShadeBg)",
        color: "var(--yellowShadeColor)",
        fontWeight: 600,
        borderRadius: "10px",
        px: 2,
        py: 0.5,
        fontSize: "0.95em",
        minWidth: 70,
        textAlign: "center",
        textTransform: "capitalize",
      },
    };
  } else if (status === "Absent") {
    chipProps = {
      ...chipProps,
      sx: {
        bgcolor: "var(--redShadeBg)",
        color: "var(--redShadeColor)",
        fontWeight: 600,
        borderRadius: "10px",
        px: 2,
        py: 0.5,
        fontSize: "0.95em",
        minWidth: 70,
        textAlign: "center",
        textTransform: "capitalize",
      },
    };
  } else {
    chipProps = {
      ...chipProps,
      sx: {
        bgcolor: "#e5e7eb",
        color: "#191919",
        fontWeight: 600,
        borderRadius: "10px",
        px: 2,
        py: 0.5,
        fontSize: "0.95em",
        minWidth: 70,
        textAlign: "center",
        textTransform: "capitalize",
      },
    };
  }
  return <Chip {...chipProps} />;
}

function Home() {
  // Get loggedInUser from localStorage
  const loggedInUser = React.useMemo(() => {
    const userStr = localStorage.getItem("user");
    if (!userStr) return null;
    try {
      return JSON.parse(userStr);
    } catch {
      return null;
    }
  }, []);

  // Extract role and userId from loggedInUser
  const role = loggedInUser?.role;
  const userId = loggedInUser?._id;

  // Fetch notifications from API (pass userId in body for POST)
  const {
    data: dbNotifications,
    isLoading: notifLoading,
    error: notifError,
    refetch: refetchNotifications,
  } = useGetNotificationsByUserIdQuery(userId);
  console.log("userId for notifications:", userId);
  const { triggerPunch, punchEvent } = useAuth();

  const { data, isLoading, refetch } = useGetDashboardInfoQuery();

  const organizationId = loggedInUser?.organization?._id;

  const { data: pendingWfhData, isLoading: wfhLoading } =
    usePendingWorkFromHomeQuery(organizationId, {
      skip: role === "user",
    });

  const {
    data: pendingPunchoutData,
    isLoading: punchoutLoading,
    error: punchoutError,
  } = useGetPendingPunchoutRequestsQuery(undefined, {
    skip: role === "user",
  });

  const pendingLeaves = data?.responseData?.pendingLeaves || [];
  const pendingWfhRequests = pendingWfhData?.data?.requests || [];
  const pendingPunchoutRequests =
    pendingPunchoutData?.responseData?.pendingRequests?.map((p) => ({
      ...p,
      type: "punchCorrection",
      name: p.userId?.name || "User",
      correctionType: p.correctionType, // 'punch-in' or 'punch-out'
      requestedTime: p.requestedTime,
      reason: p.reason,
      status: p.status,
      id: p._id,
    })) || [];
  // Merge all pending requests (leave, wfh, punchout)
  const allPendingRequests = [
    ...pendingLeaves.map((l) => ({ ...l, type: "leave" })),
    ...pendingWfhRequests.map((w) => ({ ...w, type: "wfh" })),
    ...pendingPunchoutRequests,
  ];

  // Refetch dashboard info when punchEvent changes
  React.useEffect(() => {
    if (punchEvent > 0) {
      refetch();
    }
  }, [punchEvent, refetch]);

  const [updateLeaveStatus] = useUpdateLeaveStatusMutation();
  const [punchIn] = usePunchInMutation();
  const [punchOut] = usePunchOutMutation();
  const [softDeleteNotification] = useSoftDeleteNotificationMutation();
  const [updateWorkFromHomeStatus] = useUpdateWorkFromHomeStatusMutation();
  const [updatePunchCorrectionStatus] =
    useUpdatePunchCorrectionStatusMutation();
  const [selectedWfh, setSelectedWfh] = useState(null);
  const [selectedPunchout, setSelectedPunchout] = useState(null);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedLeave, setSelectedLeave] = useState(null);
  const [actionType, setActionType] = useState(null);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  const [loading, setLoading] = useState(false);
  const [expandedRows, setExpandedRows] = useState(new Set());

  const toggleRowExpansion = (dateKey) => {
    setExpandedRows(prev => {
      const newSet = new Set(prev);
      if (newSet.has(dateKey)) {
        newSet.delete(dateKey);
      } else {
        newSet.add(dateKey);
      }
      return newSet;
    });
  };

  // Function to parse time string to minutes
  const parseTimeToMinutes = (timeStr) => {
    if (!timeStr || timeStr === "-") return null;
    const parts = timeStr.trim().split(" ");
    if (parts.length < 2) return null;
    const [time, meridian] = parts;
    const [hhStr, mmStr] = time.split(":");
    let hh = parseInt(hhStr, 10);
    const mm = parseInt(mmStr, 10);
    if (isNaN(hh) || isNaN(mm)) return null;
    const mer = (meridian || "").toLowerCase();
    if (mer === "pm" && hh !== 12) hh += 12;
    if (mer === "am" && hh === 12) hh = 0;
    return hh * 60 + mm;
  };

  const handleLeaveAction = async (leaveId, status) => {
    setSelectedLeave(leaveId);
    setActionType(status);
    setDialogOpen(true);
  };
  const handleWfhAction = (wfhId, status) => {
    setSelectedWfh({ wfhId, status });
    setActionType(status);
    setDialogOpen(true);
  };
  const handlePunchIn = async () => {
    try {
      const result = await punchIn().unwrap();
      if (result.success) {
        triggerPunch();
      }
    } catch (e) {
      // handle error
    }
  };

  const handlePunchOut = async () => {
    try {
      const result = await punchOut().unwrap();
      if (result.success) {
        triggerPunch();
      }
    } catch (e) {
      // handle error
    }
  };

  const handleDeleteNotification = async (id) => {
    try {
      const res = await softDeleteNotification(id).unwrap();
      setSnackbar({
        open: true,
        message: res.message,
        severity: res.success ? "success" : "error",
      });
      // No need to manually refetch, RTK Query will update due to invalidatesTags
    } catch (err) {
      setSnackbar({
        open: true,
        message: err?.data?.message || "Failed to delete notification",
        severity: "error",
      });
    }
  };

  // --- Socket.IO: Real-time leave status notification for celebration ---
  useEffect(() => {
    if (loggedInUser?.userId) {
      // Connect globally and handle notifications
      connectSocket(loggedInUser.userId, (data) => {
        console.log("Socket leaveStatusUpdate received:", data);

        const leaveType = data.leaveType || "Leave";
        const dayType = data.dayType || "";
        const date = data.date
          ? new Date(data.date).toLocaleDateString("en-GB")
          : "";
        const [day, month, year] = date.split("/");
        const formattedDate = `${day}-${month}-${year}`;
        const status = data.status === "approved" ? "approved" : "rejected";
        const message = `Your ${leaveType} for ${dayType} on ${formattedDate} has been ${status}.`;

        // Log all values for debugging
        console.log("leaveType:", leaveType);
        console.log("dayType:", dayType);
        console.log("date:", date);
        console.log("formattedDate:", formattedDate);
        console.log("status:", status);
        console.log("message:", message);

        setSnackbar({
          open: true,
          message,
          severity: data.status === "approved" ? "success" : "error",
        });
        setLeaveNotificationMsg(data.message);

        // Store notification in localStorage

        if (typeof refetch === "function") refetch();
      });

      // Optionally log socket status
      const socket = getSocket();
      if (socket) {
        socket.on("connect", () => {
          console.log("Home page socket connected:", socket.id);
          socket.emit("join", loggedInUser.userId);
          console.log(
            "Home page socket join event sent for userId:",
            loggedInUser.userId
          );
        });
      }
    }

    // Do NOT disconnect here; let global logic handle it
    return () => { };
  }, [loggedInUser?.userId, refetch]);

  useEffect(() => {
    const handleStorage = (event) => {
      if (event.key === "leaveNotifications" && event.newValue) {
        const arr = JSON.parse(event.newValue);
        setLeaveNotifications(arr);
        // Do NOT remove from localStorage!
      }
    };
    window.addEventListener("storage", handleStorage);

    // Initial check
    const notifArr = localStorage.getItem("leaveNotifications");
    if (notifArr) {
      setLeaveNotifications(JSON.parse(notifArr));
      // Do NOT remove from localStorage!
    }
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  // Socket notification for admin leave request updates
  useEffect(() => {
    if (loggedInUser?._id) {
      connectSocket(loggedInUser._id, (data) => {
        setSnackbar({
          open: true,
          message: data.message,
          severity: data.status === "approved" ? "success" : "error",
        });
        // Refetch notifications from API
        if (typeof refetchNotifications === "function") refetchNotifications();
      });

      // Optionally handle socket connection events...
    }
    // No disconnect here
    return () => { };
  }, [loggedInUser?._id, refetchNotifications]);

  if (isLoading || !data) {
    return (
      <LoaderContainer>
        <CustomLoader color="#7267f0" />
      </LoaderContainer>
    );
  }

  // For user role, get values from responseData
  const userStats = {
    checkedIn: data?.responseData?.todaysWorkingHours || "-",
    onLeave: data?.responseData?.monthlyWorkingHours || "-",
    notCheckedIn: data?.responseData?.currentMonthLeaveDays ?? "-",
  };

  // For admin, keep old stats
  const adminStats = {
    checkedIn: data?.responseData?.punchIn,
    onLeave: data?.responseData?.onLeave,
    notCheckedIn: data?.responseData?.notPunchIn,
  };

  // Choose which stats to show
  const stats = role === "user" ? userStats : adminStats;

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const day = date.getDate().toString().padStart(2, "0");
    const month = (date.getMonth() + 1).toString().padStart(2, "0");
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  };

  // Add this helper at the top (if not already present)
  const formatDateDMY = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    if (isNaN(date)) return dateString;
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  };

  const handleConfirmAction = async (comment) => {
    setLoading(true);
    try {
      let response;
      if (selectedWfh) {
        // WFH action: send comment as reason
        response = await updateWorkFromHomeStatus({
          wfhId: selectedWfh.wfhId,
          status: actionType,
          reason: comment,
        }).unwrap();
        setSnackbar({
          open: true,
          message: response.message || "WFH status updated.",
          severity: "success",
        });
        setSelectedWfh(null);
        // REMOVE: if (typeof refetch === "function") refetch();
        // No manual refetch needed for WFH, RTK Query will update the list automatically
      } else if (selectedPunchout) {
        // Punchout correction approval/rejection
        response = await updatePunchCorrectionStatus({
          requestId: selectedPunchout.id,
          status: actionType,
          adminComment: comment, // match backend param name
        }).unwrap();
        setSnackbar({
          open: true,
          message:
            response?.responseMessage ||
            response?.message ||
            `Correction ${actionType}.`,
          severity: actionType === "approved" ? "success" : "error",
        });
        setSelectedPunchout(null);
        if (typeof refetch === "function") refetch();
      } else {
        // Leave action
        response = await updateLeaveStatus({
          leaveId: selectedLeave,
          status: actionType,
          comment,
        }).unwrap();

        // Show leave notification message if present
        if (
          response?.responseData?.notification?.type === "leaveStatusUpdate" &&
          response?.responseData?.notification?.message
        ) {
          setSnackbar({
            open: true,
            message: response.responseData.notification.message,
            severity: "success",
          });
        } else {
          setSnackbar({
            open: true,
            message: response.responseMessage,
            severity: "success",
          });
        }

        if (typeof refetch === "function") refetch();
      }
    } catch (error) {
      setSnackbar({
        open: true,
        message:
          error?.data?.message || error?.message || "Failed to update status",
        severity: "error",
      });
    } finally {
      setLoading(false);
      setDialogOpen(false);
      setSelectedLeave(null);
      setActionType(null);
      setSelectedWfh(null);
      setSelectedPunchout(null);
    }
  };

  const renderMonthlyAttendance = () => (
    <Box sx={{ overflow: "auto", flex: 1 }}>
      {data?.responseData?.monthlyAttendance?.length > 0 ? (
        <Stack spacing={1}>
          {(() => {
            // Group data by date and detect multiple entries
            const groupedData = data.responseData.monthlyAttendance.reduce((acc, row) => {
              const dateKey = formatDate(row.date);
              if (!acc[dateKey]) {
                acc[dateKey] = [];
              }
              acc[dateKey].push(row);
              return acc;
            }, {});

            const rows = [];
            Object.entries(groupedData).forEach(([date, entries]) => {
              const hasMultipleEntries = entries.length > 1 && entries.some(e => e.punchIn && e.punchIn !== "-");
              const isExpanded = expandedRows.has(date);
              
              if (hasMultipleEntries) {
                // Summary row for dates with multiple entries
                const firstEntry = entries[0];
                const lastEntry = entries[entries.length - 1];
                
                // Calculate total working hours by summing ALL session durations (not first-in to last-out)
                const totalMinutesForDay = entries.reduce((sum, entry) => {
                  // Check if entry has subEntries
                  if (Array.isArray(entry.subEntries) && entry.subEntries.length > 0) {
                    return sum + entry.subEntries.reduce((subSum, subEntry) => {
                      const startMin = parseTimeToMinutes(subEntry.punchIn);
                      const endMin = parseTimeToMinutes(subEntry.punchOut);
                      if (startMin !== null && endMin !== null && endMin >= startMin) {
                        return subSum + (endMin - startMin);
                      }
                      return subSum;
                    }, 0);
                  } else {
                    // Regular entry without subEntries
                    const startMin = parseTimeToMinutes(entry.punchIn);
                    const endMin = parseTimeToMinutes(entry.punchOut);
                    if (startMin !== null && endMin !== null && endMin >= startMin) {
                      return sum + (endMin - startMin);
                    }
                  }
                  return sum;
                }, 0);
                
                const computedTotalHours = totalMinutesForDay > 0
                  ? `${Math.floor(totalMinutesForDay / 60)}h ${totalMinutesForDay % 60}m`
                  : "-";
                
                rows.push(
                  <Box
                    key={date}
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      p: "10px 16px",
                      borderRadius: "10px",
                      bgcolor: "#f5f5f5",
                      minHeight: "44px",
                      color: "var(--textColor)",
                      fontWeight: 500,
                      fontSize: "0.98rem",
                      borderBottom: "1px solid #e5e7eb",
                      gap: 2,
                      "&:hover": { backgroundColor: "var(--hoverBackgroundColor, #f0f0f0)" }
                    }}
                  >
                    <Box 
                      sx={{ 
                        width: 24, 
                        display: "flex", 
                        alignItems: "center", 
                        justifyContent: "center",
                        cursor: "pointer" 
                      }}
                      onClick={() => toggleRowExpansion(date)}
                    >
                      {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                    </Box>
                    <Typography
                      variant="body2"
                      sx={{
                        minWidth: 110,
                        color: "var(--textColor)",
                        display: "flex",
                        alignItems: "center",
                      }}
                    >
                      {date}
                      {firstEntry.isWorkFromHome && (
                        <span
                          style={{
                            marginLeft: 8,
                            padding: "2px 8px",
                            backgroundColor: "var(--backgroundColor, #EFEFEF)",
                            color: "var(--textColor, #191919)",
                            borderRadius: "8px",
                            fontWeight: 600,
                            fontSize: "0.75rem",
                            display: "inline-block",
                            height: 22,
                            verticalAlign: "middle",
                          }}
                        >
                          WFH
                        </span>
                      )}
                    </Typography>
                    <Typography
                      variant="body2"
                      sx={{ minWidth: 100, color: "var(--textColor)" }}
                    >
                      In: {firstEntry.punchIn || "-"}
                    </Typography>
                    <Typography
                      variant="body2"
                      sx={{ minWidth: 100, color: "var(--textColor)" }}
                    >
                      Out: {lastEntry.punchOut || "-"}
                    </Typography>
                    <Typography
                      variant="body2"
                      sx={{ minWidth: 80, color: "var(--textColor)" }}
                    >
                      {computedTotalHours}
                    </Typography>
                  </Box>
                );

                // Detail rows (shown when expanded) - show all subEntries
                if (isExpanded) {
                  let entryIndex = 0;
                  entries.forEach((entry) => {
                    // If entry has subEntries, show each subEntry
                    if (Array.isArray(entry.subEntries) && entry.subEntries.length > 0) {
                      entry.subEntries.forEach((subEntry) => {
                        entryIndex++;
                        rows.push(
                          <Box
                            key={`${date}-detail-${entryIndex}`}
                            className="entry-hover-row"
                            sx={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              p: "8px 16px",
                              borderRadius: "8px",
                              bgcolor: "#F1F1F1",
                              minHeight: "40px",
                              color: "var(--textColor)",
                              fontWeight: 400,
                              fontSize: "0.90rem",
                              borderBottom: "1px solid #f0f0f0",
                              gap: 2,
                              "&:hover": { backgroundColor: "var(--hoverBackgroundColor, rgba(0,0,0,0.04)) !important" }
                            }}
                          >
                            <Box 
                              sx={{ 
                                width: 24, 
                                display: "flex", 
                                alignItems: "center", 
                                justifyContent: "center"
                              }}
                            >
                            </Box>
                            <Typography
                              variant="body2"
                              sx={{
                                minWidth: 110,
                                color: "text.secondary",
                                fontSize: "0.875rem",
                                display: "flex",
                                alignItems: "center",
                                pl: 6
                              }}
                            >
                              Entry {entryIndex}
                            </Typography>
                            <Typography
                              variant="body2"
                              sx={{ minWidth: 100, color: "var(--textColor)", fontSize: "0.875rem", fontWeight: 500 }}
                            >
                              {subEntry.punchIn || "-"}
                            </Typography>
                            <Typography
                              variant="body2"
                              sx={{ minWidth: 100, color: "var(--textColor)", fontSize: "0.875rem", fontWeight: 500 }}
                            >
                              {subEntry.punchOut || "-"}
                            </Typography>
                            <Typography
                              variant="body2"
                              sx={{ minWidth: 80, color: "var(--textColor)", fontSize: "0.875rem" }}
                            >
                              {(() => {
                                if (!subEntry.punchIn || !subEntry.punchOut || subEntry.punchOut === "-") return "-";
                                const startMin = parseTimeToMinutes(subEntry.punchIn);
                                const endMin = parseTimeToMinutes(subEntry.punchOut);
                                if (startMin === null || endMin === null || endMin < startMin) return "-";
                                const totalMinutes = endMin - startMin;
                                const hours = Math.floor(totalMinutes / 60);
                                const minutes = totalMinutes % 60;
                                return `${hours}h ${minutes}m`;
                              })()}
                            </Typography>
                          </Box>
                        );
                      });
                    } else {
                      // Regular entry without subEntries
                      entryIndex++;
                      rows.push(
                        <Box
                          key={`${date}-detail-${entryIndex}`}
                          className="entry-hover-row"
                          sx={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            p: "8px 16px",
                            borderRadius: "8px",
                            bgcolor: "#F1F1F1",
                            minHeight: "40px",
                            color: "var(--textColor)",
                            fontWeight: 400,
                            fontSize: "0.90rem",
                            borderBottom: "1px solid #f0f0f0",
                            gap: 2,
                            "&:hover": { backgroundColor: "var(--hoverBackgroundColor, rgba(0,0,0,0.04)) !important" }
                          }}
                        >
                          <Box 
                            sx={{ 
                              width: 24, 
                              display: "flex", 
                              alignItems: "center", 
                              justifyContent: "center"
                            }}
                          >
                          </Box>
                          <Typography
                            variant="body2"
                            sx={{
                              minWidth: 110,
                              color: "text.secondary",
                              fontSize: "0.875rem",
                              display: "flex",
                              alignItems: "center",
                              pl: 6
                            }}
                          >
                            Entry {entryIndex}
                          </Typography>
                          <Typography
                            variant="body2"
                            sx={{ minWidth: 100, color: "var(--textColor)", fontSize: "0.875rem", fontWeight: 500 }}
                          >
                            {entry.punchIn || "-"}
                          </Typography>
                          <Typography
                            variant="body2"
                            sx={{ minWidth: 100, color: "var(--textColor)", fontSize: "0.875rem", fontWeight: 500 }}
                          >
                            {entry.punchOut || "-"}
                          </Typography>
                          <Typography
                            variant="body2"
                            sx={{ minWidth: 80, color: "var(--textColor)", fontSize: "0.875rem" }}
                          >
                            {(() => {
                              if (!entry.punchIn || !entry.punchOut || entry.punchOut === "-") return "-";
                              const startMin = parseTimeToMinutes(entry.punchIn);
                              const endMin = parseTimeToMinutes(entry.punchOut);
                              if (startMin === null || endMin === null || endMin < startMin) return "-";
                              const totalMinutes = endMin - startMin;
                              const hours = Math.floor(totalMinutes / 60);
                              const minutes = totalMinutes % 60;
                              return `${hours}h ${minutes}m`;
                            })()}
                          </Typography>
                        </Box>
                      );
                    }
                  });
                }
              } else {
                // Single entry row (no expand button)
                const row = entries[0];
                rows.push(
                  <Box
                    key={date}
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      p: "10px 16px",
                      borderRadius: "10px",
                      bgcolor: "#f5f5f5",
                      minHeight: "44px",
                      color: "var(--textColor)",
                      fontWeight: 500,
                      fontSize: "0.98rem",
                      borderBottom: "1px solid #e5e7eb",
                      gap: 2,
                    }}
                  >
                    <Box 
                      sx={{ 
                        width: 24, 
                        display: "flex", 
                        alignItems: "center", 
                        justifyContent: "center"
                      }}
                    >
                    </Box>
                    <Typography
                      variant="body2"
                      sx={{
                        minWidth: 110,
                        color: "var(--textColor)",
                        display: "flex",
                        alignItems: "center",
                      }}
                    >
                      {date}
                      {row.isWorkFromHome && (
                        <span
                          style={{
                            marginLeft: 8,
                            padding: "2px 8px",
                            backgroundColor: "var(--backgroundColor, #EFEFEF)",
                            color: "var(--textColor, #191919)",
                            borderRadius: "8px",
                            fontWeight: 600,
                            fontSize: "0.75rem",
                            display: "inline-block",
                            height: 22,
                            verticalAlign: "middle",
                          }}
                        >
                          WFH
                        </span>
                      )}
                    </Typography>
                    <Typography
                      variant="body2"
                      sx={{ minWidth: 100, color: "var(--textColor)", fontWeight: 500 }}
                    >
                      {row.punchIn || "-"}
                    </Typography>
                    <Typography
                      variant="body2"
                      sx={{ minWidth: 100, color: "var(--textColor)", fontWeight: 500 }}
                    >
                      {row.punchOut || "-"}
                    </Typography>
                    <Typography
                      variant="body2"
                      sx={{ minWidth: 80, color: "var(--textColor)" }}
                    >
                      {row.workingHours}
                    </Typography>
                  </Box>
                );
              }
            });

            return rows;
          })()}
        </Stack>
      ) : (
        <NoDataMessage
          icon={UserMinus}
          message="No monthly attendance records available"
        />
      )}
    </Box>
  );

  // Helper for user monthly leaves
  const renderMonthlyLeaves = () => (
    <Box sx={{ overflow: "auto", flex: 1 }}>
      {data?.responseData?.leaves?.length > 0 ? (
        <Stack spacing={2}>
          {data.responseData.leaves.map((leave, idx) => (
            <Box
              key={idx}
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                p: 2,
                bgcolor: "#f5f5f5",
                borderRadius: 1,
                "&:hover": { bgcolor: "#eeeeee" },
              }}
            >
              <Typography variant="body2">{leave.leaveType}</Typography>
              <Typography variant="body2">
                {formatDate(leave.startDate)}
                {leave.endDate && leave.endDate !== leave.startDate
                  ? ` - ${formatDate(leave.endDate)}`
                  : ""}
              </Typography>
              <Typography variant="body2">{leave.status}</Typography>
            </Box>
          ))}
        </Stack>
      ) : (
        <NoDataMessage
          icon={FileX}
          message="No leaves recorded for this month"
        />
      )}
    </Box>
  );

  // Update the renderYearlyLeaves function for better styling
  const renderYearlyLeaves = () => (
    <Box sx={{ overflow: "auto", flex: 1, p: 1 }}>
      {data?.responseData?.yearlyLeaves?.length > 0 ? (
        <Stack spacing={1.2}>
          {data.responseData.yearlyLeaves.map((leave, idx) => (
            <Box
              key={leave.id || idx}
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                p: "10px 16px",
                bgcolor: "#ffffff",
                borderRadius: "10px",
                minHeight: "44px",
                border: "1px solid #e5e7eb",
                boxShadow: "0 1px 2px rgba(0,0,0,0.05)",
                transition: "all 0.2s ease",
                "&:hover": {
                  backgroundColor: "#f9fafb",
                  borderColor: "#d1d5db",
                  boxShadow: "0 2px 6px rgba(0,0,0,0.08)",
                },
                gap: 2,
              }}
            >
              <Box sx={{ minWidth: 110 }}>
                <Typography
                  variant="body2"
                  sx={{ fontWeight: 600, color: "#111827" }}
                >
                  {leave.leaveType}
                </Typography>
                <Typography
                  variant="caption"
                  sx={{ color: "#64748b", fontSize: "12px" }}
                >
                  {leave.startDate === leave.endDate
                    ? formatDate(leave.startDate)
                    : `${formatDate(leave.startDate)} - ${formatDate(
                      leave.endDate
                    )}`}
                </Typography>
              </Box>

              <StatusBadge status={leave.status?.toLowerCase()}>
                {leave.status?.toLowerCase()}
              </StatusBadge>
            </Box>
          ))}
        </Stack>
      ) : (
        <NoDataMessage
          icon={FileX}
          message="No leaves recorded for this year"
        />
      )}
    </Box>
  );

  const renderPendingLeaveRequests = () => (
    <Box sx={{ overflow: "auto", flex: 1, p: 1 }}>
      {allPendingRequests.length > 0 ? (
        <Stack spacing={2}>
          {allPendingRequests.map((req, index) => (
            <Paper
              key={req._id || req.id || index}
              elevation={0}
              sx={{
                p: 2,
                backgroundColor: "#ffffff",
                border: "1px solid #e5e7eb",
                borderRadius: 2,
                boxShadow: "0 1px 2px rgba(0,0,0,0.05)",
                transition: "all 0.3s ease",
                "&:hover": {
                  backgroundColor: "#f9fafb",
                  borderColor: "#d1d5db",
                  boxShadow: "0 2px 6px rgba(0,0,0,0.06)",
                },
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  gap: 2,
                }}
              >
                {/* Left content column */}
                <Box
                  sx={{
                    flex: 1,
                    display: "flex",
                    flexDirection: "column",
                    gap: 1,
                  }}
                >
                  {/* Name and Type */}
                  <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                    <Typography
                      sx={{
                        fontWeight: 600,
                        fontSize: "14px",
                        color: "#111827",
                      }}
                    >
                      {req.name || req.userName || req.userId?.name || "User"}
                    </Typography>
                    <Chip
                      label={
                        req.type === "wfh"
                          ? "Work From Home"
                          : req.type === "punchCorrection"
                            ? req.correctionType === "punch-in"
                              ? "Punch-In Correction"
                              : "Punch-Out Correction"
                            : req.leaveType
                      }
                      size="small"
                      color={
                        req.type === "wfh"
                          ? "secondary"
                          : req.type === "punchCorrection"
                            ? req.correctionType === "punch-in"
                              ? "info"
                              : "warning"
                            : "primary"
                      }
                      variant="outlined"
                      sx={{ fontSize: "12px", height: 22 }}
                    />
                  </Box>

                  {/* Date or Time */}
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <Calendar size={14} />
                    <Typography sx={{ fontSize: "13px", color: "#6b7280" }}>
                      {req.type === "punchCorrection"
                        ? `Requested Time: ${req.requestedTime}`
                        : req.startDate === req.endDate
                          ? formatDateDMY(req.startDate)
                          : `${formatDateDMY(req.startDate)} - ${formatDateDMY(
                            req.endDate
                          )}`}
                    </Typography>
                  </Box>

                  {/* Reason (if provided) */}
                  {req.reason && (
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <MessageSquare size={14} />
                      <Tooltip title={req.reason} arrow placement="top">
                        <Typography sx={{ fontSize: "13px", color: "#6b7280" }}>
                          {truncateText(req.reason, 15)}
                        </Typography>
                      </Tooltip>
                    </Box>
                  )}
                </Box>

                {/* Action buttons */}
                <Box sx={{ display: "flex", gap: 1 }}>
                  <IconButton
                    size="small"
                    onClick={() => {
                      if (req.type === "wfh") {
                        handleWfhAction(req._id, "approved");
                      } else if (req.type === "punchCorrection") {
                        setSelectedPunchout(req);
                        setActionType("approved");
                        setDialogOpen(true);
                      } else {
                        handleLeaveAction(req.id, "approved");
                      }
                    }}
                    sx={{
                      color: "success.main",
                      height: "32px",
                      width: "32px",
                      borderRadius: "50%",
                      border: "1px solid",
                      borderColor: "success.main",
                      "&:hover": {
                        bgcolor: "success.main",
                        color: "#ffffff",
                      },
                    }}
                  >
                    <Check fontSize="small" />
                  </IconButton>
                  <IconButton
                    size="small"
                    onClick={() => {
                      if (req.type === "wfh") {
                        handleWfhAction(req._id, "rejected");
                      } else if (req.type === "punchout") {
                        setSelectedPunchout(req);
                        setActionType("rejected");
                        setDialogOpen(true);
                      } else {
                        handleLeaveAction(req.id, "rejected");
                      }
                    }}
                    sx={{
                      color: "error.main",
                      height: "32px",
                      width: "32px",
                      borderRadius: "50%",
                      border: "1px solid",
                      borderColor: "error.main",
                      "&:hover": {
                        bgcolor: "error.light",
                        color: "#ffffff",
                      },
                    }}
                  >
                    <Close fontSize="small" />
                  </IconButton>
                </Box>
              </Box>
            </Paper>
          ))}
        </Stack>
      ) : (
        <NoDataMessage
          icon={ClipboardX}
          message="No pending leave, WFH, or punch-out requests available"
        />
      )}
    </Box>
  );

  // Add userName for display
  const userName = loggedInUser?.userName || data?.responseData?.userName || "";


  return (
    <Box
      sx={{
        pt: "2rem",
        width: "100%", // Use viewport width to ensure full width
      }}
    >
      {/* Header with name on right */}

      <Grid container spacing={3} mb={3} sx={{ width: "100%", mx: "-12px"}}>
        {/* First Card - Teal gradient */}
        <Grid item xs={12} sm={6} md={4} sx={{ pl: 0 }}>
          <Paper
            sx={{
              p: 2.5,
              background: "linear-gradient(135deg, #0f766e 0%, #0d9488 60%, #14b8a6 100%)",
              color: "white",
              borderRadius: "16px",
              boxShadow: "0 8px 24px -4px rgba(13,148,136,0.35)",
              position: "relative",
              overflow: "hidden",
              "&::before": {
                content: '""',
                position: "absolute",
                top: -20,
                right: -20,
                width: 100,
                height: 100,
                borderRadius: "50%",
                background: "rgba(255,255,255,0.08)",
              },
            }}
          >
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <Box>
                <Typography variant="h3" fontWeight="800" sx={{ color: "white", letterSpacing: "-1px" }}>
                  {stats.checkedIn}
                </Typography>
                <Typography sx={{ color: "rgba(255,255,255,0.85)", fontSize: "0.9rem", fontWeight: 500 }}>
                  {role === "user" ? "Today's Working Hours" : "Checked In"}
                </Typography>
              </Box>
              <Box sx={{ background: "rgba(255,255,255,0.15)", borderRadius: "14px", p: 1.5 }}>
                <UserCheck size={36} color="#fff" />
              </Box>
            </Box>
          </Paper>
        </Grid>

        {/* Second Card - Amber */}
        <Grid item xs={12} sm={6} md={4}>
          <Paper
            sx={{
              p: 2.5,
              background: "linear-gradient(135deg, #b45309 0%, #d97706 60%, #f59e0b 100%)",
              color: "white",
              borderRadius: "16px",
              boxShadow: "0 8px 24px -4px rgba(245,158,11,0.30)",
              position: "relative",
              overflow: "hidden",
              "&::before": {
                content: '""',
                position: "absolute",
                top: -20,
                right: -20,
                width: 100,
                height: 100,
                borderRadius: "50%",
                background: "rgba(255,255,255,0.08)",
              },
            }}
          >
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <Box>
                <Typography variant="h3" fontWeight="800" sx={{ color: "white", letterSpacing: "-1px" }}>
                  {stats.onLeave}
                </Typography>
                <Typography sx={{ color: "rgba(255,255,255,0.85)", fontSize: "0.9rem", fontWeight: 500 }}>
                  {role === "user" ? "Monthly Working Hours" : "On Leave"}
                </Typography>
              </Box>
              <Box sx={{ background: "rgba(255,255,255,0.15)", borderRadius: "14px", p: 1.5 }}>
                <UserX size={36} color="#fff" />
              </Box>
            </Box>
          </Paper>
        </Grid>

        {/* Third Card - Red */}
        <Grid item xs={12} sm={6} md={4} sx={{ pr: 0 }}>
          <Paper
            elevation={0}
            sx={{
              p: 2.5,
              background: "linear-gradient(135deg, #b91c1c 0%, #dc2626 60%, #ef4444 100%)",
              color: "white",
              borderRadius: "16px",
              boxShadow: "0 8px 24px -4px rgba(239,68,68,0.30)",
              position: "relative",
              overflow: "hidden",
              "&::before": {
                content: '""',
                position: "absolute",
                top: -20,
                right: -20,
                width: 100,
                height: 100,
                borderRadius: "50%",
                background: "rgba(255,255,255,0.08)",
              },
            }}
          >
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <Box>
                <Typography variant="h3" fontWeight="800" sx={{ color: "white", letterSpacing: "-1px" }}>
                  {stats.notCheckedIn}
                </Typography>
                <Typography sx={{ color: "rgba(255,255,255,0.85)", fontSize: "0.9rem", fontWeight: 500 }}>
                  {role === "user" ? "Current Month Leave Days" : "Not Checked In"}
                </Typography>
              </Box>
              <Box sx={{ background: "rgba(255,255,255,0.15)", borderRadius: "14px", p: 1.5 }}>
                <AlertCircle size={36} color="#fff" />
              </Box>
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* Celebrations Container - Only for users, full width */}
      {role === "user" && (
        <Paper
          elevation={0}
          sx={{
            p: 0,
            // pr: 3,
            bgcolor: "transparent",
            borderRadius: 3,
            width: "100%",
            mb: 3,
            overflow: "hidden",
          }}
        >
          <Box
            sx={{
              background: "white",
              p: 3,
              borderRadius: "12px 12px 0 0",
              pb: 1,

            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
              <Box
                sx={{
                  width: 40,
                  height: 40,
                  borderRadius: "50%",
                  background: "rgba(255,255,255,0.2)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <IoMdNotifications size={22} color="black" />
              </Box>
              <Typography
                variant="h5"
                sx={{
                  fontWeight: 700,
                  color: "black",
                  fontSize: "1.2rem",
                  lineHeight: 1,
                  mb: 0,
                }}
              >
                Notifications
              </Typography>
            </Box>
          </Box>

          {/* Scrollable Content */}
          <Box
            sx={{
              height: "280px",
              overflow: "auto",
              p: 3,
              bgcolor: "#ffffff",
              borderRadius: "0 0 12px 12px",
              border: "1px solid #e5e7eb",
              borderTop: "none",
              pt: 1,
            }}
          >
            <Stack spacing={1}>
              {notifLoading ? (
                <Typography>Loading notifications...</Typography>
              ) : notifError ? (
                <Typography color="error">
                  Failed to load notifications
                </Typography>
              ) : Array.isArray(dbNotifications?.notifications) &&
                dbNotifications.notifications.length > 0 ? (
                dbNotifications.notifications.map((notif, idx) => (
                  <Box
                    key={notif._id || idx}
                    sx={{ display: "flex", alignItems: "center" }}
                  >
                    <NotificationCard
                      message={notif.message}
                      status={notif.status}
                      refType={notif.refType}
                      type={notif.type}
                    />
                    <IconButton
                      size="small"
                      onClick={() => handleDeleteNotification(notif._id)}
                      sx={{ ml: 1 }}
                      aria-label="Delete notification"
                    >
                      <X size={18} />
                    </IconButton>
                  </Box>
                ))
              ) : (
                <NoDataMessage
                  icon={IoMdNotificationsOff}
                  message="No notifications at the moment."
                />
              )}
              {/* REMOVED: FestivalEventCard, EmployeeEventCard for birthday/anniversary */}
            </Stack>
          </Box>
        </Paper>
      )}

      {/* Second Row - Attendance/Leaves */}
      <Grid container spacing={3} mb={3} sx={{ width: "100%", mx: "-12px"}}>
        {/* Attendance Card */}
        <Grid item xs={12} md={8} sx={{ pl: 0 }}>
          <Paper
            elevation={0}
            sx={{
              p: 3,
              bgcolor: "white",
              borderRadius: 2,
              height: "385px",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 2,
                mb: 2,
                pb: 2,
              }}
            >
              <CalendarClock size={24} style={{ color: "var(--textColor)" }} />
              <Typography
                variant="h5"
                fontWeight="bold"
                color="var(--textColor)"
                sx={{ fontSize: 22 }}
              >
                {role === "user" ? "Monthly Attendance" : "Today's Attendance"}
              </Typography>
            </Box>
            <Box sx={{ flex: 1, overflow: "auto", pr: 1 }}>
              {role === "user" ? (
                renderMonthlyAttendance()
              ) : data?.responseData?.todaysAttendance?.length > 0 ? (
                <Stack spacing={2}>
                  {data.responseData.todaysAttendance.map((employee, index) => (
                    <Box
                      key={index}
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        p: "10px 16px",
                        bgcolor: "#f5f5f5",
                        borderRadius: "10px",
                        minHeight: "44px",
                        borderBottom: "1px solid #e5e7eb",
                        fontWeight: 500,
                        color: "var(--textColor)",
                        fontSize: "0.98rem",
                        gap: 2,
                      }}
                    >
                      <Typography
                        variant="body2"
                        sx={{ fontWeight: 600, color: "var(--textColor)" }}
                      >
                        {employee.name}
                        {employee.isWorkFromHome && (
                          <span
                            style={{
                              marginLeft: 8,
                              padding: "2px 8px",
                              backgroundColor: "var(--backgroundColor, #EFEFEF)",
                              color: "var(--textColor, #191919)",
                              borderRadius: "8px",
                              fontWeight: 600,
                              fontSize: "0.75rem",
                              display: "inline-block",
                              height: 22,
                              verticalAlign: "middle",
                            }}
                          >
                          RW
                          </span>
                        )}
                      </Typography>
                      <Box
                        sx={{ display: "flex", alignItems: "center", gap: 2 }}
                      >
                        {employee.time && (
                          <Typography variant="body2" color="text.secondary">
                            {employee.time}
                          </Typography>
                        )}
                        <StatusChip status={employee.status} />
                      </Box>
                    </Box>
                  ))}
                </Stack>
              ) : (
                <NoDataMessage
                  icon={UserMinus}
                  message="No attendance records available for today"
                />
              )}
            </Box>
          </Paper>
        </Grid>

        {/* Leaves Card */}
        <Grid item xs={12} md={4} sx={{ pr: 0 }}>
          <Paper
            elevation={0}
            sx={{
              p: 3,
              bgcolor: "white",
              height: "385px",
              borderRadius: 2,
              display: "flex",
              flexDirection: "column",
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 3 }}>
              <UserX size={24} style={{ color: "var(--textColor)" }} />
              <Typography
                variant="h6"
                fontWeight="bold"
                color="var(--textColor)"
                sx={{ fontSize: 22 }}
              >
                {role === "user" ? "Yearly Leaves" : "Today's Leaves"}
              </Typography>
            </Box>
            <Box sx={{ overflow: "hidden", flex: 1 }}>
              <Box sx={{ height: "100%", overflow: "auto", pr: 1 }}>
                {role === "user" ? (
                  renderYearlyLeaves()
                ) : data?.responseData?.todaysLeaves?.length > 0 ? (
                  <Stack spacing={2}>
                    {data?.responseData?.todaysLeaves?.map((leave, index) => (
                      <Box
                        key={index}
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          p: "10px 16px",
                          bgcolor: "#f5f5f5",
                          borderRadius: "10px",
                          minHeight: "44px",
                          borderBottom: "1px solid #e5e7eb",
                          fontWeight: 500,
                          color: "var(--textColor)",
                          fontSize: "0.98rem",
                          gap: 2,
                        }}
                      >
                        <Box sx={{ minWidth: 110 }}>
                          <Typography
                            variant="body2"
                            sx={{ fontWeight: 600, color: "var(--textColor)" }}
                          >
                            {leave.name}
                          </Typography>
                          <Typography
                            variant="caption"
                            sx={{ color: "#64748b" }}
                          >
                            {leave.halfDay || "Full-day"}
                          </Typography>
                        </Box>
                        <Chip
                          label={leave.leaveType}
                          size="small"
                          color="primary"
                          variant="outlined"
                          sx={{
                            fontWeight: 600,
                            borderRadius: 2,
                            fontSize: "0.95em",
                            ml: 2,
                            minWidth: 70,
                            textAlign: "center",
                            textTransform: "capitalize",
                          }}
                        />
                      </Box>
                    ))}
                  </Stack>
                ) : (
                  <NoDataMessage
                    icon={FileX}
                    message="No leaves recorded for today"
                  />
                )}
              </Box>
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* Third Row - Only for admin */}
      {role === "admin" && (
        <Grid container spacing={3} sx={{ width: "100%", mx: "-12px"}}>
          {/* Upcoming Leaves Card */}
          <Grid item xs={12} md={6} sx={{ pl: 0 }}>
            <Paper
              elevation={0}
              sx={{
                p: 3,
                bgcolor: "white",
                height: "400px",
                borderRadius: 2,
                display: "flex",
                flexDirection: "column",
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 3 }}>
                <Calendar size={24} style={{ color: "var(--textColor)" }} />
                <Typography
                  variant="h6"
                  fontWeight="bold"
                  color="var(--textColor)"
                  sx={{ fontSize: 22 }}
                >
                  Upcoming Approved Leaves
                </Typography>
              </Box>
              <Box sx={{ overflow: "auto", flex: 1 }}>
                {data?.responseData?.upcomingLeaves?.length > 0 ? (
                  <Stack spacing={2}>
                    {data.responseData.upcomingLeaves.map((leave, index) => (
                      <Box
                        key={index}
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          p: "10px 16px",
                          bgcolor: "#f5f5f5",
                          borderRadius: "10px",
                          minHeight: "44px",
                          borderBottom: "1px solid #e5e7eb",
                          fontWeight: 500,
                          color: "var(--textColor)",
                          fontSize: "0.98rem",
                          gap: 2,
                        }}
                      >
                        <Box sx={{ minWidth: 110 }}>
                          <Typography
                            variant="body2"
                            sx={{ fontWeight: 600, color: "var(--textColor)" }}
                          >
                            {leave.name}
                          </Typography>
                          <Typography
                            variant="caption"
                            sx={{ color: "#64748b" }}
                          >
                            {leave.startDate === leave.endDate
                              ? formatDate(leave.startDate)
                              : `${formatDate(leave.startDate)} - ${formatDate(
                                leave.endDate
                              )}`}
                          </Typography>
                        </Box>
                        <Chip
                          label={leave.leaveType}
                          size="small"
                          color="primary"
                          variant="outlined"
                          sx={{
                            fontWeight: 600,
                            borderRadius: 2,
                            fontSize: "0.95em",
                            ml: 2,
                            minWidth: 70,
                            textAlign: "center",
                            textTransform: "capitalize",
                          }}
                        />
                      </Box>
                    ))}
                  </Stack>
                ) : (
                  <NoDataMessage
                    icon={CalendarX}
                    message="No upcoming leaves scheduled"
                  />
                )}
              </Box>
            </Paper>
          </Grid>

          {/* Pending Leave Requests Card */}
          <Grid item xs={12} md={6}>
            <Paper
              elevation={0}
              sx={{
                p: 3,
                bgcolor: "white",
                height: "400px",
                borderRadius: 2,
                display: "flex",
                flexDirection: "column",
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 3 }}>
                <ClipboardList size={24} color="var(--textColor)" />
                <Typography
                  variant="h6"
                  fontWeight="bold"
                  color="var(--textColor)"
                  sx={{ fontSize: 22 }}
                >
                  Pending Requests
                </Typography>
              </Box>
              <Box sx={{ overflow: "auto", flex: 1 }}>
                {pendingLeaves.length > 0 ||
                  pendingWfhRequests.length > 0 ||
                  pendingPunchoutRequests.length > 0 ? (
                  renderPendingLeaveRequests()
                ) : (
                  <NoDataMessage
                    icon={ClipboardX}
                    message="No pending  requests available"
                  />
                )}
              </Box>
            </Paper>
          </Grid>
        </Grid>
      )}

      <ConfirmationDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onConfirm={handleConfirmAction}
        title=""
        message=""
        confirmText={actionType === "approved" ? "Approve" : "Reject"}
        actionType={actionType}
        loading={loading}
        reqType={
          selectedWfh
            ? "wfh"
            : selectedPunchout
              ? "punchout"
              : selectedLeave
                ? "leave"
                : ""
        }
        date={
          selectedWfh?.date
            ? formatDateDMY(selectedWfh.date)
            : selectedPunchout?.createdAt
              ? formatDateDMY(selectedPunchout.createdAt)
              : allPendingRequests.find((r) => r.id === selectedLeave)?.startDate
                ? formatDateDMY(
                  allPendingRequests.find((r) => r.id === selectedLeave)
                    ?.startDate
                )
                : ""
        }
        requestedTime={selectedPunchout?.requestedTime}
        userName={
          selectedWfh?.userName ||
          selectedPunchout?.name ||
          allPendingRequests.find((r) => r.id === selectedLeave)?.name
        }
      />

      <Snackbar
        open={snackbar.open}
        autoHideDuration={2000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          severity={snackbar.severity}
          onClose={() => setSnackbar({ ...snackbar, open: false })}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}

export default Home;

// Add this styled component near the top (with other styled components)
const StatusBadge = ({ status }) => (
  <Box
    sx={{
      padding: "6px 12px",
      borderRadius: 20,
      fontWeight: 500,
      display: "inline-block",
      backgroundColor:
        status === "approved"
          ? "var(--successBgColor)"
          : status === "rejected"
            ? "var(--redShadeBg)"
            : status === "pending"
              ? "var(--yellowShadeBg)"
              : "rgba(13, 148, 136, 0.1)",
      color:
        status === "approved"
          ? "var(--successTextColor)"
          : status === "rejected"
            ? "var(--redShadeColor)"
            : status === "pending"
              ? "var(--yellowShadeColor)"
              : "var(--primary, #0d9488)",
      textTransform: "lowercase",
      fontSize: "0.95em",
      minWidth: 70,
      textAlign: "center",
    }}
  >
    {status}
  </Box>
);
