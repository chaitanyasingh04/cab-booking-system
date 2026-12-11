import { DRIVERS } from '../data/drivers';
import { BookingRequest } from '../types/types';
import {
  createBooking,
  estimateDistanceKm,
  estimateFare,
  getRideState,
  pickDriver,
} from './booking';

const request: BookingRequest = {
  pickup: 'Indiranagar',
  dropoff: 'Koramangala',
  vehicleType: 'economy',
};

describe('estimateDistanceKm', () => {
  it('is stable for the same trip and within 3-25 km', () => {
    const a = estimateDistanceKm('Indiranagar', 'Koramangala');
    expect(a).toBe(estimateDistanceKm('  indiranagar ', 'KORAMANGALA'));
    expect(a).toBeGreaterThanOrEqual(3);
    expect(a).toBeLessThan(25);
  });
});

describe('estimateFare', () => {
  it('charges base + per-km and costs more for higher classes', () => {
    expect(estimateFare('economy', 10)).toBe(160);
    expect(estimateFare('luxury', 10)).toBeGreaterThan(estimateFare('premium', 10));
  });
});

describe('pickDriver', () => {
  it('honours the preferred gender and vehicle class', () => {
    for (const type of ['economy', 'premium', 'luxury'] as const) {
      const woman = pickDriver(DRIVERS, type, 'female');
      expect(woman?.gender).toBe('female');
      expect(woman?.vehicleClass).toBe(type);
    }
  });

  it('returns undefined when nobody matches', () => {
    expect(pickDriver([], 'economy', 'female')).toBeUndefined();
  });
});

describe('createBooking', () => {
  it('creates a booking with a driver and fare', () => {
    const result = createBooking({ ...request, preferredGender: 'female' }, DRIVERS, 1_000);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.booking.driver.gender).toBe('female');
      expect(result.booking.fare).toBeGreaterThan(0);
    }
  });

  it('rejects empty or identical locations', () => {
    expect(createBooking({ ...request, pickup: ' ' }).ok).toBe(false);
    expect(createBooking({ ...request, dropoff: 'indiranagar' }).ok).toBe(false);
  });

  it('explains when no driver matches the preference', () => {
    const result = createBooking({ ...request, preferredGender: 'female' }, []);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toMatch(/female driver/);
  });
});

describe('getRideState', () => {
  const result = createBooking(request, DRIVERS, 0);
  if (!result.ok) throw new Error('setup failed');
  const booking = result.booking;

  it('moves arriving -> in-progress -> completed over time', () => {
    expect(getRideState(booking, 0).stage).toBe('arriving');
    const midRide = (booking.arrivalMinutes + 1) * 1000;
    expect(getRideState(booking, midRide).stage).toBe('in-progress');
    const end = (booking.arrivalMinutes + booking.rideMinutes + 1) * 1000;
    expect(getRideState(booking, end)).toMatchObject({ stage: 'completed', progress: 100 });
  });
});
