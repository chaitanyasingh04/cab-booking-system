import React, { useState } from 'react';
import {
  Container,
  CssBaseline,
  ThemeProvider,
  createTheme,
  Box,
  AppBar,
  Toolbar,
  Typography,
  Tab,
  Tabs,
} from '@mui/material';
import CabBookingForm from './components/CabBookingForm';
import EmergencyContacts from './components/EmergencyContacts';
import RideTracking from './components/RideTracking';
import { useLocalStorage } from './hooks/useLocalStorage';
import { Booking, BookingRequest, EmergencyContact } from './types/types';
import { createBooking } from './utils/booking';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
}

const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
  },
});

function App() {
  const [tabValue, setTabValue] = useState(0);
  const [contacts, setContacts] = useLocalStorage<EmergencyContact[]>('safecab.contacts', []);
  const [booking, setBooking] = useLocalStorage<Booking | null>('safecab.booking', null);

  const handleBook = (request: BookingRequest): string | null => {
    const result = createBooking(request);
    if (!result.ok) return result.error;
    setBooking(result.booking);
    setTabValue(2); // jump to ride tracking
    return null;
  };

  const handleFinishRide = () => {
    setBooking(null);
    setTabValue(0);
  };

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Safe Cab Booking
          </Typography>
        </Toolbar>
      </AppBar>
      <Container>
        <Box sx={{ borderBottom: 1, borderColor: 'divider', mt: 2 }}>
          <Tabs
            value={tabValue}
            onChange={handleTabChange}
            aria-label="cab booking tabs"
            centered
          >
            <Tab label="Book a Cab" />
            <Tab label="Emergency Contacts" />
            <Tab label="Track Ride" />
          </Tabs>
        </Box>
        <TabPanel value={tabValue} index={0}>
          <CabBookingForm onBook={handleBook} />
        </TabPanel>
        <TabPanel value={tabValue} index={1}>
          <EmergencyContacts contacts={contacts} onChange={setContacts} />
        </TabPanel>
        <TabPanel value={tabValue} index={2}>
          <RideTracking booking={booking} contacts={contacts} onFinish={handleFinishRide} />
        </TabPanel>
      </Container>
    </ThemeProvider>
  );
}

export default App; 