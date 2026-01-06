
export enum ViewState {
  DASHBOARD = 'DASHBOARD',
  BUILDINGS = 'BUILDINGS',
  APARTMENTS = 'APARTMENTS',
  OWNERS = 'OWNERS',
  SERVICES = 'SERVICES',
  BILLING = 'BILLING',
  PAYMENTS = 'PAYMENTS',
  OWNER_PORTAL = 'OWNER_PORTAL'
}

export interface Building {
  id: string;
  name: string;
  address: string;
  floors: number;
}

export interface Owner {
  id: string;
  name: string;
  email: string;
  phone: string;
}

export interface Service {
  id: string;
  name: string;
  defaultCost: number;
  description: string;
}

export interface Apartment {
  id: string;
  buildingId: string;
  floor: number;
  number: string;
  ownerId: string | null;
  serviceIds: string[]; // specific services assigned to this unit
}

export enum InvoiceStatus {
  PENDING = 'PENDING',
  PAID = 'PAID',
  OVERDUE = 'OVERDUE',
  CANCELLED = 'CANCELLED'
}

export interface InvoiceItem {
  description: string;
  amount: number;
}

export interface Invoice {
  id: string;
  apartmentId: string;
  buildingId: string;
  month: number; // 0-11
  year: number;
  items: InvoiceItem[];
  totalAmount: number;
  status: InvoiceStatus;
  createdAt: string;
  dueDate: string;
}

export enum PaymentStatus {
  PENDING_APPROVAL = 'PENDING_APPROVAL',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED'
}

export interface Payment {
  id: string;
  invoiceId: string;
  ownerId: string;
  amount: number;
  date: string;
  method: string;
  reference: string; // e.g., bank transfer ID
  status: PaymentStatus;
  notes?: string;
}

export interface Notification {
  id: string;
  title: string;
  content: string;
  date: string;
  type: 'INFO' | 'ALERT' | 'WARNING';
}

export interface GlobalState {
  buildings: Building[];
  owners: Owner[];
  services: Service[];
  apartments: Apartment[];
  invoices: Invoice[];
  payments: Payment[];
  notifications: Notification[];
}
