import { Driver } from '../types/types';

/**
 * Demo driver pool. All names, phone numbers and plates are fictional.
 * Every vehicle class has at least one male and one female driver so the
 * "preferred driver gender" option can always be honoured in the demo.
 */
export const DRIVERS: Driver[] = [
  {
    id: 'd1', name: 'Priya Nair', gender: 'female', phone: '+91 90000 00001', rating: 4.9,
    vehicleClass: 'economy',
    vehicleDetails: { model: 'Maruti Swift', number: 'KA 01 AB 1001', type: 'hatchback', color: 'White' },
  },
  {
    id: 'd2', name: 'Ravi Kumar', gender: 'male', phone: '+91 90000 00002', rating: 4.7,
    vehicleClass: 'economy',
    vehicleDetails: { model: 'Hyundai i10', number: 'KA 01 CD 2002', type: 'hatchback', color: 'Silver' },
  },
  {
    id: 'd3', name: 'Anita Sharma', gender: 'female', phone: '+91 90000 00003', rating: 4.8,
    vehicleClass: 'premium',
    vehicleDetails: { model: 'Honda City', number: 'KA 03 EF 3003', type: 'sedan', color: 'Grey' },
  },
  {
    id: 'd4', name: 'Imran Khan', gender: 'male', phone: '+91 90000 00004', rating: 4.6,
    vehicleClass: 'premium',
    vehicleDetails: { model: 'Toyota Etios', number: 'KA 03 GH 4004', type: 'sedan', color: 'Black' },
  },
  {
    id: 'd5', name: 'Meena Iyer', gender: 'female', phone: '+91 90000 00005', rating: 4.9,
    vehicleClass: 'luxury',
    vehicleDetails: { model: 'Toyota Innova Crysta', number: 'KA 05 JK 5005', type: 'suv', color: 'Pearl White' },
  },
  {
    id: 'd6', name: 'Arjun Singh', gender: 'male', phone: '+91 90000 00006', rating: 4.8,
    vehicleClass: 'luxury',
    vehicleDetails: { model: 'Mahindra XUV700', number: 'KA 05 LM 6006', type: 'suv', color: 'Black' },
  },
];
