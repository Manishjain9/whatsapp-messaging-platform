import React from 'react';
import { Box, Button, Container, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { customerService } from '../services/customer.service';

export default function Customers() {
  const { data, isLoading } = useQuery(['customers'], () => customerService.getAll());

  return (
    <Container maxWidth="lg">
      <Box sx={{ mt: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
          <Typography variant="h4">Customers</Typography>
          <Button variant="contained">Add Customer</Button>
        </Box>
        <Typography>Customer management page - under development</Typography>
      </Box>
    </Container>
  );
}
