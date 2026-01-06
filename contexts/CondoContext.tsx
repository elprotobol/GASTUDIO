
import React, { createContext, useContext, useState, ReactNode } from 'react';
import { 
  Building, Owner, Service, Apartment, Invoice, Payment, Notification, GlobalState, 
  InvoiceStatus, PaymentStatus 
} from '../types';
import { 
  initialBuildings, initialOwners, initialServices, initialApartments, 
  initialInvoices, initialNotifications, initialPayments 
} from '../services/mockData';

interface CondoContextType extends GlobalState {
  addBuilding: (b: Building) => void;
  deleteBuilding: (id: string) => void;
  addOwner: (o: Owner) => void;
  deleteOwner: (id: string) => void;
  addService: (s: Service) => void;
  deleteService: (id: string) => void;
  addApartment: (a: Apartment) => void;
  updateApartment: (a: Apartment) => void;
  deleteApartment: (id: string) => void;
  addBulkApartments: (apts: Apartment[]) => void;
  createInvoice: (i: Invoice) => void;
  createBulkInvoices: (invoices: Invoice[]) => void;
  addPayment: (p: Payment) => void;
  updatePaymentStatus: (id: string, status: PaymentStatus) => void;
  addNotification: (n: Notification) => void;
  getApartmentDebt: (aptId: string) => number;
}

const CondoContext = createContext<CondoContextType | undefined>(undefined);

export const CondoProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [buildings, setBuildings] = useState<Building[]>(initialBuildings);
  const [owners, setOwners] = useState<Owner[]>(initialOwners);
  const [services, setServices] = useState<Service[]>(initialServices);
  const [apartments, setApartments] = useState<Apartment[]>(initialApartments);
  const [invoices, setInvoices] = useState<Invoice[]>(initialInvoices);
  const [payments, setPayments] = useState<Payment[]>(initialPayments);
  const [notifications, setNotifications] = useState<Notification[]>(initialNotifications);

  // -- Actions --
  const addBuilding = (b: Building) => setBuildings(prev => [...prev, b]);
  const deleteBuilding = (id: string) => setBuildings(prev => prev.filter(b => b.id !== id));

  const addOwner = (o: Owner) => setOwners(prev => [...prev, o]);
  const deleteOwner = (id: string) => setOwners(prev => prev.filter(o => o.id !== id));

  const addService = (s: Service) => setServices(prev => [...prev, s]);
  const deleteService = (id: string) => setServices(prev => prev.filter(s => s.id !== id));
  
  const addApartment = (a: Apartment) => setApartments(prev => [...prev, a]);
  const updateApartment = (updatedApt: Apartment) => {
    setApartments(prev => prev.map(a => a.id === updatedApt.id ? updatedApt : a));
  };
  const deleteApartment = (id: string) => setApartments(prev => prev.filter(a => a.id !== id));

  const addBulkApartments = (apts: Apartment[]) => setApartments(prev => [...prev, ...apts]);
  
  const createInvoice = (i: Invoice) => setInvoices(prev => [...prev, i]);
  
  const createBulkInvoices = (newInvoices: Invoice[]) => {
    setInvoices(prev => [...prev, ...newInvoices]);
  };

  const addPayment = (p: Payment) => setPayments(prev => [...prev, p]);

  const updatePaymentStatus = (paymentId: string, status: PaymentStatus) => {
    setPayments(prev => prev.map(p => p.id === paymentId ? { ...p, status } : p));
    
    // If approved, update invoice status
    if (status === PaymentStatus.APPROVED) {
      const payment = payments.find(p => p.id === paymentId);
      if (payment) {
        setInvoices(prev => prev.map(inv => 
          inv.id === payment.invoiceId ? { ...inv, status: InvoiceStatus.PAID } : inv
        ));
      }
    }
  };

  const addNotification = (n: Notification) => setNotifications(prev => [n, ...prev]);

  const getApartmentDebt = (aptId: string) => {
    return invoices
      .filter(inv => inv.apartmentId === aptId && inv.status !== InvoiceStatus.PAID && inv.status !== InvoiceStatus.CANCELLED)
      .reduce((sum, inv) => sum + inv.totalAmount, 0);
  };

  return (
    <CondoContext.Provider value={{
      buildings, owners, services, apartments, invoices, payments, notifications,
      addBuilding, deleteBuilding,
      addOwner, deleteOwner,
      addService, deleteService,
      addApartment, updateApartment, deleteApartment, addBulkApartments,
      createInvoice, createBulkInvoices,
      addPayment, updatePaymentStatus, addNotification, getApartmentDebt
    }}>
      {children}
    </CondoContext.Provider>
  );
};

export const useCondo = () => {
  const context = useContext(CondoContext);
  if (!context) throw new Error("useCondo must be used within a CondoProvider");
  return context;
};
