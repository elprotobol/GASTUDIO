
import React, { useState } from 'react';
import { useCondo } from '../contexts/CondoContext';
import { PaymentStatus } from '../types';

export const OwnerPortal: React.FC = () => {
  const { owners, invoices, apartments, addPayment } = useCondo();
  const [currentOwnerId, setCurrentOwnerId] = useState<string>('o1'); // Simulating logged in user
  const [paymentAmount, setPaymentAmount] = useState<string>('');
  const [reference, setReference] = useState<string>('');
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<string>('');

  // Get data for this owner
  const myApartments = apartments.filter(a => a.ownerId === currentOwnerId);
  const myApartmentIds = myApartments.map(a => a.id);
  const myInvoices = invoices.filter(inv => myApartmentIds.includes(inv.apartmentId));
  
  const unpaidInvoices = myInvoices.filter(inv => inv.status !== 'PAID' && inv.status !== 'CANCELLED');

  const handleSubmitPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInvoiceId) return;

    addPayment({
      id: `pay-${Date.now()}`,
      invoiceId: selectedInvoiceId,
      ownerId: currentOwnerId,
      amount: parseFloat(paymentAmount),
      date: new Date().toISOString().split('T')[0],
      method: 'Bank Transfer',
      reference: reference,
      status: PaymentStatus.PENDING_APPROVAL
    });

    alert('Payment reported successfully! Waiting for admin approval.');
    setPaymentAmount('');
    setReference('');
    setSelectedInvoiceId('');
  };

  return (
    <div className="space-y-6">
      <div className="bg-indigo-600 p-6 rounded-xl text-white shadow-md">
        <h2 className="text-2xl font-bold">Owner Portal</h2>
        <p className="text-indigo-100">Welcome, {owners.find(o => o.id === currentOwnerId)?.name || 'Owner'}</p>
        
        {/* Simple User Switcher for Demo */}
        <div className="mt-4">
           <label className="text-xs uppercase tracking-wide text-indigo-200">Simulate User:</label>
           <select 
             className="ml-2 bg-indigo-700 border-none text-white text-sm rounded p-1"
             value={currentOwnerId}
             onChange={(e) => setCurrentOwnerId(e.target.value)}
           >
             {owners.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}
           </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Unpaid Invoices List */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Pending Bills</h3>
          {unpaidInvoices.length === 0 ? (
            <p className="text-gray-500">You have no pending bills.</p>
          ) : (
            <div className="space-y-3">
              {unpaidInvoices.map(inv => (
                <div 
                  key={inv.id} 
                  className={`p-4 border rounded-lg cursor-pointer transition-all ${selectedInvoiceId === inv.id ? 'border-indigo-500 ring-1 ring-indigo-500 bg-indigo-50' : 'border-gray-200 hover:border-indigo-300'}`}
                  onClick={() => {
                    setSelectedInvoiceId(inv.id);
                    setPaymentAmount(inv.totalAmount.toString());
                  }}
                >
                  <div className="flex justify-between font-semibold">
                    <span>{new Date(inv.year, inv.month).toLocaleString('default', { month: 'long', year: 'numeric' })}</span>
                    <span className="text-red-600">${inv.totalAmount}</span>
                  </div>
                  <p className="text-sm text-gray-500">Due: {inv.dueDate}</p>
                  <p className="text-xs text-gray-400 mt-1">Apt: {apartments.find(a => a.id === inv.apartmentId)?.number}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Payment Reporting Form */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Report Payment</h3>
          <form onSubmit={handleSubmitPayment} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Selected Invoice</label>
              <input 
                type="text" 
                disabled 
                className="w-full bg-gray-100 border border-gray-300 rounded-lg p-2 text-gray-500"
                value={selectedInvoiceId ? `Invoice #${selectedInvoiceId}` : 'Select an invoice from the list'}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Amount Paid</label>
              <input 
                type="number" 
                required
                className="w-full border border-gray-300 rounded-lg p-2"
                value={paymentAmount}
                onChange={(e) => setPaymentAmount(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Transaction Reference / ID</label>
              <input 
                type="text" 
                required
                placeholder="e.g. 123456789"
                className="w-full border border-gray-300 rounded-lg p-2"
                value={reference}
                onChange={(e) => setReference(e.target.value)}
              />
            </div>

            <button 
              type="submit"
              disabled={!selectedInvoiceId}
              className="w-full bg-indigo-600 text-white font-semibold py-2 rounded-lg hover:bg-indigo-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              Notify Payment
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
