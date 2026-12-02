import { Box, styled } from "@mui/material";
import { keyframes } from "@mui/system";

const spinAnimation = keyframes`
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
`;

export const CustomLoader = styled(Box)(({ theme }) => ({
  width: "48px",
  height: "48px",
  border: "3.5px solid rgba(13, 148, 136, 0.15)",
  borderRadius: "50%",
  borderTop: "3.5px solid #0d9488",
  animation: `${spinAnimation} 0.85s cubic-bezier(0.5, 0, 0.5, 1) infinite`,
  boxShadow: "0 0 12px rgba(13, 148, 136, 0.2)",
}));

export const LoaderContainer = styled(Box)({
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  minHeight: "85vh",
});
