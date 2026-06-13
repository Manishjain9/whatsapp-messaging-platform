import React from 'react';
import { Box, Button, Container, Typography } from '@mui/material';

export default function Campaigns() {
  return (
    <Container maxWidth="lg">
      <Box sx={{ mt: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
          <Typography variant="h4">Campaigns</Typography>
          <Button variant="contained">Create Campaign</Button>
        </Box>
        <Typography>Campaign management page - under development</Typography>
      </Box>
    </Container>
  );
}
