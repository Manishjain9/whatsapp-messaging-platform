import React from 'react';
import { Box, Container, Grid, Card, CardContent, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { dashboardService } from '../services/dashboard.service';

export default function Dashboard() {
  const { data, isLoading } = useQuery(['dashboard-stats'], () => dashboardService.getStats());

  const stats = data?.data?.data?.stats || {};

  return (
    <Container maxWidth="lg">
      <Box sx={{ mt: 4, mb: 4 }}>
        <Typography variant="h4" sx={{ mb: 4 }}>Dashboard</Typography>
        <Grid container spacing={3}>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Typography color="textSecondary" gutterBottom>Total Customers</Typography>
                <Typography variant="h5">{stats.totalCustomers || 0}</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Typography color="textSecondary" gutterBottom>Total Campaigns</Typography>
                <Typography variant="h5">{stats.totalCampaigns || 0}</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Typography color="textSecondary" gutterBottom>Total Messages</Typography>
                <Typography variant="h5">{stats.totalMessages || 0}</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Typography color="textSecondary" gutterBottom>Failed Messages</Typography>
                <Typography variant="h5">{stats.failedMessages || 0}</Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Box>
    </Container>
  );
}
