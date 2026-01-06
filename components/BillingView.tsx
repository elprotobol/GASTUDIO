
import React, { useState, useMemo, useEffect } from 'react';
import { useCondo } from '../contexts/CondoContext';
import { Invoice, InvoiceStatus } from '../types';
import { Calendar, Building2, CheckSquare, Square, ChevronDown, ChevronUp, FileText, Search } from 'lucide-react';

export const BillingView: React.FC = () => {
  const { buildings, apartments, services, createBulkInvoices, invoices, owners } = useCondo();
  
  // -- Generation Form State --
  const [selectedBuildingId, setSelectedBuildingId] = useState<string>('');
  const [billingMonth, setBillingMonth] = useState<number>(new Date().getMonth());
  const [billingYear, setBillingYear] = useState<number>(new Date().getFullYear());
  const [selectedApartmentIds, setSelectedApartmentIds] = useState<Set<string>>(new Set());

  // -- History View State --
  const [expandedBatchKey, setExpandedBatchKey] = useState<string | null>(null);

  // Derived state: Apartments for the selected building
  const availableApartments = useMemo(() => {
    if (!selectedBuildingId) return [];
    return apartments.filter(a => a.buildingId === selectedBuildingId);
  }, [selectedBuildingId, apartments]);

  // Effect: Auto-select all apartments when building changes
  useEffect(() => {
    if (availableApartments.length > 0) {
      setSelectedApartmentIds(new Set(availableApartments.map(a => a.id)));
    } else {
      setSelectedApartmentIds(new Set());
    }
  }, [availableApartments]);

  // Toggle Selection Logic
  const toggleApartment = (id: string) => {
    const newSet = new Set(selectedApartmentIds);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    setSelectedApartmentIds(newSet);
  };

  const toggleAll = () => {
    if (selectedApartmentIds.size === availableApartments.length) {
      setSelectedApartmentIds(new Set());
    } else {
      setSelectedApartmentIds(new Set(availableApartments.map(a => a.id)));
    }
  };

  const handleGenerate = () => {
    if (!selectedBuildingId || selectedApartmentIds.size === 0) return;

    const targetApartments = availableApartments.filter(a => selectedApartmentIds.has(a.id));
    
    const newInvoices: Invoice[] = targetApartments.map(apt => {
      // Calculate total based on assigned services
      const aptServices = services.filter(s => apt.serviceIds.includes(s.id));
      // Fallback if no services assigned, use a default fee for demo purposes if empty
      const servicesToBill = aptServices.length > 0 ? aptServices : services.filter(s => s.name === 'Condominium Fee');
      
      const items = servicesToBill.map(s => ({ description: s.name, amount: s.defaultCost }));
      const totalAmount = items.reduce((sum, item) => sum + item.amount, 0);

      return {
        id: `inv-${Date.now()}-${apt.id}-${Math.random().toString(36).substr(2, 5)}`,
        apartmentId: apt.id,
        buildingId: selectedBuildingId,
        month: billingMonth,
        year: billingYear,
        items,
        totalAmount,
        status: InvoiceStatus.PENDING,
        createdAt: new Date().toISOString().split('T')[0], // Used for grouping batches
        dueDate: new Date(new Date().setDate(new Date().getDate() + 15)).toISOString().split('T')[0]
      };
    });

    createBulkInvoices(newInvoices);
    // Reset selection slightly to indicate success visually or show toast (alert for now)
    alert(`Successfully generated ${newInvoices.length} invoices for ${new Date(billingYear, billingMonth).toLocaleString('default', { month: 'long', year: 'numeric' })}.`);
  };

  // -- Grouping Logic for History View --
  // Group by: Building -> Year/Month -> CreatedDate (Batch)
  const groupedHistory = useMemo(() => {
    const groups: Record<string, {
      key: string;
      buildingName: string;
      periodLabel: string;
      date: string;
      totalAmount: number;
      count: number;
      invoices: Invoice[];
    }> = {};

    // Sort invoices by date desc
    const sortedInvoices = [...invoices].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    sortedInvoices.forEach(inv => {
      const building = buildings.find(b => b.id === inv.buildingId);
      const buildingName = building ? building.name : 'Unknown Building';
      const periodLabel = new Date(inv.year, inv.month).toLocaleString('default', { month: 'long', year: 'numeric' });
      
      // Key defines a "Batch": Same Building, Same Billing Period, Same Generation Date
      const batchKey = `${inv.buildingId}-${inv.year}-${inv.month}-${inv.createdAt}`;

      if (!groups[batchKey]) {
        groups[batchKey] = {
          key: batchKey,
          buildingName,
          periodLabel,
          date: inv.createdAt,
          totalAmount: 0,
          count: 0,
          invoices: []
        };
      }

      groups[batchKey].totalAmount += inv.totalAmount;
      groups[batchKey].count += 1;
      groups[batchKey].invoices.push(inv);
    });

    return Object.values(groups);
  }, [invoices, buildings]);

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      
      {/* --- GENERATION PANEL --- */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="bg-gray-50 px-6 py-4 border-b border-gray-200 flex items-center gap-2">
          <FileText className="text-blue-600" size={20} />
          <h3 className="text-lg font-bold text-gray-800">Generate Invoices</h3>
        </div>
        
        <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Col: Settings */}
          <div className="lg:col-span-4 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">1. Select Building</label>
              <div className="relative">
                <Building2 className="absolute left-3 top-2.5 text-gray-400" size={18} />
                <select 
                  className="w-full border-gray-300 rounded-lg shadow-sm focus:border-blue-500 focus:ring-blue-500 pl-10 p-2 border"
                  value={selectedBuildingId}
                  onChange={(e) => setSelectedBuildingId(e.target.value)}
                >
                  <option value="">-- Select Building --</option>
                  {buildings.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                </select>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Month</label>
                <select 
                  className="w-full border-gray-300 rounded-lg shadow-sm focus:border-blue-500 focus:ring-blue-500 p-2 border"
                  value={billingMonth}
                  onChange={(e) => setBillingMonth(Number(e.target.value))}
                >
                  {Array.from({ length: 12 }).map((_, i) => (
                    <option key={i} value={i}>{new Date(0, i).toLocaleString('default', { month: 'long' })}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Year</label>
                <input 
                  type="number" 
                  className="w-full border-gray-300 rounded-lg shadow-sm focus:border-blue-500 focus:ring-blue-500 p-2 border"
                  value={billingYear}
                  onChange={(e) => setBillingYear(Number(e.target.value))}
                />
              </div>
            </div>

            <div className="pt-4">
               <button
                 onClick={handleGenerate}
                 disabled={!selectedBuildingId || selectedApartmentIds.size === 0}
                 className="w-full bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors shadow-sm flex items-center justify-center gap-2 font-medium"
               >
                 <FileText size={18} />
                 Generate {selectedApartmentIds.size > 0 ? `(${selectedApartmentIds.size})` : ''} Invoices
               </button>
            </div>
          </div>

          {/* Right Col: Apartment Selection */}
          <div className="lg:col-span-8 border rounded-lg overflow-hidden flex flex-col h-[300px]">
             <div className="bg-gray-50 px-4 py-2 border-b flex justify-between items-center">
                <span className="text-sm font-semibold text-gray-700">2. Select Apartments to Bill</span>
                {availableApartments.length > 0 && (
                  <button 
                    onClick={toggleAll} 
                    className="text-xs text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1"
                  >
                    {selectedApartmentIds.size === availableApartments.length ? <CheckSquare size={14}/> : <Square size={14}/>}
                    {selectedApartmentIds.size === availableApartments.length ? 'Deselect All' : 'Select All'}
                  </button>
                )}
             </div>
             
             <div className="overflow-y-auto flex-1 p-2 bg-white">
                {availableApartments.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-gray-400">
                    <Building2 size={48} className="mb-2 opacity-20" />
                    <p>Select a building to view units</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                    {availableApartments.map(apt => {
                      const isSelected = selectedApartmentIds.has(apt.id);
                      return (
                        <div 
                          key={apt.id}
                          onClick={() => toggleApartment(apt.id)}
                          className={`
                            cursor-pointer p-2 rounded border flex items-center gap-3 transition-all select-none
                            ${isSelected ? 'bg-blue-50 border-blue-200 text-blue-800' : 'bg-white border-gray-100 hover:bg-gray-50'}
                          `}
                        >
                          <div className={`text-blue-600 ${isSelected ? 'opacity-100' : 'opacity-40'}`}>
                            {isSelected ? <CheckSquare size={18} /> : <Square size={18} />}
                          </div>
                          <div>
                            <div className="font-bold text-sm">{apt.number}</div>
                            <div className="text-xs opacity-70">Floor {apt.floor}</div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
             </div>
          </div>
        </div>
      </div>

      {/* --- HISTORY / BATCHES PANEL --- */}
      <div>
        <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
           <Calendar size={24} className="text-gray-600"/>
           Billing Batches & History
        </h3>
        
        <div className="space-y-4">
          {groupedHistory.length === 0 && (
            <div className="text-center py-12 bg-white rounded-xl border border-dashed border-gray-300 text-gray-400">
              No invoice batches generated yet.
            </div>
          )}

          {groupedHistory.map(group => {
            const isExpanded = expandedBatchKey === group.key;
            
            return (
              <div key={group.key} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden transition-all">
                {/* Batch Header / Summary Card */}
                <div 
                  className="p-4 cursor-pointer hover:bg-gray-50 flex flex-col md:flex-row md:items-center justify-between gap-4"
                  onClick={() => setExpandedBatchKey(isExpanded ? null : group.key)}
                >
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-indigo-50 text-indigo-600 rounded-lg">
                      <Building2 size={20} />
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-800 text-lg">{group.buildingName}</h4>
                      <p className="text-sm text-gray-500 flex items-center gap-2">
                        <span>Period: <strong className="text-gray-700">{group.periodLabel}</strong></span>
                        <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
                        <span>Generated: {group.date}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-6">
                    <div className="text-right">
                       <p className="text-xs text-gray-500 uppercase font-semibold">Total Billed</p>
                       <p className="text-xl font-bold text-gray-900">${group.totalAmount.toLocaleString()}</p>
                    </div>
                    <div className="text-right border-l pl-6 hidden md:block">
                       <p className="text-xs text-gray-500 uppercase font-semibold">Invoices</p>
                       <p className="text-xl font-bold text-gray-900">{group.count}</p>
                    </div>
                    <div className="text-gray-400 pl-2">
                      {isExpanded ? <ChevronUp size={24} /> : <ChevronDown size={24} />}
                    </div>
                  </div>
                </div>

                {/* Drill Down Content (Table) */}
                {isExpanded && (
                  <div className="border-t border-gray-200 bg-gray-50 p-4 animate-in slide-in-from-top-2 duration-200">
                    <div className="overflow-x-auto bg-white rounded-lg border border-gray-200 shadow-sm">
                      <table className="w-full text-left text-sm">
                         <thead className="bg-gray-100 text-gray-600 font-semibold uppercase text-xs">
                           <tr>
                             <th className="p-3">Apt Unit</th>
                             <th className="p-3">Owner</th>
                             <th className="p-3">Description / Items</th>
                             <th className="p-3">Status</th>
                             <th className="p-3 text-right">Amount</th>
                           </tr>
                         </thead>
                         <tbody className="divide-y divide-gray-100">
                           {group.invoices.sort((a,b) => {
                             // Sort by apt number
                             const aptA = apartments.find(ap => ap.id === a.apartmentId)?.number || '';
                             const aptB = apartments.find(ap => ap.id === b.apartmentId)?.number || '';
                             return aptA.localeCompare(aptB);
                           }).map(inv => {
                             const apt = apartments.find(a => a.id === inv.apartmentId);
                             const owner = owners.find(o => o.id === apt?.ownerId);
                             
                             return (
                               <tr key={inv.id} className="hover:bg-blue-50/50 transition-colors">
                                 <td className="p-3 font-bold text-gray-800">{apt?.number}</td>
                                 <td className="p-3 text-gray-600">{owner?.name || <span className="italic text-gray-400">Vacant</span>}</td>
                                 <td className="p-3 text-gray-500 truncate max-w-xs">
                                   {inv.items.map(i => i.description).join(', ')}
                                 </td>
                                 <td className="p-3">
                                   <span className={`px-2 py-1 rounded-full text-xs font-medium 
                                     ${inv.status === InvoiceStatus.PAID ? 'bg-green-100 text-green-700' : 
                                       inv.status === InvoiceStatus.OVERDUE ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}
                                   `}>
                                     {inv.status}
                                   </span>
                                 </td>
                                 <td className="p-3 text-right font-mono font-medium">${inv.totalAmount}</td>
                               </tr>
                             );
                           })}
                         </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
