import { DRIVERS } from '../data/drivers';
import {
  Booking,
  BookingRequest,
  BookingResult,
  Driver,
  DriverGender,
  RideState,
  VehicleType,
} from '../types/types';

/** Fare = base + perKm * distance, in INR. */
export const RATES: Record<VehicleType, { base: number; perKm: number }> = {
  economy: { base: 40, perKm: 12 },
  premium: { base: 70, perKm: 18 },
  luxury: { base: 120, perKm: 28 },
};

function hash(text: string): number {
  let h = 0;
  for (let i = 0; i < text.length; i++) {
    h = (h * 31 + text.charCodeAt(i)) >>> 0;
  }
  return h;
}

const normalize = (s: string) => s.trim().toLowerCase();

/**
 * There is no maps API in this demo, so distance is simulated: a stable
 * 3.0 - 24.9 km value derived from the two addresses (same trip -> same result).
 */
export function estimateDistanceKm(pickup: string, dropoff: string): number {
  const h = hash(`${normalize(pickup)}|${normalize(dropoff)}`);
  return 3 + (h % 220) / 10;
}

export function estimateFare(vehicleType: VehicleType, distanceKm: number): number {
  const { base, perKm } = RATES[vehicleType];
  return Math.round(base + perKm * distanceKm);
}

/** Highest-rated driver of the right vehicle class, honouring gender preference. */
export function pickDriver(
  drivers: Driver[],
  vehicleType: VehicleType,
  preferredGender?: DriverGender
): Driver | undefined {
  return drivers
    .filter(
      (d) =>
        d.vehicleClass === vehicleType &&
        (!preferredGender || d.gender === preferredGender)
    )
    .sort((a, b) => b.rating - a.rating)[0];
}

export function createBooking(
  request: BookingRequest,
  drivers: Driver[] = DRIVERS,
  now: number = Date.now()
): BookingResult {
  const pickup = request.pickup.trim();
  const dropoff = request.dropoff.trim();

  if (!pickup || !dropoff) {
    return { ok: false, error: 'Please enter both pickup and drop-off locations.' };
  }
  if (normalize(pickup) === normalize(dropoff)) {
    return { ok: false, error: 'Pickup and drop-off cannot be the same place.' };
  }

  const driver = pickDriver(drivers, request.vehicleType, request.preferredGender);
  if (!driver) {
    const who = request.preferredGender ? `${request.preferredGender} ` : '';
    return {
      ok: false,
      error: `No ${who}driver is available for ${request.vehicleType} rides right now. Try another vehicle type or remove the preference.`,
    };
  }

  const distanceKm = estimateDistanceKm(pickup, dropoff);
  return {
    ok: true,
    booking: {
      id: `BK${now.toString(36).toUpperCase()}`,
      request: { ...request, pickup, dropoff },
      driver,
      distanceKm: Math.round(distanceKm * 10) / 10,
      fare: estimateFare(request.vehicleType, distanceKm),
      arrivalMinutes: 3 + (hash(`${pickup}${driver.id}`) % 6),
      rideMinutes: Math.max(5, Math.round(distanceKm * 3)),
      createdAt: now,
    },
  };
}

/**
 * Ride progress is a pure function of time, so it survives a page refresh.
 * Demo speed: 1 real second = 1 simulated minute.
 */
export function getRideState(booking: Booking, now: number): RideState {
  const elapsed = Math.max(0, (now - booking.createdAt) / 1000);

  if (elapsed < booking.arrivalMinutes) {
    return {
      stage: 'arriving',
      minutesLeft: Math.ceil(booking.arrivalMinutes - elapsed),
      progress: (elapsed / booking.arrivalMinutes) * 100,
    };
  }

  const rideElapsed = elapsed - booking.arrivalMinutes;
  if (rideElapsed < booking.rideMinutes) {
    return {
      stage: 'in-progress',
      minutesLeft: Math.ceil(booking.rideMinutes - rideElapsed),
      progress: (rideElapsed / booking.rideMinutes) * 100,
    };
  }

  return { stage: 'completed', minutesLeft: 0, progress: 100 };
}
