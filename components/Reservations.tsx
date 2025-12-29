import React, { useState, useEffect } from 'react';
import { Plus, Trash2, FileDown, Edit2, X, Calendar, Clock, MapPin } from 'lucide-react';
import { Reservation, ReservationType } from '../types';
import { loadFromStorage, saveToStorage } from '../services/storage';
import { exportReservationsPDF } from '../services/pdf';
import { translations, Language } from '../utils/translations';

const STORAGE_KEY = 'regus_reservations';

interface ReservationsProps {
  lang: Language;
}

const Reservations: React.FC<ReservationsProps> = ({ lang }) => {
  const t = translations[lang];
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [filterDate, setFilterDate] = useState<string>('');
  const [filterType, setFilterType] = useState<string>('All');
  
  // Form State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Omit<Reservation, 'id'>>({
    fullName: '',
    phone: '',
    email: '',
    type: ReservationType.MeetingRoom,
    roomNumber: '',
    date: new Date().toISOString().split('T')[0],
    startTime: '09:00',
    endTime: '10:00',
    notes: ''
  });

  useEffect(() => {
    const loaded = loadFromStorage<Reservation[]>(STORAGE_KEY, []);
    // Sort by date/time ascending
    loaded.sort((a, b) => new Date(a.date + 'T' + a.startTime).getTime() - new Date(b.date + 'T' + b.startTime).getTime());
    setReservations(loaded);
  }, []);

  useEffect(() => {
    saveToStorage(STORAGE_KEY, reservations);
  }, [reservations]);

  const handleSave = () => {
    if (!formData.fullName.trim() || !formData.date || !formData.startTime || !formData.endTime) return;

    if (editingId) {
      setReservations(reservations.map(res => res.id === editingId ? { ...res, ...formData } : res)
        .sort((a, b) => new Date(a.date + 'T' + a.startTime).getTime() - new Date(b.date + 'T' + b.startTime).getTime()));
    } else {
      const newRes: Reservation = {
        ...formData,
        id: crypto.randomUUID()
      };
      const newlist = [newRes, ...reservations];
      newlist.sort((a, b) => new Date(a.date + 'T' + a.startTime).getTime() - new Date(b.date + 'T' + b.startTime).getTime());
      setReservations(newlist);
    }
    closeModal();
  };

  const handleDelete = (id: string) => {
    if (confirm(t.common.confirmDelete)) {
      setReservations(reservations.filter(res => res.id !== id));
    }
  };

  const openEdit = (res: Reservation) => {
    setFormData({
      fullName: res.fullName,
      phone: res.phone,
      email: res.email,
      type: res.type,
      roomNumber: res.roomNumber,
      date: res.date,
      startTime: res.startTime,
      endTime: res.endTime,
      notes: res.notes
    });
    setEditingId(res.id);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
    setFormData({
      fullName: '',
      phone: '',
      email: '',
      type: ReservationType.MeetingRoom,
      roomNumber: '',
      date: new Date().toISOString().split('T')[0],
      startTime: '09:00',
      endTime: '10:00',
      notes: ''
    });
  };

  const handleExport = async () => {
    await exportReservationsPDF(filteredReservations, lang);
  };

  const filteredReservations = reservations.filter(res => {
    const matchDate = !filterDate || res.date === filterDate;
    const matchType = filterType === 'All' || res.type === filterType;
    return matchDate && matchType;
  });

  return (
    <div className="space-y-6">
      {/* Header Actions */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-4 rounded-lg shadow-sm border border-slate-200">
        
        {/* Filters - Responsive Grid on Mobile */}
        <div className="grid grid-cols-2 sm:flex gap-3 w-full md:w-auto">
           <div className="flex items-center gap-2 col-span-2 sm:col-span-1">
             <Calendar size={18} className="text-slate-500 hidden sm:block" />
             <div className="relative w-full">
               <input 
                 type="date"
                 className="w-full bg-white text-gray-900 border border-gray-300 rounded-md text-sm p-2 outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 shadow-sm transition-colors"
                 value={filterDate}
                 onChange={(e) => setFilterDate(e.target.value)}
               />
               {filterDate && (
                 <button 
                   onClick={() => setFilterDate('')} 
                   className="absolute right-8 sm:right-2 top-1/2 -translate-y-1/2 text-xs text-gray-400 hover:text-gray-600 bg-white px-1"
                 >
                   {t.common.clear}
                 </button>
               )}
             </div>
           </div>
           
           <div className="flex items-center gap-2 col-span-2 sm:col-span-1">
             <select 
               className="w-full bg-white text-gray-900 border border-gray-300 rounded-md text-sm p-2 outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 shadow-sm transition-colors"
               value={filterType}
               onChange={(e) => setFilterType(e.target.value)}
             >
               <option value="All">{t.reservations.filters.allTypes}</option>
               {Object.values(ReservationType).map(t => <option key={t} value={t}>{translations[lang].enums[t]}</option>)}
             </select>
           </div>
        </div>

        {/* Buttons */}
        <div className="flex gap-3 w-full md:w-auto">
          <button 
            onClick={handleExport}
            className="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2 text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 transition-colors"
          >
            <FileDown size={18} />
            <span className="inline">{t.common.exportPdf}</span>
          </button>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2 bg-slate-800 text-white rounded-md hover:bg-slate-700 transition-colors shadow-sm"
          >
            <Plus size={18} />
            <span>{t.reservations.addRes}</span>
          </button>
        </div>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredReservations.length === 0 ? (
          <div className="col-span-full py-12 text-center text-slate-400 bg-white rounded-lg border border-slate-200 border-dashed">
            {t.common.noData}
          </div>
        ) : (
          filteredReservations.map(res => (
            <div key={res.id} className="bg-white p-5 rounded-lg shadow-sm border border-slate-200 hover:shadow-md transition-shadow relative group">
              {/* Actions always visible */}
              <div className="absolute top-4 right-4 flex gap-2 rtl:left-4 rtl:right-auto">
                <button onClick={() => openEdit(res)} className="p-1.5 bg-slate-100 rounded-full text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-colors">
                   <Edit2 size={14} />
                </button>
                <button onClick={() => handleDelete(res.id)} className="p-1.5 bg-slate-100 rounded-full text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors">
                   <Trash2 size={14} />
                </button>
              </div>

              <div className="mb-3">
                <span className="inline-block px-2 py-1 text-xs font-semibold bg-indigo-50 text-indigo-700 rounded-md mb-2">
                  {t.enums[res.type]}
                </span>
                <h3 className="text-lg font-bold text-slate-800 pr-16 rtl:pr-0 rtl:pl-16">{res.fullName}</h3>
                <p className="text-sm text-slate-500">{res.email}</p>
                <p className="text-sm text-slate-500">{res.phone}</p>
              </div>
              
              <div className="space-y-2 pt-3 border-t border-slate-100 text-sm text-slate-600">
                <div className="flex items-center gap-2">
                  <Calendar size={16} className="text-slate-400" />
                  <span>{new Date(res.date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock size={16} className="text-slate-400" />
                  <span>{res.startTime} - {res.endTime}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin size={16} className="text-slate-400" />
                  <span>{t.reservations.table.room}: {res.roomNumber || 'N/A'}</span>
                </div>
                {res.notes && (
                  <div className="mt-2 text-xs bg-slate-50 p-2 rounded text-slate-500 italic">
                    "{res.notes}"
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
            <div className="flex justify-between items-center p-4 border-b border-slate-100 flex-shrink-0">
              <h3 className="text-lg font-semibold text-slate-900">{editingId ? t.reservations.editRes : t.reservations.addRes}</h3>
              <button onClick={closeModal} className="text-slate-400 hover:text-slate-600">
                <X size={20} />
              </button>
            </div>
            
            <div className="p-6 space-y-4 overflow-y-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <div className="col-span-1 md:col-span-2">
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">{t.reservations.table.name}</label>
                    <input
                      type="text"
                      className="w-full bg-white text-gray-900 placeholder-gray-400 border border-gray-300 rounded-md p-2 shadow-sm outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-colors"
                      value={formData.fullName}
                      onChange={e => setFormData({...formData, fullName: e.target.value})}
                      placeholder={t.reservations.placeholders.name}
                    />
                 </div>
                 
                 <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">{t.reservations.table.phone}</label>
                    <input
                      type="tel"
                      className="w-full bg-white text-gray-900 placeholder-gray-400 border border-gray-300 rounded-md p-2 shadow-sm outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-colors"
                      value={formData.phone}
                      onChange={e => setFormData({...formData, phone: e.target.value})}
                    />
                 </div>
                 <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">{t.reservations.table.email}</label>
                    <input
                      type="email"
                      className="w-full bg-white text-gray-900 placeholder-gray-400 border border-gray-300 rounded-md p-2 shadow-sm outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-colors"
                      value={formData.email}
                      onChange={e => setFormData({...formData, email: e.target.value})}
                    />
                 </div>

                 <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">{t.reservations.table.type}</label>
                    <select
                      className="w-full bg-white text-gray-900 border border-gray-300 rounded-md p-2 shadow-sm outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-colors"
                      value={formData.type}
                      onChange={e => setFormData({...formData, type: e.target.value as ReservationType})}
                    >
                      {Object.values(ReservationType).map(t => <option key={t} value={t}>{translations[lang].enums[t]}</option>)}
                    </select>
                 </div>
                 <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">{t.reservations.table.room}</label>
                    <input
                      type="text"
                      className="w-full bg-white text-gray-900 placeholder-gray-400 border border-gray-300 rounded-md p-2 shadow-sm outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-colors"
                      value={formData.roomNumber}
                      onChange={e => setFormData({...formData, roomNumber: e.target.value})}
                    />
                 </div>

                 <div className="col-span-1 md:col-span-2 grid grid-cols-3 gap-4">
                    <div className="col-span-1">
                      <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">{t.reservations.table.date}</label>
                      <input
                        type="date"
                        className="w-full bg-white text-gray-900 border border-gray-300 rounded-md p-2 shadow-sm outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-colors"
                        value={formData.date}
                        onChange={e => setFormData({...formData, date: e.target.value})}
                      />
                    </div>
                    <div className="col-span-1">
                      <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">{t.reservations.table.start}</label>
                      <input
                        type="time"
                        className="w-full bg-white text-gray-900 border border-gray-300 rounded-md p-2 shadow-sm outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-colors"
                        value={formData.startTime}
                        onChange={e => setFormData({...formData, startTime: e.target.value})}
                      />
                    </div>
                    <div className="col-span-1">
                      <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">{t.reservations.table.end}</label>
                      <input
                        type="time"
                        className="w-full bg-white text-gray-900 border border-gray-300 rounded-md p-2 shadow-sm outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-colors"
                        value={formData.endTime}
                        onChange={e => setFormData({...formData, endTime: e.target.value})}
                      />
                    </div>
                 </div>

                 <div className="col-span-1 md:col-span-2">
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">{t.reservations.table.notes}</label>
                    <textarea
                      className="w-full bg-white text-gray-900 placeholder-gray-400 border border-gray-300 rounded-md p-2 shadow-sm outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-colors"
                      rows={2}
                      value={formData.notes}
                      onChange={e => setFormData({...formData, notes: e.target.value})}
                    />
                 </div>
              </div>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-3 flex-shrink-0">
              <button onClick={closeModal} className="px-4 py-2 text-sm font-medium text-slate-700 hover:text-slate-900">{t.common.cancel}</button>
              <button onClick={handleSave} className="px-4 py-2 text-sm font-medium text-white bg-slate-800 rounded-md hover:bg-slate-700 shadow-sm">
                {t.common.save}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Reservations;