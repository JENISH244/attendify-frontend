import React from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';

// Accept props from parent
const DeleteDialogBox = ({
  deleteDialogOpen,
  handleCancelDelete,
  handleConfirmDelete,
  isDeleting,
  name,
  message, // <-- Accept message prop
  confirmText, // <-- Accept confirmText prop
}) => {
  console.log("DeleteDialogBox name:", name); // <-- Log the name here

  React.useEffect(() => {
    if (deleteDialogOpen) {
      const timer = setTimeout(() => {
        handleCancelDelete();
      }, 1200 * 1000); // 1200 seconds
      return () => clearTimeout(timer);
    }
  }, [deleteDialogOpen, handleCancelDelete]);

  return (
    <Dialog
      open={deleteDialogOpen}
      onClose={handleCancelDelete}
      PaperProps={{
        sx: {
          borderRadius: "20px",
          boxShadow: "0 20px 40px -8px rgba(15, 23, 42, 0.2)",
          maxWidth: 420,
          width: "100%",
          p: 3,
          backgroundColor: "#ffffff",
          border: "1px solid #f1f5f9",
        },
      }}
    >
      <Box sx={{ display: "flex", alignItems: "flex-start", gap: 2, mb: 1 }}>
        <Box
          sx={{
            width: 44,
            height: 44,
            borderRadius: "14px",
            backgroundColor: "#fef2f2",
            color: "#ef4444",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            fontSize: "22px",
          }}
        >
          🗑️
        </Box>
        <Box sx={{ flex: 1 }}>
          <DialogTitle
            sx={{
              p: 0,
              fontSize: "1.18rem",
              fontWeight: 700,
              color: "#0f172a",
              fontFamily: '"Plus Jakarta Sans", "Inter", sans-serif',
            }}
          >
            Confirm Deletion
          </DialogTitle>
          <DialogContent sx={{ p: 0, mt: 1 }}>
            <Typography
              sx={{
                fontSize: "0.92rem",
                color: "#64748b",
                lineHeight: 1.55,
              }}
            >
              {message || (
                <>
                  Are you sure you want to permanently delete <b>{name}</b>? This action cannot be undone.
                </>
              )}
            </Typography>
          </DialogContent>
        </Box>
      </Box>

      <DialogActions
        sx={{
          mt: 2.5,
          p: 0,
          display: "flex",
          justifyContent: "flex-end",
          gap: 1.5,
        }}
      >
        <Button
          onClick={handleCancelDelete}
          sx={{
            px: 2.5,
            py: 1,
            borderRadius: "10px",
            fontSize: "0.875rem",
            textTransform: "none",
            backgroundColor: "#f8fafc",
            color: "#475569",
            fontWeight: 600,
            border: "1px solid #e2e8f0",
            "&:hover": {
              backgroundColor: "#f1f5f9",
            },
          }}
        >
          Cancel
        </Button>

        <Button
          onClick={handleConfirmDelete}
          disabled={isDeleting}
          sx={{
            px: 3,
            py: 1,
            borderRadius: "10px",
            fontSize: "0.875rem",
            textTransform: "none",
            fontWeight: 600,
            backgroundColor: "#ef4444",
            color: "#fff",
            boxShadow: "0 4px 12px rgba(239, 68, 68, 0.25)",
            "&:hover": {
              backgroundColor: "#dc2626",
              boxShadow: "0 6px 16px rgba(239, 68, 68, 0.35)",
            },
            "&:disabled": {
              backgroundColor: "rgba(239, 68, 68, 0.5)",
              color: "#ffffff",
            },
          }}
        >
          {isDeleting ? "Deleting…" : confirmText || "Delete"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default DeleteDialogBox;