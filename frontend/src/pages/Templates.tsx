import React from 'react';
import { Box, Button, Container, Typography } from '@mui/material';

export default function Templates() {
  return (
    <Container maxWidth="lg">
      <Box sx={{ mt: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
          <Typography variant="h4">Message Templates</Typography>
          <Button variant="contained">Create Template</Button>
        </Box>
        <Typography>Template management page - under development</Typography>
      </Box>
    </Container>
  );
}
