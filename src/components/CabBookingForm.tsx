import React, { useMemo, useState } from 'react';
import {
  Alert,
  Button,
  FormControl,
  FormControlLabel,
  Grid,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Switch,
  TextField,
  Typography,
} from '@mui/material';
import { BookingRequest, DriverGender, VehicleType } from '../types/types';
import { estimateDistanceKm, estimateFare, RATES } from '../utils/booking';

interface Props {
  /** Returns an error message if the booking could not be created. */
  onBook: (request: BookingRequest) => string | null;
}

const CabBookingForm: React.FC<Props> = ({ onBook }) => {
  const [pickup, setPickup] = useState('');
  const [dropoff, setDropoff] = useState('');
  const [vehicleType, setVehicleType] = useState<VehicleType>('economy');
  const [preferGender, setPreferGender] = useState(false);
  const [gender, setGender] = useState<DriverGender>('female');
  const [error, setError] = useState<string | null>(null);

  const estimate = useMemo(() => {
    if (!pickup.trim() || !dropoff.trim()) return null;
    const km = estimateDistanceKm(pickup, dropoff);
    return { km: Math.round(km * 10) / 10, fare: estimateFare(vehicleType, km) };
  }, [pickup, dropoff, vehicleType]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const message = onBook({
      pickup,
      dropoff,
      vehicleType,
      preferredGender: preferGender ? gender : undefined,
    });
    setError(message);
    if (!message) {
      setPickup('');
      setDropoff('');
    }
  };

  return (
    <Paper elevation={3} sx={{ p: 4, maxWidth: 600, mx: 'auto', mt: 4 }}>
      <Typography variant="h4" gutterBottom align="center">
        Book a Cab
      </Typography>
      <form onSubmit={handleSubmit}>
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Pickup Location"
              value={pickup}
              onChange={(e) => setPickup(e.target.value)}
              required
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Dropoff Location"
              value={dropoff}
              onChange={(e) => setDropoff(e.target.value)}
              required
            />
          </Grid>
          <Grid item xs={12}>
            <FormControl fullWidth>
              <InputLabel id="vehicle-type-label">Vehicle Type</InputLabel>
              <Select
                labelId="vehicle-type-label"
                value={vehicleType}
                label="Vehicle Type"
                onChange={(e) => setVehicleType(e.target.value as VehicleType)}
              >
                {(Object.keys(RATES) as VehicleType[]).map((type) => (
                  <MenuItem key={type} value={type}>
                    {type.charAt(0).toUpperCase() + type.slice(1)} (from ₹{RATES[type].base} + ₹
                    {RATES[type].perKm}/km)
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12}>
            <FormControlLabel
              control={
                <Switch
                  checked={preferGender}
                  onChange={(e) => setPreferGender(e.target.checked)}
                />
              }
              label="Prefer a specific driver gender"
            />
          </Grid>
          {preferGender && (
            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel id="gender-label">Preferred Driver Gender</InputLabel>
                <Select
                  labelId="gender-label"
                  value={gender}
                  label="Preferred Driver Gender"
                  onChange={(e) => setGender(e.target.value as DriverGender)}
                >
                  <MenuItem value="female">Female</MenuItem>
                  <MenuItem value="male">Male</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          )}
          {estimate && (
            <Grid item xs={12}>
              <Alert severity="info">
                Estimated trip: ~{estimate.km} km · fare ₹{estimate.fare}
              </Alert>
            </Grid>
          )}
          {error && (
            <Grid item xs={12}>
              <Alert severity="warning">{error}</Alert>
            </Grid>
          )}
          <Grid item xs={12}>
            <Button type="submit" variant="contained" fullWidth size="large">
              Book Now
            </Button>
          </Grid>
        </Grid>
      </form>
    </Paper>
  );
};

export default CabBookingForm;
