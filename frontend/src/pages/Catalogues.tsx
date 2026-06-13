import React from 'react';
import { Box, Button, Container, Typography } from '@mui/material';

export default function Catalogues() {
  return (
    <Container maxWidth="lg">
      <Box sx={{ mt: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
          <Typography variant="h4">Catalogues</Typography>
          <Button variant="contained">Upload Catalogue</Button>
        </Box>
        <Typography>Catalogue management page - under development</Typography>
      </Box>
    </Container>
  );
}
