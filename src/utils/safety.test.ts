import { DRIVERS } from '../data/drivers';
import { createBooking } from './booking';
import { buildSafetyMessage, isValidPhone, mapsLink, smsHref } from './safety';

describe('isValidPhone', () => {
  it('accepts normal numbers and rejects short ones', () => {
    expect(isValidPhone('+91 98765 43210')).toBe(true);
    expect(isValidPhone('12345')).toBe(false);
  });
});

describe('safety messages', () => {
  const result = createBooking({ pickup: 'A', dropoff: 'B', vehicleType: 'economy' }, DRIVERS, 5);
  if (!result.ok) throw new Error('setup failed');

  it('includes driver, vehicle and a maps link', () => {
    const msg = buildSafetyMessage(result.booking, { latitude: 12.97, longitude: 77.59 }, true);
    expect(msg).toContain('EMERGENCY');
    expect(msg).toContain(result.booking.driver.vehicleDetails.number);
    expect(msg).toContain(mapsLink(12.97, 77.59));
  });

  it('falls back gracefully without coordinates', () => {
    expect(buildSafetyMessage(result.booking)).toContain('could not be read');
  });

  it('builds an sms link for all contacts', () => {
    const href = smsHref(
      [
        { name: 'A', phone: '+91 98765 43210', relation: 'Mom' },
        { name: 'B', phone: '90000-11111', relation: 'Friend' },
      ],
      'hi there'
    );
    expect(href).toBe('sms:+919876543210,9000011111?&body=hi%20there');
  });
});
