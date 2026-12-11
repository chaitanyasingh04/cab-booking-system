import { Booking, EmergencyContact } from '../types/types';

export const EMERGENCY_NUMBER = '112'; // India's unified emergency number
export const WOMEN_HELPLINE = '1091';

export function isValidPhone(phone: string): boolean {
  const digits = phone.replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 13;
}

export function mapsLink(latitude: number, longitude: number): string {
  return `https://www.google.com/maps?q=${latitude},${longitude}`;
}

export function getPosition(): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    if (!('geolocation' in navigator)) {
      reject(new Error('Location is not supported on this device.'));
      return;
    }
    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: true,
      timeout: 10000,
    });
  });
}

/** Message sent to emergency contacts / shared with friends. */
export function buildSafetyMessage(
  booking: Booking,
  coords?: { latitude: number; longitude: number },
  urgent = false
): string {
  const { driver, request } = booking;
  const lines = [
    urgent ? 'EMERGENCY - I need help during my cab ride.' : 'Sharing my cab ride details.',
    `Driver: ${driver.name} (${driver.phone})`,
    `Vehicle: ${driver.vehicleDetails.color} ${driver.vehicleDetails.model}, ${driver.vehicleDetails.number}`,
    `Trip: ${request.pickup} to ${request.dropoff}`,
    coords
      ? `My location: ${mapsLink(coords.latitude, coords.longitude)}`
      : 'My location could not be read - please call me.',
  ];
  return lines.join('\n');
}

export function smsHref(contacts: EmergencyContact[], body: string): string {
  const numbers = contacts.map((c) => c.phone.replace(/[^\d+]/g, '')).join(',');
  return `sms:${numbers}?&body=${encodeURIComponent(body)}`;
}
