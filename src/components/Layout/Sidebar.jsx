import React, { useState, useEffect, useMemo } from "react";
import Box from "@mui/material/Box";
import Drawer from "@mui/material/Drawer";
import CssBaseline from "@mui/material/CssBaseline";
import DeleteDialogBox from "../DeleteDialogBox";
import { Laptop } from "lucide-react";
import List from "@mui/material/List";
import { ChevronLeft } from "lucide-react";
import Typography from "@mui/material/Typography";
import Divider from "@mui/material/Divider";
import ListItem from "@mui/material/ListItem";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Skeleton from "@mui/material/Skeleton";
import { useCallback } from "react";
import { styled, useTheme, useMediaQuery, alpha } from "@mui/material";
import IconButton from "@mui/material/IconButton";
import MenuIcon from "@mui/icons-material/Menu";
import CloseIcon from "@mui/icons-material/Close";
import BusinessOutlinedIcon from "@mui/icons-material/BusinessOutlined";
import BusinessIcon from "@mui/icons-material/Business";
import Tooltip from "@mui/material/Tooltip";
import { FaRegUserCircle } from "react-icons/fa";
import { FaLocationDot } from "react-icons/fa6";
import { MdLogout } from "react-icons/md";
import { ChevronRight } from "lucide-react";
import { FaListCheck } from "react-icons/fa6";

import HomeOutlinedIcon from "@mui/icons-material/HomeOutlined";
import HomeIcon from "@mui/icons-material/Home";
import CalendarMonthOutlinedIcon from "@mui/icons-material/CalendarMonthOutlined";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import EventBusyOutlinedIcon from "@mui/icons-material/EventBusyOutlined";
import EventBusyIcon from "@mui/icons-material/EventBusy";
import PersonOutlineOutlinedIcon from "@mui/icons-material/PersonOutlineOutlined";
import PersonIcon from "@mui/icons-material/Person";
import SettingsOutlinedIcon from "@mui/icons-material/SettingsOutlined";
import HelpOutlineIcon from "@mui/icons-material/HelpOutline";
import { useAuth } from "../../utils/AuthContext";
import { useGetOrganizationFeaturesQuery } from "../../API/organization";
import { useSetLocationMutation, useGetLocationQuery } from "../../apiService";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Grid,
  Button,
  CircularProgress,
  Alert,
  Snackbar,
} from "@mui/material";
import { AddLocation } from "@mui/icons-material";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import DescriptionIcon from "@mui/icons-material/Description";
import { IoCloudUploadOutline, IoDocumentAttachSharp } from "react-icons/io5";

// 1. First, update the menuItems array structure:
const menuItems = [
  {
    label: "Dashboard",
    path: "/dashboard",
    icon: HomeOutlinedIcon,
    activeIcon: HomeIcon,
  },
  {
    label: "Attendance",
    icon: CalendarMonthOutlinedIcon,
    activeIcon: CalendarMonthIcon,
    subItems: [
      {
        label: "Attendance Logs",
        path: "/attendance",
        icon: FaListCheck,
        activeIcon: FaListCheck,
      },
      {
        label: "Remote Work",
        path: "/work-from-home",
        icon: Laptop,
        activeIcon: Laptop,
      }
    ]
  },
  {
    path: "/leave",
    label: "Leave", 
    icon: EventBusyOutlinedIcon,
    activeIcon: EventBusyIcon,
  },
  {
    path: "/user-list",
    label: "Users",
    icon: PersonOutlineOutlinedIcon,
    activeIcon: PersonIcon,
  },
  {
    path: "/upload-documents",
    label: "Upload Document",
    icon: DescriptionOutlinedIcon,
    activeIcon: DescriptionIcon,
  },
  {
    path: "/organization",
    label: "Organization",
    icon: BusinessOutlinedIcon,
    activeIcon: BusinessIcon,
  },
  {
    path: "/org-user-list",
    label: "Org User List",
    icon: PersonOutlineOutlinedIcon,
    activeIcon: PersonIcon,
  },
];

const DrawerHeader = styled("div")(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  padding: theme.spacing(0, 1.5),
  ...theme.mixins.toolbar,
  justifyContent: "space-between",
  minHeight: "68px !important",
  backgroundColor: "#0f172a",
  borderBottom: "1px solid rgba(255,255,255,0.06)",
  color: "#f1f5f9",
  transition: "all 0.3s ease-in-out",
  [theme.breakpoints.down("md")]: {
    padding: theme.spacing(0, 1),
    minHeight: "58px !important",
  },
}));

const LogoWrapper = styled(Box)(({ theme, collapsed }) => ({
  display: "flex",
  alignItems: "center",
  justifyContent: collapsed ? "center" : "flex-start",
  padding: theme.spacing(0.5, 0),
  cursor: "pointer",
  transition: "all 0.2s ease-in-out",
  flex: 1,
  overflow: "hidden",
  borderRadius: 8,
  "&:hover": { opacity: 0.85 },
  [theme.breakpoints.down("md")]: { padding: theme.spacing(0.5, 0) },
}));

const StyledListItemButton = styled(ListItemButton)(
  ({ isactive, collapsed }) => ({
    margin: "3px 8px",
    padding: collapsed ? "10px 8px" : "10px 14px",
    borderRadius: "10px",
    transition: "all 0.22s ease",
    position: "relative",
    overflow: "hidden",
    backgroundColor: isactive === "true" ? "rgba(13,148,136,0.18)" : "transparent",
    display: "flex",
    justifyContent: collapsed ? "center" : "flex-start",
    width: "calc(100% - 16px)",
    border: isactive === "true" ? "1px solid rgba(13,148,136,0.25)" : "1px solid transparent",
    "&:hover": {
      backgroundColor: isactive === "true" ? "rgba(13,148,136,0.22)" : "rgba(255,255,255,0.06)",
    },
  })
);

const StyledListItemIcon = styled(ListItemIcon)(({ isactive, collapsed }) => ({
  minWidth: collapsed ? 0 : 40,
  display: "flex",
  justifyContent: "center",
  margin: collapsed ? "0 auto" : "0",
  "& .MuiSvgIcon-root, & svg": {
    fontSize: "1.25rem",
    transition: "color 0.2s ease",
    color: isactive === "true" ? "#2dd4bf" : "#64748b",
  },
}));

const StyledBottomListItemIcon = styled(ListItemIcon)(() => ({
  minWidth: 0,
  display: "flex",
  justifyContent: "center",
  margin: "0",
  "& .MuiSvgIcon-root, & svg": {
    fontSize: "1.2rem",
    transition: "color 0.2s ease",
    color: "#64748b",
  },
}));

const StyledListItemText = styled(ListItemText)(({ isactive }) => ({
  margin: 0,
  paddingLeft: 4,
  "& .MuiTypography-root": {
    fontSize: "0.9rem",
    fontWeight: isactive === "true" ? 600 : 400,
    letterSpacing: 0.1,
    color: isactive === "true" ? "#ccfbf1" : "#94a3b8",
  },
}));

const styles = {
  drawer: {
    flexShrink: 0,
    "& .MuiDrawer-paper": {
      boxSizing: "border-box",
      padding: "8px",
      display: "flex",
      flexDirection: "column",
      justifyContent: "space-between",
      borderRight: "1px solid #1e293b",
      boxShadow: "4px 0 24px rgba(0,0,0,0.20)",
      background: "#0f172a",
      color: "#94a3b8",
      overflowX: "hidden",
      transition: "width 300ms cubic-bezier(0.4, 0, 0.2, 1)",
    },
  },
  mobileMenuContainer: {
    display: "none",
    "@media (max-width: 898px)": {
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      position: "fixed",
      top: 12,
      left: 12,
      zIndex: 1300,
      width: 40,
      height: 40,
      backgroundColor: "#0f172a",
      borderRadius: "50%",
      boxShadow: "0 4px 12px rgba(0,0,0,0.25)",
      transition: "all 0.3s ease",
      "&:hover": {
        transform: "scale(1.05)",
        boxShadow: "0 6px 16px rgba(0,0,0,0.30)",
      },
    },
  },
  mobileMenuButton: {
    color: "#94a3b8",
    padding: "6px",
    "&:hover": { backgroundColor: "rgba(255,255,255,0.06)" },
  },
  mobileToolbar: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "16px 8px",
    "@media (min-width: 898px)": { justifyContent: "center" },
  },
  closeButton: {
    display: "none",
    "@media (max-width: 898px)": {
      display: "flex",
      color: "#94a3b8",
      padding: "8px",
      marginRight: "4px",
      "&:hover": { backgroundColor: "rgba(13,148,136,0.12)" },
    },
  },
  mobileDrawer: {
    "@media (max-width: 898px)": {
      "& .MuiDrawer-paper": {
        width: "280px",
        maxWidth: "80vw",
        padding: "12px",
      },
    },
  },
};

// 1. First, import MenuItem with an alias to avoid conflicts
import { MenuItem as MuiMenuItem } from "@mui/material";
import LocationModal from "./LocationModal";


// 2. Fix the MenuItem component definition by accepting collapsed as a prop with default value
const MenuItem = React.memo(
  ({
    item,
    isActive,
    isParentActive,
    onClick,
    collapsed = false,
    navigate,
    openParent,
    setOpenParent,
  }) => {
    // Only open if this parent is the open one
    const open = openParent === item.label;

    const handleMainClick = (e) => {
      if (item.subItems) {
        // Toggle open/close for this parent
        setOpenParent && setOpenParent(open ? null : item.label);
        if (item.subItems.length > 0 && item.subItems[0].path) {
          onClick && onClick();
          navigate(item.subItems[0].path);
        }
      } else {
        // Only close parent if this is a main menu item (not a subItem)
        setOpenParent && setOpenParent(null);
        onClick && onClick();
      }
    };

    // Determine if this item should be active
    const active = isActive(item.path) || isParentActive;

    return (
      <>
        <ListItem disablePadding sx={{ mb: 0.3, px: 0.5 }}>
          <StyledListItemButton
            component={item.subItems ? "div" : Link}
            to={item.subItems ? undefined : item.path}
            onClick={handleMainClick}
            isactive={active ? "true" : "false"}
            collapsed={collapsed ? "true" : "false"}
          >
            <StyledListItemIcon
              isactive={active ? "true" : "false"}
              collapsed={collapsed ? "true" : "false"}
            >
              {item.icon &&
                (active
                  ? React.createElement(item.activeIcon, { color: "#2dd4bf" })
                  : React.createElement(item.icon, { color: "#64748b" }))}
            </StyledListItemIcon>
            {!collapsed && (
              <>
                <StyledListItemText
                  primary={item.label}
                  isactive={active ? "true" : "false"}
                  sx={{ ml: 1 }}
                />
                {item.subItems && (
                  <ChevronRight
                    style={{
                      transform: open ? "rotate(90deg)" : "none",
                      transition: "transform 0.3s",
                      cursor: "pointer",
                      color: "#64748b",
                    }}
                  />
                )}
              </>
            )}
          </StyledListItemButton>
        </ListItem>

        {item.subItems && open && !collapsed && (
          <Box sx={{ pl: 3, pr: 1, mt: 0.5, mb: 0.5 }}>
            {item.subItems.map((subItem) => (
              <MenuItem
                key={subItem.path}
                item={subItem}
                isActive={isActive}
                onClick={onClick}
                collapsed={collapsed}
                navigate={navigate}
                // Do NOT pass openParent or setOpenParent to subItems
              />
            ))}
          </Box>
        )}
      </>
    );
  }
);

export default function Sidebar({ drawerWidth = 260, openParent, setOpenParent }) {
  const [locationModal, setLocationModal] = useState(false);
  const [locationFormData, setLocationFormData] = useState({
    longitude: "",
    latitude: "",
    radius: "",
    address: "",
    punchOutHour: "",
    punchOutMinute: "",
    punchOutPeriod: "PM",
    missingPunchOutHour: "",
    missingPunchOutMinute: "",
    missingPunchOutPeriod: "PM",
  });
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "info",
  });
  const [collapsed, setCollapsed] = useState(false);
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);
// const [openParent, setOpenParent] = useState(null);
  const location = useLocation();
  const [loading, setLoading] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery("(max-width:768px)");

  useEffect(() => {
    // Simulate loading state for a smoother transition
    const timer = setTimeout(() => {
      setLoading(false);
    }, 600);
    return () => clearTimeout(timer);
  }, []);

  const isActive = useCallback(
    (path) => {
      return location.pathname === path;
    },
    [location.pathname]
  );

  const isParentActive = useCallback(
    (item) => {
      return item.subItems &&
        item.subItems.some((sub) => isActive(sub.path));
    },
    [isActive]
  );

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleMenuItemClick = () => {
    if (isMobile) {
      setMobileOpen(false);
    }
  };
  const renderSkeletons = useMemo(
    () =>
      Array.from(new Array(6)).map((_, index) => (
        <ListItem key={index} disablePadding sx={{ mb: 1 }}>
          <StyledListItemButton>
            <StyledListItemIcon>
              <Skeleton variant="circular" width={28} height={28} />
            </StyledListItemIcon>
            <StyledListItemText
              primary={<Skeleton variant="text" width={150} height={24} />}
            />
          </StyledListItemButton>
        </ListItem>
      )),
    []
  );

  // Get logged-in user from localStorage
  const loggedInUser = useMemo(() => {
    try {
      const user = localStorage.getItem("user");
      return user ? JSON.parse(user) : null;
    } catch (e) {
      return null;
    }
  }, []);

  // Skip the features API call for super-admin users
  const isSuperAdmin = loggedInUser?.role === "super-admin";
  const { data: featuresData } = useGetOrganizationFeaturesQuery(
    loggedInUser?.organization?._id,
    { skip: isSuperAdmin } // Skip API call for super-admin
  );
  // console.log(featuresData)

  // Get organization name
  const organizationName = useMemo(() => {
    return loggedInUser?.organization?.name || "Attendify";
  }, [loggedInUser]);

  // Remove Notification from menuItems for all roles
  const filteredMenuItems = useMemo(() => {
    let roleBasedItems = [];

    // Find the Upload Document menu item
    const uploadDocumentItem = menuItems.find((item) => item.label === "Upload Document");

    if (loggedInUser?.role === "user") {
      roleBasedItems = menuItems.filter(
        (item) =>
          item.label === "Users" ||
          item.label === "Dashboard" ||
          item.label === "Attendance" ||
          item.label === "Leave" ||
          item.label === "Remote Work"
      );
    } else if (loggedInUser?.role === "super-admin") {
      // Only show Organization and Org User List menu for super-admin
      roleBasedItems = menuItems.filter(
        (item) =>
          item.label === "Organization" || item.label === "Org User List"
      );
    } else {
      // For admin/hr, allow "Users" and other admin features
      roleBasedItems = menuItems.filter(
        (item) =>
          item.label !== "Organization" &&
          item.label !== "Notification" &&
          item.label !== "Org User List" &&
          item.label !== "Upload Document" // Remove "Upload Document" from main menu
      );
    }

    // Then apply API feature-based filtering if the feature data is available
    if (featuresData?.responseData && featuresData.responseData.length > 0) {
      const featureNames = featuresData.responseData.map((feature) =>
        feature.name.toLowerCase()
      );
      return roleBasedItems.filter((item) =>
        featureNames.includes(item.label.toLowerCase())
      );
    }

    if (
      featuresData &&
      (!featuresData.responseData || featuresData.responseData.length === 0)
    ) {
      return [
        {
          path: "/dashboard",
          label: "No Features Available",
          icon: HelpOutlineIcon,
          activeIcon: HelpOutlineIcon,
        },
      ];
    }

    return roleBasedItems;
  }, [loggedInUser, featuresData]);

  const renderMenuItems = useMemo(
    () =>
      filteredMenuItems.map((item) => (
        <MenuItem
          key={item.path}
          item={item}
          isActive={isActive}
          isParentActive={isParentActive(item)}
          onClick={handleMenuItemClick}
          collapsed={collapsed}
          navigate={navigate}
          openParent={openParent}
          setOpenParent={setOpenParent}
        />
      )),
    [filteredMenuItems, isActive, handleMenuItemClick]
  );

  // Add styled bottom actions
  const BottomActionsWrapper = styled(Box)(({ theme }) => ({
    width: "100%",
    padding: theme.spacing(0.5),
    marginTop: "auto",
    display: "flex",
    flexDirection: "column",
    borderTop: "1px solid rgba(255,255,255,0.06)",
    paddingTop: theme.spacing(1.5),
    background: "transparent",
  }));

const SideBySideActions = styled(Box)(({ theme, collapsed, isuser }) => ({
  display: "flex",
  flexDirection: collapsed ? "column" : "row",
  gap: theme.spacing(1),
  marginBottom: theme.spacing(1.5),
  justifyContent: collapsed ? "center" : "space-between",
  "& > *": {
    flex: isuser === "true" && !collapsed ? 1 : "0 0 30%",
  },
}));

  const StyledBottomListItemButton = styled(ListItemButton)(() => ({
    flex: 1,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: "10px",
    background: "rgba(255,255,255,0.05)",
    border: "1px solid rgba(255,255,255,0.08)",
    color: "#64748b",
    fontWeight: 500,
    fontSize: "1rem",
    minHeight: 44,
    transition: "all 0.2s ease",
    "&:hover": {
      background: "rgba(13,148,136,0.14)",
      border: "1px solid rgba(13,148,136,0.25)",
      color: "#2dd4bf",
      "& svg": { color: "#2dd4bf !important" },
    },
    padding: "0 8px",
  }));

  const StyledLogoutButton = styled(ListItemButton)(() => ({
    width: "100%",
    marginTop: "4px",
    borderRadius: "10px",
    background: "rgba(239,68,68,0.08)",
    color: "#f87171",
    fontWeight: 600,
    border: "1px solid rgba(239,68,68,0.15)",
    minHeight: 44,
    justifyContent: "center",
    transition: "all 0.2s ease",
    "&:hover": {
      background: "rgba(239,68,68,0.15)",
      color: "#fca5a5",
    },
  }));

  const { logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  // Location modal handlers
  const handleLocationModalOpen = () => {
    setLocationModal(true);
  };

  const handleLocationModalClose = () => {
    setLocationModal(false);
    // Don't clear form data if location data exists - let it remain pre-filled for next opening
    if (!locationData?.data?.allowedLatitude) {
      setLocationFormData({
        longitude: "",
        latitude: "",
        radius: "",
        address: "",
        punchOutHour: "",
        punchOutMinute: "",
        punchOutPeriod: "PM",
        missingPunchOutHour: "",
        missingPunchOutMinute: "",
        missingPunchOutPeriod: "PM",
      });
    }
  };

  const handleLocationFormChange = (e) => {
    const { name, value } = e.target;
    if (
      [
        "punchOutHour",
        "punchOutMinute",
        "punchOutPeriod",
        "missingPunchOutHour",
        "missingPunchOutMinute",
        "missingPunchOutPeriod",
      ].includes(name)
    ) {
      setLocationFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    } else if (name === "address") {
      setLocationFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    } else {
      const numericValue = value.replace(/[^0-9.-]/g, "");
      setLocationFormData((prev) => ({
        ...prev,
        [name]: numericValue,
      }));
    }
  };

  const handleLocationFormSave = async () => {
    // Validate form data
    if (
      !locationFormData.longitude ||
      !locationFormData.latitude ||
      !locationFormData.radius
    ) {
      setSnackbar({
        open: true,
        message: "Please fill in longitude, latitude, and radius fields",
        severity: "error",
      });
      return;
    }

    // Combine punch out time from dropdowns
    let punchOutTime = "";
    if (
      locationFormData.punchOutHour &&
      locationFormData.punchOutMinute &&
      locationFormData.punchOutPeriod
    ) {
      punchOutTime = `${locationFormData.punchOutHour}:${locationFormData.punchOutMinute} ${locationFormData.punchOutPeriod}`;
    }

    // Combine missing punch out time from dropdowns
    let missingPunchOutTime = "";
    if (
      locationFormData.missingPunchOutHour &&
      locationFormData.missingPunchOutMinute &&
      locationFormData.missingPunchOutPeriod
    ) {
      missingPunchOutTime = `${locationFormData.missingPunchOutHour}:${locationFormData.missingPunchOutMinute} ${locationFormData.missingPunchOutPeriod}`;
    }

    try {
      const response = await setLocationMutation({
        allowedLatitude: parseFloat(locationFormData.latitude),
        allowedLongitude: parseFloat(locationFormData.longitude),
        allowedRadius: parseFloat(locationFormData.radius),
        address: locationFormData.address || "",
        punchOutTime: punchOutTime,
        missingPunchOutTime: missingPunchOutTime,
      }).unwrap();

      setSnackbar({
        open: true,
        message: response?.message || "Location saved successfully!",
        severity: "success",
      });

      handleLocationModalClose();
    } catch (error) {
      setSnackbar({
        open: true,
        message: error?.data?.message || "Failed to save location",
        severity: "error",
      });
    }
  };

  const handleSnackbarClose = (event, reason) => {
    if (reason === "clickaway") {
      return;
    }
    setSnackbar({ ...snackbar, open: false });
  };

  // Get the current user's role to determine if they can set location
  const isAdminRole =
    loggedInUser?.role === "admin" || loggedInUser?.role === "hr";
  const { data: locationData, isLoading: isLocationLoading } =
    useGetLocationQuery(undefined, {
      skip: !isAdminRole, // Only fetch for admin/hr users
    });

  // Add this useEffect to pre-fill form data
  useEffect(() => {
    // Only set form data if locationData.data has all three required values and they are numbers
    if (
      locationData?.data &&
      typeof locationData.data.allowedLatitude === "number" &&
      typeof locationData.data.allowedLongitude === "number" &&
      typeof locationData.data.allowedRadius === "number"
    ) {
      // Parse punchOutHour
      let punchOutHour = "",
        punchOutMinute = "",
        punchOutPeriod = "PM";
      if (locationData.data.punchOutTime) {
        const [time, per] = locationData.data.punchOutTime.split(" ");
        [punchOutHour, punchOutMinute] = time.split(":");
        punchOutPeriod = per || "PM";
      }
      // Parse missingPunchOutHour
      let missingPunchOutHour = "",
        missingPunchOutMinute = "",
        missingPunchOutPeriod = "PM";
      if (locationData.data.missingPunchOutTime) {
        const [time, per] = locationData.data.missingPunchOutTime.split(" ");
        [missingPunchOutHour, missingPunchOutMinute] = time.split(":");
        missingPunchOutPeriod = per || "PM";
      }
      setLocationFormData({
        latitude: locationData.data.allowedLatitude.toString(),
        longitude: locationData.data.allowedLongitude.toString(),
        radius: locationData.data.allowedRadius.toString(),
        address: locationData.data.address || "",
        punchOutHour,
        punchOutMinute,
        punchOutPeriod,
        missingPunchOutHour,
        missingPunchOutMinute,
        missingPunchOutPeriod,
      });
    }
  }, [locationData]);

  // Add this for the API call
  const [setLocationMutation, { isLoading: isSettingLocation }] =
    useSetLocationMutation();

  // Update the existing drawerContent to include collapse functionality
  const drawerContent = (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        justifyContent: "space-between",
      }}
    >
      <Box>
        <DrawerHeader>
          <LogoWrapper
            collapsed={collapsed}
            onClick={() => {
              navigate("/dashboard");
              if (isMobile) setMobileOpen(false);
            }}
          >
            {collapsed ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', width: '100%' }}>
                <Box
                  sx={{
                    width: 42,
                    height: 42,
                    borderRadius: "12px",
                    background: "#ffffff",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    boxShadow: "0 4px 14px rgba(0, 0, 0, 0.25)",
                    overflow: "hidden",
                    p: "4px",
                    transition: "transform 0.2s ease",
                    "&:hover": { transform: "scale(1.05)" },
                  }}
                >
                  <img
                    src="/logo1.png"
                    alt="Attendify"
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "contain",
                      display: "block",
                      transform: "scale(1.25) translateY(1px)",
                    }}
                  />
                </Box>
              </Box>
            ) : (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, ml: 0.5 }}>
                <Box
                  sx={{
                    width: 42,
                    height: 42,
                    borderRadius: "12px",
                    background: "#ffffff",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    boxShadow: "0 4px 14px rgba(0, 0, 0, 0.25)",
                    overflow: "hidden",
                    p: "4px",
                    flexShrink: 0,
                    transition: "transform 0.2s ease",
                    "&:hover": { transform: "scale(1.05)" },
                  }}
                >
                  <img
                    src="/logo1.png"
                    alt="Attendify"
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "contain",
                      display: "block",
                      transform: "scale(1.25) translateY(1px)",
                    }}
                  />
                </Box>
                <Box sx={{ display: "flex", flexDirection: "column" }}>
                  <Typography
                    sx={{
                      fontWeight: 800,
                      fontSize: "1.3rem",
                      letterSpacing: "-0.4px",
                      color: "#ffffff",
                      fontFamily: '"Plus Jakarta Sans", "Inter", sans-serif',
                      lineHeight: 1.15,
                    }}
                  >
                    Attend<span style={{ color: "#2dd4bf" }}>ify</span>
                  </Typography>
                  <Typography
                    sx={{
                      fontSize: "0.68rem",
                      fontWeight: 600,
                      color: "#94a3b8",
                      letterSpacing: "0.8px",
                      textTransform: "uppercase",
                      lineHeight: 1,
                      mt: "2px",
                    }}
                  >
                    Smart Attendance
                  </Typography>
                </Box>
              </Box>
            )}
          </LogoWrapper>

          <IconButton
            onClick={() => {
              if (isMobile) {
                setMobileOpen(false);
              } else {
                setCollapsed(!collapsed);
              }
            }}
            sx={{
              color: "#64748b",
              transition: "all 0.3s ease-in-out",
              transform: isMobile
                ? "none"
                : collapsed
                ? "rotate(180deg)"
                : "rotate(0deg)",
              "&:hover": {
                color: "#2dd4bf",
                backgroundColor: "rgba(13,148,136,0.12)",
              },
            }}
            aria-label={
              isMobile
                ? "close menu"
                : collapsed
                ? "expand menu"
                : "collapse menu"
            }
          >
            {isMobile ? (
              <ChevronLeft />
            ) : collapsed ? (
              <MenuIcon />
            ) : (
              <ChevronLeft />
            )}
          </IconButton>
        </DrawerHeader>

        <Divider sx={{ mb: 2, borderColor: "rgba(255,255,255,0.06)" }} />

        {/* Main Navigation */}
        <List sx={{ px: 0.5, mt: 1 }}>
          {loading
            ? renderSkeletons
            : filteredMenuItems.map((item) => (
                <MenuItem
                  key={item.path}
                  item={item}
                  isActive={isActive}
                  isParentActive={isParentActive(item)}
                  onClick={handleMenuItemClick}
                  collapsed={collapsed}
                  navigate={navigate}
                  openParent={openParent}
                  setOpenParent={setOpenParent}
                />
              ))}
        </List>
      </Box>

      <BottomActionsWrapper>
        <SideBySideActions collapsed={collapsed} isuser={loggedInUser?.role === "user" ? "true" : "false"}>
          {/* Profile Button */}
          {loading ? (
            <Skeleton
              variant="rectangular"
              width={loggedInUser?.role === "user" ? "50%" : "30%"}
              height={44}
              sx={{ borderRadius: 2 }}
            />
          ) : (
            <Tooltip title="Profile" placement="top" arrow>
              <StyledBottomListItemButton
                onClick={() => navigate("/user-profile")}
              >
                <StyledListItemIcon sx={{ justifyContent: "center", minWidth: 0 }}>
                  <FaRegUserCircle size={22} />
                </StyledListItemIcon>
              </StyledBottomListItemButton>
            </Tooltip>
          )}

          {/* Document Button - Show for all users */}
          {loading ? (
            <Skeleton
              variant="rectangular"
              width={loggedInUser?.role === "user" ? "50%" : "30%"}
              height={44}
              sx={{ borderRadius: 2 }}
            />
          ) : (
            <Tooltip title={loggedInUser?.role === "user" ? "Document" : "Upload"} placement="top" arrow>
              <StyledBottomListItemButton
                onClick={() => navigate("/upload-documents")}
              >
                <StyledBottomListItemIcon sx={{ justifyContent: "center", minWidth: 0 }}>
                  {loggedInUser?.role === "user" ? (
                    <IoDocumentAttachSharp size={22} />
                  ) : (
                    <IoCloudUploadOutline size={22} />
                  )}
                </StyledBottomListItemIcon>
              </StyledBottomListItemButton>
            </Tooltip>
          )}

          {/* Location Button - Only show for admin and hr roles */}
          {isAdminRole && (
            loading ? (
              <Skeleton
                variant="rectangular"
                width={"30%"}
                height={44}
                sx={{ borderRadius: 2 }}
              />
            ) : (
              <Tooltip
                title="Location"
                placement="top"
                arrow
              >
                <StyledBottomListItemButton onClick={handleLocationModalOpen}>
                  <StyledListItemIcon sx={{ justifyContent: "center", minWidth: 0 }}>
                    <FaLocationDot size={22} />
                  </StyledListItemIcon>
                </StyledBottomListItemButton>
              </Tooltip>
            )
          )}
        </SideBySideActions>

        {/* Logout button */}
        {loading ? (
          <Skeleton
            variant="rectangular"
            width={"100%"}
            height={44}
            sx={{ borderRadius: 2, margin: "8px auto" }}
          />
        ) : (
          <StyledListItemButton
            onClick={() => setLogoutDialogOpen(true)}
            sx={{
              margin: "8px auto",
              width: "100%",
              justifyContent: collapsed ? "center" : "flex-start",
              borderRadius: "10px",
              background: "rgba(239,68,68,0.08)",
              border: "1px solid rgba(239,68,68,0.15)",
              color: "#f87171",
              transition: "all 0.2s ease",
              "&:hover": {
                background: "rgba(239,68,68,0.15)",
                border: "1px solid rgba(239,68,68,0.25)",
                color: "#fca5a5",
              },
            }}
          >
            <StyledListItemIcon sx={{ color: "#f87171", minWidth: collapsed ? 0 : 40, "& svg": { color: "#f87171 !important" } }}>
              <MdLogout size={20} />
            </StyledListItemIcon>
            {!collapsed && (
              <StyledListItemText
                primary="Logout"
                sx={{
                  paddingLeft: "4px",
                  ".MuiTypography-root": {
                    color: "#f87171",
                    fontWeight: 600,
                    fontSize: "0.9rem",
                  },
                }}
              />
            )}
          </StyledListItemButton>
        )}
      </BottomActionsWrapper>
    </Box>
  );

  return (
    <Box sx={{ display: "flex" }}>
      <CssBaseline />

      {/* Mobile Menu Button */}
      {!mobileOpen && (
        <Box sx={styles.mobileMenuContainer}>
          <IconButton
            sx={{ ...styles.mobileMenuButton }}
            onClick={handleDrawerToggle}
            aria-label="open menu"
          >
            <MenuIcon sx={{ fontSize: 22, color: "#94a3b8" }} />
          </IconButton>
        </Box>
      )}

      {/* Desktop/Tablet Drawer - now with collapsible width */}
      <Drawer
        sx={{
          width: collapsed ? 68 : drawerWidth,
          flexShrink: 0,
          display: { xs: "none", md: "block" },
          "& .MuiDrawer-paper": {
            width: collapsed ? 68 : drawerWidth,
            minWidth: collapsed ? 68 : 220,
            maxWidth: collapsed ? 68 : 280,
            boxSizing: "border-box",
            borderRadius: 0,
            backgroundColor: "#0f172a",
            borderRight: "1px solid #1e293b",
            boxShadow: "4px 0 24px rgba(0,0,0,0.20)",
            transition: "all 0.3s cubic-bezier(0.4,0,0.2,1)",
            "& .MuiListItemIcon-root": {
              transition: "margin 0.3s ease-in-out",
              color: "#64748b",
            },
            "& .MuiTypography-root": {
              transition: "opacity 0.3s ease-in-out",
              color: "#94a3b8",
              opacity: collapsed ? 0 : 1,
            },
          },
        }}
        variant="permanent"
        anchor="left"
      >
        {drawerContent}
      </Drawer>

      {/* Mobile Drawer - keep as is but update styling */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={handleDrawerToggle}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: "block", md: "none" },
          "& .MuiDrawer-paper": {
            width: 260,
            minWidth: 220,
            maxWidth: 320,
            boxSizing: "border-box",
            borderRadius: "0px 20px 20px 0px",
            backgroundColor: "#0f172a",
            color: "#94a3b8",
            transition: theme.transitions.create("width", {
              easing: theme.transitions.easing.sharp,
              duration: theme.transitions.duration.enteringScreen,
            }),
            "& .MuiListItemIcon-root": { color: "#64748b" },
            "& .MuiTypography-root": { color: "#94a3b8" },
            "& .MuiListItemButton-root:hover": { backgroundColor: "rgba(255,255,255,0.06)" },
            boxShadow: "8px 0 32px rgba(0,0,0,0.35)",
          },
        }}
      >
        {drawerContent}
      </Drawer>

      {/* Location Modal */}
      <LocationModal
        open={locationModal}
        onClose={handleLocationModalClose}
        isAdminRole={isAdminRole}
      />

      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={2000}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
        onClose={handleSnackbarClose}
        sx={{ zIndex: 9999 }}
      >
        <Alert onClose={handleSnackbarClose} severity={snackbar.severity}>
          {snackbar.message}
        </Alert>
      </Snackbar>

      {/* Logout Confirmation Dialog - New addition */}
      <DeleteDialogBox
        deleteDialogOpen={logoutDialogOpen}
        handleCancelDelete={() => setLogoutDialogOpen(false)}
        handleConfirmDelete={async () => {
          await handleLogout();
          setLogoutDialogOpen(false);
        }}
        isDeleting={false}
        name={loggedInUser?.name}
        message="Are you sure you want to log out of your account?"
        confirmText="Logout"
      />
    </Box>
  );
}
