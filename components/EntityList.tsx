
import React, { useState } from 'react';
import { useCondo } from '../contexts/CondoContext';
import { Building, Owner, Service, Apartment } from '../types';
import { Building2, User, Check, Info, Edit, Trash2 } from 'lucide-react';

export const EntityList: React.FC<{ type: 'BUILDINGS' | 'OWNERS' | 'SERVICES' | 'APARTMENTS' }> = ({ type }) => {
  const { 
    buildings, owners, services, apartments, 
    addBuilding, deleteBuilding,
    addOwner, deleteOwner,
    addService, deleteService,
    addApartment, updateApartment, deleteApartment, addBulkApartments 
  } = useCondo();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Generic form state
  const [formData, setFormData] = useState<any>({});
  const [selectedApartmentId, setSelectedApartmentId] = useState<string>('NEW');

  // Delete Handler
  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent triggering card clicks if any
    if (!window.confirm('Are you sure you want to delete this item? This action cannot be undone.')) return;

    if (type === 'BUILDINGS') deleteBuilding(id);
    if (type === 'OWNERS') deleteOwner(id);
    if (type === 'SERVICES') deleteService(id);
    if (type === 'APARTMENTS') deleteApartment(id);
  };

  const handleSave = () => {
    const id = formData.id || Date.now().toString(); // Use existing ID if editing
    
    if (type === 'BUILDINGS') {
      const floors = Number(formData.floors);
      const unitsPerFloor = Number(formData.unitsPerFloor || 0);
      
      // Add the building
      addBuilding({ ...formData, id, floors } as Building);

      // Auto-generate apartments if unitsPerFloor > 0
      if (unitsPerFloor > 0) {
        const newApartments: Apartment[] = [];
        for (let f = 1; f <= floors; f++) {
          for (let u = 1; u <= unitsPerFloor; u++) {
            const unitNumber = u.toString().padStart(2, '0');
            const aptNumber = `${f}${unitNumber}`;
            
            newApartments.push({
              id: `${id}-f${f}-u${u}`,
              buildingId: id,
              floor: f,
              number: aptNumber,
              ownerId: null,
              serviceIds: [] 
            });
          }
        }
        addBulkApartments(newApartments);
      }
    }

    if (type === 'OWNERS') addOwner({ ...formData, id } as Owner);
    if (type === 'SERVICES') addService({ ...formData, id, defaultCost: Number(formData.defaultCost) } as Service);
    
    if (type === 'APARTMENTS') {
      const apartmentData = {
        ...formData,
        id, // This will be the existing ID if we are updating
        serviceIds: formData.serviceIds || [],
        floor: Number(formData.floor)
      } as Apartment;

      if (selectedApartmentId !== 'NEW') {
        // We are updating an existing apartment
        updateApartment(apartmentData);
      } else {
        // We are creating a new one
        addApartment(apartmentData);
      }
    }
    
    setIsModalOpen(false);
    setFormData({});
    setSelectedApartmentId('NEW');
  };

  const toggleService = (serviceId: string) => {
    const currentServices = formData.serviceIds || [];
    if (currentServices.includes(serviceId)) {
      setFormData({ ...formData, serviceIds: currentServices.filter((id: string) => id !== serviceId) });
    } else {
      setFormData({ ...formData, serviceIds: [...currentServices, serviceId] });
    }
  };

  // Handle selecting a unit from the combobox
  const handleUnitSelection = (val: string) => {
    setSelectedApartmentId(val);
    if (val === 'NEW') {
      // Clear specific fields but keep building/floor
      setFormData({
        ...formData,
        id: undefined,
        number: '',
        ownerId: '',
        serviceIds: []
      });
    } else {
      // Find and populate existing data
      const apt = apartments.find(a => a.id === val);
      if (apt) {
        setFormData({
          ...formData,
          id: apt.id,
          number: apt.number,
          ownerId: apt.ownerId || '',
          serviceIds: apt.serviceIds
        });
      }
    }
  };

  const renderForm = () => {
    switch(type) {
      case 'BUILDINGS':
        return (
          <>
            <label className="block text-sm text-gray-600 mb-1">Building Name</label>
            <input placeholder="e.g. Sunset Towers" className="w-full border p-2 mb-3 rounded" onChange={e => setFormData({...formData, name: e.target.value})} />
            
            <label className="block text-sm text-gray-600 mb-1">Address</label>
            <input placeholder="Address" className="w-full border p-2 mb-3 rounded" onChange={e => setFormData({...formData, address: e.target.value})} />
            
            <div className="flex gap-4">
              <div className="flex-1">
                <label className="block text-sm text-gray-600 mb-1">Total Floors</label>
                <input type="number" placeholder="e.g. 10" className="w-full border p-2 mb-2 rounded" onChange={e => setFormData({...formData, floors: e.target.value})} />
              </div>
              <div className="flex-1">
                <label className="block text-sm text-gray-600 mb-1">Units per Floor</label>
                <input 
                  type="number" 
                  placeholder="Optional: Auto-generate" 
                  className="w-full border p-2 mb-2 rounded bg-blue-50 border-blue-200" 
                  onChange={e => setFormData({...formData, unitsPerFloor: e.target.value})} 
                  title="Enter a number to automatically create apartments for all floors"
                />
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-1">* Entering "Units per Floor" will automatically generate apartments (e.g. 101, 102...).</p>
          </>
        );
      case 'OWNERS':
        return (
          <>
            <input placeholder="Name" className="w-full border p-2 mb-2 rounded" onChange={e => setFormData({...formData, name: e.target.value})} />
            <input placeholder="Email" className="w-full border p-2 mb-2 rounded" onChange={e => setFormData({...formData, email: e.target.value})} />
            <input placeholder="Phone" className="w-full border p-2 mb-2 rounded" onChange={e => setFormData({...formData, phone: e.target.value})} />
          </>
        );
      case 'SERVICES':
        return (
          <>
             <input placeholder="Name" className="w-full border p-2 mb-2 rounded" onChange={e => setFormData({...formData, name: e.target.value})} />
             <input type="number" placeholder="Default Cost" className="w-full border p-2 mb-2 rounded" onChange={e => setFormData({...formData, defaultCost: e.target.value})} />
             <input placeholder="Description" className="w-full border p-2 mb-2 rounded" onChange={e => setFormData({...formData, description: e.target.value})} />
          </>
        );
      case 'APARTMENTS':
         const selectedBuilding = buildings.find(b => b.id === formData.buildingId);
         const selectedFloor = formData.floor ? Number(formData.floor) : null;
         
         // Filter existing apartments for the context view
         const existingOnFloor = apartments.filter(a => 
           a.buildingId === formData.buildingId && a.floor === selectedFloor
         );

         return (
           <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Building</label>
                <select 
                  className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none" 
                  onChange={e => {
                    setFormData({...formData, buildingId: e.target.value, floor: ''});
                    setSelectedApartmentId('NEW');
                  }} 
                  value={formData.buildingId || ''}
                >
                   <option value="">Select Building</option>
                   {buildings.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Floor</label>
                {selectedBuilding ? (
                   <select 
                      className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none" 
                      onChange={e => {
                        setFormData({...formData, floor: e.target.value});
                        setSelectedApartmentId('NEW');
                      }}
                      value={formData.floor || ''}
                   >
                      <option value="">Select Floor</option>
                      {Array.from({ length: selectedBuilding.floors }, (_, i) => i + 1).map(floor => (
                          <option key={floor} value={floor}>Floor {floor}</option>
                      ))}
                   </select>
                ) : (
                   <div className="w-full border p-2 rounded bg-gray-50 text-gray-400 text-sm flex items-center px-3">
                      Select a building first
                   </div>
                )}
              </div>

              {/* --- New Feature: Combobox to select Existing vs New --- */}
              {selectedBuilding && selectedFloor && (
                 <div className="bg-indigo-50 p-4 rounded-lg border border-indigo-100">
                    <label className="block text-sm font-bold text-indigo-900 mb-2">Select Unit / Action</label>
                    <select
                      className="w-full border border-indigo-300 p-2 rounded focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
                      value={selectedApartmentId}
                      onChange={(e) => handleUnitSelection(e.target.value)}
                    >
                      <option value="NEW">+ Create New Unit</option>
                      {existingOnFloor.length > 0 && <option disabled>──────────</option>}
                      {existingOnFloor.map(apt => {
                         const owner = owners.find(o => o.id === apt.ownerId);
                         return (
                           <option key={apt.id} value={apt.id}>
                             {apt.number} {owner ? `(Owner: ${owner.name})` : '(Vacant)'}
                           </option>
                         );
                      })}
                    </select>
                 </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Apartment Number</label>
                  <input 
                    placeholder="e.g. 101" 
                    className={`w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none ${selectedApartmentId !== 'NEW' ? 'bg-gray-100 text-gray-500 cursor-not-allowed' : ''}`}
                    onChange={e => setFormData({...formData, number: e.target.value})} 
                    value={formData.number || ''}
                    readOnly={selectedApartmentId !== 'NEW'} // Prevent changing number of existing unit here
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Owner</label>
                  <select 
                    className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none" 
                    onChange={e => setFormData({...formData, ownerId: e.target.value})}
                    value={formData.ownerId || ''}
                  >
                     <option value="">Vacant (No Owner)</option>
                     {owners.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}
                  </select>
                </div>
              </div>

              {/* --- Services Selection --- */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Associated Services</label>
                <div className="grid grid-cols-1 gap-2 bg-gray-50 p-3 rounded-lg border border-gray-200 max-h-32 overflow-y-auto">
                  {services.length === 0 && <p className="text-xs text-gray-400">No services defined yet.</p>}
                  {services.map(service => {
                    const isSelected = (formData.serviceIds || []).includes(service.id);
                    return (
                      <div 
                        key={service.id} 
                        onClick={() => toggleService(service.id)}
                        className={`flex items-center justify-between p-2 rounded cursor-pointer border transition-colors ${isSelected ? 'bg-indigo-50 border-indigo-200' : 'bg-white border-gray-100 hover:border-gray-300'}`}
                      >
                        <div className="flex items-center gap-2">
                          <div className={`w-4 h-4 rounded border flex items-center justify-center ${isSelected ? 'bg-indigo-600 border-indigo-600' : 'border-gray-300 bg-white'}`}>
                            {isSelected && <Check size={10} className="text-white" />}
                          </div>
                          <span className={`text-sm ${isSelected ? 'text-indigo-900 font-medium' : 'text-gray-600'}`}>{service.name}</span>
                        </div>
                        <span className="text-xs font-mono text-gray-500">${service.defaultCost}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
           </div>
         );
    }
  };

  const renderContent = () => {
    if (type === 'APARTMENTS') {
      return (
        <div className="space-y-8">
          {buildings.map(building => {
            const buildingApts = apartments.filter(a => a.buildingId === building.id);
            if (buildingApts.length === 0) return null;

            // Group apartments by floor for this building
            const floorMap = new Map<number, Apartment[]>();
            buildingApts.forEach(apt => {
              const f = apt.floor;
              if (!floorMap.has(f)) floorMap.set(f, []);
              floorMap.get(f)?.push(apt);
            });

            // Sort floors
            const sortedFloors = Array.from(floorMap.keys()).sort((a, b) => a - b);

            return (
              <div key={building.id} className="bg-gray-50 p-6 rounded-xl border border-gray-100 relative group/building">
                <button 
                  onClick={(e) => handleDelete(building.id, e)}
                  // Because this is inside Apartments view but technically deletes the building reference visually, we should call Delete Building
                  // However, for consistency, the user likely wants to delete the building if the header is clicked, 
                  // but safely we should only add Delete on the Buildings view. 
                  // Let's add delete button to individual apartments instead.
                  className="absolute top-4 right-4 text-red-400 opacity-0 group-hover/building:opacity-100 hover:text-red-600 hover:bg-red-50 p-2 rounded transition-all"
                  title="Delete Building"
                >
                  {/* We are in apartments view, but deleting the whole building here might be unexpected. 
                      Let's stick to deleting individual apartments. */}
                </button>

                <div className="flex items-center gap-3 mb-4 border-b border-gray-200 pb-3">
                  <div className="p-2 bg-white rounded-lg shadow-sm text-blue-600">
                    <Building2 size={24} />
                  </div>
                  <div>
                     <h4 className="text-lg font-bold text-gray-800">{building.name}</h4>
                     <p className="text-xs text-gray-500">{building.address} • {buildingApts.length} Units • {building.floors} Floors</p>
                  </div>
                </div>
                
                <div className="space-y-4">
                  {sortedFloors.map(floorNum => (
                    <div key={floorNum} className="flex flex-col md:flex-row gap-4 border-b border-gray-200 pb-4 last:border-0">
                      <div className="w-24 pt-2">
                        <span className="text-xs font-bold uppercase text-gray-400">Floor {floorNum}</span>
                      </div>
                      <div className="flex-1 grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-3">
                         {floorMap.get(floorNum)?.sort((a, b) => a.number.localeCompare(b.number)).map(apt => {
                             const owner = owners.find(o => o.id === apt.ownerId);
                             const aptServices = services.filter(s => apt.serviceIds.includes(s.id));
                             
                             return (
                              <div key={apt.id} className="bg-white p-3 rounded-lg shadow-sm border border-gray-100 hover:shadow-md transition-all hover:border-blue-300 group relative">
                                <button 
                                  onClick={(e) => handleDelete(apt.id, e)}
                                  className="absolute top-1 right-1 text-red-400 opacity-0 group-hover:opacity-100 hover:text-red-600 p-1 rounded hover:bg-red-50 transition-all z-10"
                                  title="Delete Unit"
                                >
                                  <Trash2 size={14} />
                                </button>
                                
                                <div className="flex justify-between items-center mb-1">
                                   <span className="font-bold text-gray-800 group-hover:text-blue-600">{apt.number}</span>
                                   <div className={`w-2 h-2 rounded-full ${owner ? 'bg-green-400' : 'bg-gray-300'}`} title={owner ? 'Occupied' : 'Vacant'}></div>
                                </div>
                                <span className="text-xs text-gray-500 truncate block mb-1">
                                  {owner ? owner.name : 'Vacant'}
                                </span>
                                {aptServices.length > 0 && (
                                  <div className="flex flex-wrap gap-1 mt-1">
                                    {aptServices.slice(0, 2).map(s => (
                                      <span key={s.id} className="text-[10px] bg-gray-100 text-gray-500 px-1 rounded">{s.name}</span>
                                    ))}
                                    {aptServices.length > 2 && <span className="text-[10px] text-gray-400">+{aptServices.length - 2}</span>}
                                  </div>
                                )}
                              </div>
                             );
                         })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
          
          {/* Unassigned section */}
          {apartments.filter(a => !buildings.find(b => b.id === a.buildingId)).length > 0 && (
             <div className="bg-red-50 p-6 rounded-xl border border-red-100">
               <h4 className="text-lg font-bold text-red-800 mb-4">Unassigned Apartments</h4>
               <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                 {apartments.filter(a => !buildings.find(b => b.id === a.buildingId)).map(apt => (
                    <div key={apt.id} className="bg-white p-4 rounded-lg shadow-sm relative group">
                        <button 
                          onClick={(e) => handleDelete(apt.id, e)}
                          className="absolute top-2 right-2 text-red-400 opacity-0 group-hover:opacity-100 hover:text-red-600 p-1"
                        >
                           <Trash2 size={16} />
                        </button>
                       {apt.number}
                    </div>
                 ))}
               </div>
             </div>
          )}
        </div>
      );
    }

    // Default generic list for Buildings, Owners, Services
    const data = type === 'BUILDINGS' ? buildings : type === 'OWNERS' ? owners : services;
    
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {data.map((item: any) => (
          <div key={item.id} className="bg-white border p-6 rounded-xl shadow-sm hover:shadow-md transition-shadow relative group">
            <button 
              onClick={(e) => handleDelete(item.id, e)}
              className="absolute top-4 right-4 text-red-400 opacity-0 group-hover:opacity-100 hover:text-red-600 hover:bg-red-50 p-2 rounded transition-all"
              title="Delete"
            >
              <Trash2 size={20} />
            </button>
            <h4 className="font-bold text-lg text-gray-800 mb-2">{item.name || `Apt ${item.number}`}</h4>
            <p className="text-sm text-gray-500">{item.address || item.email || item.description || `Floor: ${item.floor}`}</p>
            {type === 'SERVICES' && <p className="text-green-600 font-bold mt-2">${item.defaultCost}</p>}
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
        <div className="flex justify-between items-center mb-6">
           <h3 className="text-2xl font-bold capitalize text-gray-800">{type.toLowerCase()}</h3>
           <button onClick={() => {
             setIsModalOpen(true);
             setSelectedApartmentId('NEW');
             setFormData({});
           }} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors shadow-sm">
             + Add / Edit
           </button>
        </div>
        
        {renderContent()}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 backdrop-blur-sm">
          <div className="bg-white p-8 rounded-xl w-96 shadow-2xl max-h-[90vh] overflow-hidden flex flex-col">
            <h3 className="text-xl font-bold mb-4 text-gray-800 shrink-0">
               {type === 'APARTMENTS' ? 'Manage Apartment' : `Add New ${type.slice(0, -1).toLowerCase()}`}
            </h3>
            <div className="space-y-3 overflow-y-auto pr-1 grow">
               {renderForm()}
            </div>
            <div className="flex justify-end gap-3 mt-6 pt-4 border-t shrink-0">
              <button onClick={() => setIsModalOpen(false)} className="text-gray-500 hover:text-gray-700 px-4 py-2 font-medium">Cancel</button>
              <button onClick={handleSave} className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 font-medium shadow-sm">Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
