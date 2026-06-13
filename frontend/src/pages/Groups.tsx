import React from 'react';
import { Box, Button, Container, Typography } from '@mui/material';

export default function Groups() {
  return (
    <Container maxWidth="lg">
      <Box sx={{ mt: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
          <Typography variant="h4">Groups</Typography>
          <Button variant="contained">Create Group</Button>
        </Box>
        <Typography>Group management page - under development</Typography>
      </Box>
    </Container>
  );
}
