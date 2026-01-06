
import { Building, Owner, Service, Apartment, Invoice, Payment, Notification, InvoiceStatus, PaymentStatus } from '../types';

export const initialBuildings: Building[] = [
  { id: 'b1', name: 'Residencial Vista Azul', address: 'Av. Principal 123', floors: 5 },
  { id: 'b2', name: 'Torres del Sol', address: 'Calle 45, Norte', floors: 10 },
];

export const initialOwners: Owner[] = [
  { id: 'o1', name: 'Juan Perez', email: 'juan@example.com', phone: '555-0101' },
  { id: 'o2', name: 'Maria Garcia', email: 'maria@example.com', phone: '555-0102' },
  { id: 'o3', name: 'Carlos Lopez', email: 'carlos@example.com', phone: '555-0103' },
];

export const initialServices: Service[] = [
  { id: 's1', name: 'Condominium Fee', defaultCost: 100, description: 'General maintenance' },
  { id: 's2', name: 'Water', defaultCost: 25, description: 'Monthly water consumption' },
  { id: 's3', name: 'Parking Extra', defaultCost: 15, description: 'Additional parking spot' },
];

export const initialApartments: Apartment[] = [
  { id: 'a1', buildingId: 'b1', floor: 1, number: '101', ownerId: 'o1', serviceIds: ['s1', 's2'] },
  { id: 'a2', buildingId: 'b1', floor: 1, number: '102', ownerId: 'o2', serviceIds: ['s1', 's2'] },
  { id: 'a3', buildingId: 'b1', floor: 2, number: '201', ownerId: 'o3', serviceIds: ['s1', 's2', 's3'] },
];

export const initialInvoices: Invoice[] = [
  {
    id: 'inv1',
    apartmentId: 'a1',
    buildingId: 'b1',
    month: 9, // October (0-indexed)
    year: 2023,
    items: [{ description: 'Condominium Fee', amount: 100 }, { description: 'Water', amount: 25 }],
    totalAmount: 125,
    status: InvoiceStatus.OVERDUE,
    createdAt: '2023-10-01',
    dueDate: '2023-10-15'
  },
  {
    id: 'inv2',
    apartmentId: 'a2',
    buildingId: 'b1',
    month: 9, 
    year: 2023,
    items: [{ description: 'Condominium Fee', amount: 100 }],
    totalAmount: 100,
    status: InvoiceStatus.PAID,
    createdAt: '2023-10-01',
    dueDate: '2023-10-15'
  }
];

export const initialNotifications: Notification[] = [
  { id: 'n1', title: 'Elevator Maintenance', content: 'The elevator in Block A will be under maintenance on Tuesday.', date: '2023-10-25', type: 'ALERT' },
  { id: 'n2', title: 'Welcome', content: 'Welcome to the new digital management portal.', date: '2023-10-01', type: 'INFO' }
];

export const initialPayments: Payment[] = [];
