
import React from 'react';
import { useCondo } from '../contexts/CondoContext';
import { PaymentStatus } from '../types';

export const PaymentsView: React.FC = () => {
  const { payments, updatePaymentStatus, owners, invoices } = useCondo();

  const pendingPayments = payments.filter(p => p.status === PaymentStatus.PENDING_APPROVAL);

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
        <h3 className="text-lg font-bold text-gray-800 mb-4">Pending Approvals</h3>
        
        {pendingPayments.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No payments waiting for approval.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-gray-200 text-gray-500 text-sm">
                  <th className="pb-3">Date</th>
                  <th className="pb-3">Owner</th>
                  <th className="pb-3">Reference</th>
                  <th className="pb-3">Amount</th>
                  <th className="pb-3">Invoice Total</th>
                  <th className="pb-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {pendingPayments.map(p => {
                  const owner = owners.find(o => o.id === p.ownerId);
                  const invoice = invoices.find(i => i.id === p.invoiceId);
                  return (
                    <tr key={p.id} className="hover:bg-gray-50">
                      <td className="py-3 text-sm">{p.date}</td>
                      <td className="py-3 text-sm font-medium text-gray-900">{owner?.name || 'Unknown'}</td>
                      <td className="py-3 text-sm font-mono text-gray-600">{p.reference}</td>
                      <td className="py-3 text-sm font-bold text-green-600">${p.amount}</td>
                      <td className="py-3 text-sm text-gray-500">${invoice?.totalAmount}</td>
                      <td className="py-3 text-right space-x-2">
                        <button 
                          onClick={() => updatePaymentStatus(p.id, PaymentStatus.APPROVED)}
                          className="px-3 py-1 bg-green-100 text-green-700 text-xs font-semibold rounded hover:bg-green-200"
                        >
                          Approve
                        </button>
                        <button 
                          onClick={() => updatePaymentStatus(p.id, PaymentStatus.REJECTED)}
                          className="px-3 py-1 bg-red-100 text-red-700 text-xs font-semibold rounded hover:bg-red-200"
                        >
                          Reject
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
        <h3 className="text-lg font-bold text-gray-800 mb-4">Payment History</h3>
        <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-gray-200 text-gray-500 text-sm">
                  <th className="pb-3">Date</th>
                  <th className="pb-3">Owner</th>
                  <th className="pb-3">Amount</th>
                  <th className="pb-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {payments.filter(p => p.status !== PaymentStatus.PENDING_APPROVAL).map(p => (
                   <tr key={p.id}>
                      <td className="py-3 text-sm">{p.date}</td>
                      <td className="py-3 text-sm">{owners.find(o => o.id === p.ownerId)?.name}</td>
                      <td className="py-3 text-sm">${p.amount}</td>
                      <td className="py-3 text-sm">
                        <span className={`px-2 py-0.5 rounded text-xs ${p.status === 'APPROVED' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                          {p.status}
                        </span>
                      </td>
                   </tr>
                ))}
              </tbody>
            </table>
        </div>
      </div>
    </div>
  );
};
