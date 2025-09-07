import React from "react";
import { Box, TextField, Button } from "@mui/material";

function SongsToolbar({ search, setSearch, onSearch, onExport }) {
  return (
    <Box display="flex" gap={2} mb={2}>
      <TextField
        label="Search by title"
        variant="outlined"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        fullWidth
      />
      <Button variant="contained" color="primary" onClick={onSearch}>
        Search
      </Button>
      <Button variant="outlined" color="secondary" onClick={onExport}>
        Export CSV
      </Button>
    </Box>
  );
}

export default SongsToolbar;
