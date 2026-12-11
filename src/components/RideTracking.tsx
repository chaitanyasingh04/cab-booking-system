import React, { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Grid,
  LinearProgress,
  Paper,
  Snackbar,
  Typography,
} from '@mui/material';
import ShareIcon from '@mui/icons-material/Share';
import SosIcon from '@mui/icons-material/Warning';
import StarIcon from '@mui/icons-material/Star';
import { Booking, EmergencyContact } from '../types/types';
import { getRideState } from '../utils/booking';
import {
  buildSafetyMessage,
  EMERGENCY_NUMBER,
  getPosition,
  smsHref,
  WOMEN_HELPLINE,
} from '../utils/safety';

interface Props {
  booking: Booking | null;
  contacts: EmergencyContact[];
  onFinish: () => void;
}

const STAGE_LABEL = {
  arriving: 'DRIVER ON THE WAY',
  'in-progress': 'RIDE IN PROGRESS',
  completed: 'COMPLETED',
} as const;

const STAGE_COLOR = {
  arriving: 'warning',
  'in-progress': 'primary',
  completed: 'success',
} as const;

const RideTracking: React.FC<Props> = ({ booking, contacts, onFinish }) => {
  const [now, setNow] = useState(Date.now());
  const [sosOpen, setSosOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const state = booking ? getRideState(booking, now) : null;
  const completed = state?.stage === 'completed';

  // Tick once a second while a ride is active.
  useEffect(() => {
    if (!booking || completed) return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [booking, completed]);

  if (!booking || !state) {
    return (
      <Paper elevation={3} sx={{ p: 4, maxWidth: 600, mx: 'auto', mt: 4 }}>
        <Typography variant="h5" gutterBottom align="center">
          Track Your Ride
        </Typography>
        <Typography color="text.secondary" align="center">
          No active ride. Book a cab to start tracking it here.
        </Typography>
      </Paper>
    );
  }

  const { driver, request } = booking;
  const vehicle = driver.vehicleDetails;

  const readCoords = async () => {
    try {
      const pos = await getPosition();
      return { latitude: pos.coords.latitude, longitude: pos.coords.longitude };
    } catch {
      return undefined;
    }
  };

  const handleAlertContacts = async () => {
    setBusy(true);
    const coords = await readCoords();
    setBusy(false);
    setSosOpen(false);
    window.location.href = smsHref(contacts, buildSafetyMessage(booking, coords, true));
  };

  const handleShareLocation = async () => {
    setBusy(true);
    const coords = await readCoords();
    setBusy(false);
    if (!coords) {
      setToast('Could not read your location. Please allow location access and try again.');
      return;
    }
    const text = buildSafetyMessage(booking, coords);
    try {
      if (navigator.share) {
        await navigator.share({ title: 'My cab ride', text });
      } else {
        await navigator.clipboard.writeText(text);
        setToast('Ride details and location copied. Paste them to a friend.');
      }
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        setToast('Sharing failed. Please try again.');
      }
    }
  };

  return (
    <Paper elevation={3} sx={{ p: 4, maxWidth: 600, mx: 'auto', mt: 4 }}>
      <Typography variant="h5" gutterBottom align="center">
        Track Your Ride
      </Typography>

      <Box sx={{ mb: 3 }}>
        <Chip label={STAGE_LABEL[state.stage]} color={STAGE_COLOR[state.stage]} sx={{ mb: 2 }} />
        <Typography variant="body2" color="text.secondary">
          {request.pickup} → {request.dropoff} · ~{booking.distanceKm} km · ₹{booking.fare}
        </Typography>
      </Box>

      <Grid container spacing={1} sx={{ mb: 3 }}>
        <Grid item xs={12}>
          <Typography variant="subtitle1" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            Driver: {driver.name}
            <StarIcon fontSize="small" color="warning" />
            {driver.rating}
          </Typography>
        </Grid>
        <Grid item xs={12} sm={6}>
          <Typography variant="body2">
            Vehicle: {vehicle.color} {vehicle.model}
          </Typography>
        </Grid>
        <Grid item xs={12} sm={6}>
          <Typography variant="body2">Number: {vehicle.number}</Typography>
        </Grid>
      </Grid>

      <Box sx={{ mb: 3 }}>
        <Typography variant="subtitle2" gutterBottom>
          {completed
            ? 'You have reached your destination'
            : state.stage === 'arriving'
            ? `Driver arrives in ${state.minutesLeft} min`
            : `Arriving at destination in ${state.minutesLeft} min`}
        </Typography>
        <LinearProgress
          variant="determinate"
          value={state.progress}
          sx={{ height: 10, borderRadius: 5 }}
        />
        <Typography variant="caption" color="text.secondary">
          Demo mode: 1 second = 1 minute
        </Typography>
      </Box>

      {completed ? (
        <Button variant="contained" fullWidth onClick={onFinish}>
          Done - book another ride
        </Button>
      ) : (
        <>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <Button
                variant="contained"
                color="error"
                fullWidth
                startIcon={<SosIcon />}
                onClick={() => setSosOpen(true)}
              >
                SOS
              </Button>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Button
                variant="outlined"
                fullWidth
                startIcon={<ShareIcon />}
                onClick={handleShareLocation}
                disabled={busy}
              >
                Share Location
              </Button>
            </Grid>
            <Grid item xs={12}>
              <Button color="inherit" fullWidth onClick={onFinish}>
                Cancel ride
              </Button>
            </Grid>
          </Grid>

          <Dialog open={sosOpen} onClose={() => setSosOpen(false)} fullWidth maxWidth="xs">
            <DialogTitle>Get help now</DialogTitle>
            <DialogContent>
              <DialogContentText sx={{ mb: 2 }}>
                Choose how you want to ask for help. If you are in danger, call the emergency
                number first.
              </DialogContentText>
              <Button
                variant="contained"
                color="error"
                fullWidth
                component="a"
                href={`tel:${EMERGENCY_NUMBER}`}
                sx={{ mb: 1 }}
              >
                Call {EMERGENCY_NUMBER} (Emergency)
              </Button>
              <Button
                variant="outlined"
                color="error"
                fullWidth
                component="a"
                href={`tel:${WOMEN_HELPLINE}`}
                sx={{ mb: 1 }}
              >
                Call {WOMEN_HELPLINE} (Women helpline)
              </Button>
              <Button
                variant="outlined"
                fullWidth
                onClick={handleAlertContacts}
                disabled={contacts.length === 0 || busy}
              >
                Alert my emergency contacts by SMS
              </Button>
              {contacts.length === 0 && (
                <Alert severity="info" sx={{ mt: 2 }}>
                  Add emergency contacts in the Emergency Contacts tab to enable SMS alerts.
                </Alert>
              )}
              <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 2 }}>
                Demo app: SOS opens your phone's call and SMS apps. It is not connected to any
                emergency service.
              </Typography>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setSosOpen(false)}>Close</Button>
            </DialogActions>
          </Dialog>
        </>
      )}

      <Snackbar
        open={toast !== null}
        autoHideDuration={5000}
        onClose={() => setToast(null)}
        message={toast ?? ''}
      />
    </Paper>
  );
};

export default RideTracking;
