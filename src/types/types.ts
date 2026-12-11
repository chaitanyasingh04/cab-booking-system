export type VehicleType = 'economy' | 'premium' | 'luxury';
export type DriverGender = 'male' | 'female';

export interface EmergencyContact {
  name: string;
  phone: string;
  relation: string;
}

export interface VehicleDetails {
  model: string;
  number: string;
  type: 'sedan' | 'suv' | 'hatchback';
  color: string;
}

export interface Driver {
  id: string;
  name: string;
  gender: DriverGender;
  phone: string;
  rating: number;
  vehicleClass: VehicleType;
  vehicleDetails: VehicleDetails;
}

/** What the rider fills in on the booking form. */
export interface BookingRequest {
  pickup: string;
  dropoff: string;
  vehicleType: VehicleType;
  preferredGender?: DriverGender;
}

export interface Booking {
  id: string;
  request: BookingRequest;
  driver: Driver;
  distanceKm: number;
  fare: number;
  arrivalMinutes: number;
  rideMinutes: number;
  createdAt: number;
}

export type RideStage = 'arriving' | 'in-progress' | 'completed';

export interface RideState {
  stage: RideStage;
  minutesLeft: number;
  progress: number; // 0-100 for the current stage
}

export type BookingResult =
  | { ok: true; booking: Booking }
  | { ok: false; error: string };
