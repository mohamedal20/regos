import React, { useState, useEffect } from 'react';
import { Plus, Trash2, FileDown, Edit2, X, Filter } from 'lucide-react';
import { MissingItem, Category, Priority } from '../types';
import { loadFromStorage, saveToStorage } from '../services/storage';
import { exportMissingItemsPDF } from '../services/pdf';
import { translations, Language } from '../utils/translations';

const STORAGE_KEY = 'regus_missing_items';

interface MissingItemsProps {
  lang: Language;
}

const MissingItems: React.FC<MissingItemsProps> = ({ lang }) => {
  const t = translations[lang];
  const [items, setItems] = useState<MissingItem[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [filterCategory, setFilterCategory] = useState<string>('All');
  const [filterPriority, setFilterPriority] = useState<string>('All');
  
  // Form State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Omit<MissingItem, 'id' | 'dateRecorded'>>({
    name: '',
    category: Category.Office,
    quantity: 1,
    priority: Priority.Medium,
    notes: ''
  });

  useEffect(() => {
    const loaded = loadFromStorage<MissingItem[]>(STORAGE_KEY, []);
    setItems(loaded);
  }, []);

  useEffect(() => {
    saveToStorage(STORAGE_KEY, items);
  }, [items]);

  const handleSave = () => {
    if (!formData.name.trim()) return;

    if (editingId) {
      setItems(items.map(item => item.id === editingId ? { ...item, ...formData } : item));
    } else {
      const newItem: MissingItem = {
        ...formData,
        id: crypto.randomUUID(),
        dateRecorded: new Date().toISOString().split('T')[0]
      };
      setItems([newItem, ...items]);
    }
    closeModal();
  };

  const handleDelete = (id: string) => {
    if (confirm(t.common.confirmDelete)) {
      setItems(items.filter(item => item.id !== id));
    }
  };

  const openEdit = (item: MissingItem) => {
    setFormData({
      name: item.name,
      category: item.category,
      quantity: item.quantity,
      priority: item.priority,
      notes: item.notes
    });
    setEditingId(item.id);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
    setFormData({
      name: '',
      category: Category.Office,
      quantity: 1,
      priority: Priority.Medium,
      notes: ''
    });
  };

  const handleExport = async () => {
    await exportMissingItemsPDF(filteredItems, lang);
  };

  const filteredItems = items.filter(item => {
    const matchCat = filterCategory === 'All' || item.category === filterCategory;
    const matchPrio = filterPriority === 'All' || item.priority === filterPriority;
    return matchCat && matchPrio;
  });

  const getPriorityColor = (p: Priority) => {
    if (p === Priority.High) return 'bg-red-100 text-red-800';
    if (p === Priority.Medium) return 'bg-yellow-100 text-yellow-800';
    return 'bg-green-100 text-green-800';
  };

  return (
    <div className="space-y-6">
      {/* Header Actions */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-4 rounded-lg shadow-sm border border-slate-200">
        
        {/* Filters */}
        <div className="grid grid-cols-2 md:flex items-center gap-3 w-full md:w-auto">
           <div className="flex items-center gap-2 col-span-1">
             <Filter size={18} className="text-slate-500 hidden md:block" />
             <select 
               className="w-full md:w-auto bg-white text-gray-900 border border-gray-300 rounded-md text-sm p-2 outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 shadow-sm transition-colors"
               value={filterCategory}
               onChange={(e) => setFilterCategory(e.target.value)}
             >
               <option value="All">{t.missingItems.filters.allCategories}</option>
               {Object.values(Category).map(c => <option key={c} value={c}>{t.enums[c]}</option>)}
             </select>
           </div>
           
           <div className="flex items-center gap-2 col-span-1">
             <select 
               className="w-full md:w-auto bg-white text-gray-900 border border-gray-300 rounded-md text-sm p-2 outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 shadow-sm transition-colors"
               value={filterPriority}
               onChange={(e) => setFilterPriority(e.target.value)}
             >
               <option value="All">{t.missingItems.filters.allPriorities}</option>
               {Object.values(Priority).map(p => <option key={p} value={p}>{t.enums[p]}</option>)}
             </select>
           </div>
        </div>

        {/* Action Buttons */}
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
            <span>{t.missingItems.addItem}</span>
          </button>
        </div>
      </div>

      {/* Mobile Card View (Hidden on Desktop) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:hidden">
        {filteredItems.length === 0 ? (
          <div className="col-span-full py-12 text-center text-slate-400 bg-white rounded-lg border border-slate-200 border-dashed">
            {t.common.noData}
          </div>
        ) : (
          filteredItems.map(item => (
            <div key={item.id} className="bg-white p-4 rounded-lg shadow-sm border border-slate-200 relative">
               <div className="flex justify-between items-start mb-3">
                 <div>
                    <h3 className="font-bold text-slate-900 pr-16 rtl:pr-0 rtl:pl-16">{item.name}</h3>
                    <span className="text-xs text-slate-400">{item.dateRecorded}</span>
                 </div>
                 {/* Mobile Actions */}
                 <div className="flex gap-2">
                    <button onClick={() => openEdit(item)} className="p-1.5 bg-slate-50 text-slate-500 rounded-md hover:bg-blue-50 hover:text-blue-600 transition-colors"><Edit2 size={16}/></button>
                    <button onClick={() => handleDelete(item.id)} className="p-1.5 bg-slate-50 text-slate-500 rounded-md hover:bg-red-50 hover:text-red-600 transition-colors"><Trash2 size={16}/></button>
                 </div>
               </div>
               
               <div className="space-y-2 text-sm">
                  <div className="flex justify-between items-center py-1 border-b border-slate-50">
                     <span className="text-slate-500">{t.missingItems.table.category}</span>
                     <span className="bg-slate-100 px-2 py-0.5 rounded text-xs font-medium text-slate-700">{t.enums[item.category]}</span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-slate-50">
                     <span className="text-slate-500">{t.missingItems.table.priority}</span>
                     <span className={`px-2 py-0.5 rounded text-xs font-medium ${getPriorityColor(item.priority)}`}>{t.enums[item.priority]}</span>
                  </div>
                  <div className="flex justify-between items-center py-1">
                     <span className="text-slate-500">{t.missingItems.table.qty}</span>
                     <span className="font-semibold text-slate-700">{item.quantity}</span>
                  </div>
                  {item.notes && (
                     <div className="mt-2 p-2 bg-slate-50 rounded text-xs text-slate-600 italic">
                       "{item.notes}"
                     </div>
                  )}
               </div>
            </div>
          ))
        )}
      </div>

      {/* Desktop Table View (Hidden on Mobile) */}
      <div className="hidden md:block bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-start text-sm text-slate-600">
            <thead className="bg-slate-50 text-slate-900 font-semibold border-b border-slate-200">
              <tr>
                <th className="px-6 py-4 text-start">{t.missingItems.table.item}</th>
                <th className="px-6 py-4 text-start">{t.missingItems.table.category}</th>
                <th className="px-6 py-4 text-start">{t.missingItems.table.qty}</th>
                <th className="px-6 py-4 text-start">{t.missingItems.table.priority}</th>
                <th className="px-6 py-4 text-start">{t.missingItems.table.recorded}</th>
                <th className="px-6 py-4 text-start">{t.missingItems.table.notes}</th>
                <th className="px-6 py-4 text-end">{t.common.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-slate-400">
                    {t.common.noData}
                  </td>
                </tr>
              ) : (
                filteredItems.map(item => (
                  <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 font-medium text-slate-900">{item.name}</td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-800">
                        {t.enums[item.category]}
                      </span>
                    </td>
                    <td className="px-6 py-4">{item.quantity}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getPriorityColor(item.priority)}`}>
                        {t.enums[item.priority]}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-500">{item.dateRecorded}</td>
                    <td className="px-6 py-4 max-w-xs truncate" title={item.notes}>{item.notes || '-'}</td>
                    <td className="px-6 py-4 text-end">
                      <div className="flex justify-end gap-2">
                        <button onClick={() => openEdit(item)} className="p-1 text-slate-400 hover:text-blue-600 transition-colors">
                          <Edit2 size={16} />
                        </button>
                        <button onClick={() => handleDelete(item.id)} className="p-1 text-slate-400 hover:text-red-600 transition-colors">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md overflow-hidden">
            <div className="flex justify-between items-center p-4 border-b border-slate-100">
              <h3 className="text-lg font-semibold text-slate-900">{editingId ? t.missingItems.editItem : t.missingItems.addItem}</h3>
              <button onClick={closeModal} className="text-slate-400 hover:text-slate-600">
                <X size={20} />
              </button>
            </div>
            <div className="p-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">{t.missingItems.table.item}</label>
                <input
                  type="text"
                  className="w-full bg-white text-gray-900 placeholder-gray-400 border border-gray-300 rounded-md p-2 shadow-sm outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-colors"
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  placeholder={t.missingItems.placeholders.name}
                  autoFocus
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">{t.missingItems.table.category}</label>
                  <select
                    className="w-full bg-white text-gray-900 border border-gray-300 rounded-md p-2 shadow-sm outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-colors"
                    value={formData.category}
                    onChange={e => setFormData({...formData, category: e.target.value as Category})}
                  >
                    {Object.values(Category).map(c => <option key={c} value={c}>{t.enums[c]}</option>)}
                  </select>
                </div>
                <div>
                   <label className="block text-sm font-medium text-slate-700 mb-1">{t.missingItems.table.qty}</label>
                   <input
                    type="number"
                    min="1"
                    className="w-full bg-white text-gray-900 border border-gray-300 rounded-md p-2 shadow-sm outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-colors"
                    value={formData.quantity}
                    onChange={e => setFormData({...formData, quantity: parseInt(e.target.value) || 1})}
                   />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">{t.missingItems.table.priority}</label>
                <div className="flex gap-2">
                  {Object.values(Priority).map(p => (
                    <button
                      key={p}
                      onClick={() => setFormData({...formData, priority: p})}
                      className={`flex-1 py-2 text-sm font-medium rounded-md border transition-colors ${formData.priority === p 
                        ? 'bg-slate-800 text-white border-slate-800' 
                        : 'bg-white text-gray-900 border-gray-300 hover:bg-gray-50'}`}
                    >
                      {t.enums[p]}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">{t.missingItems.table.notes}</label>
                <textarea
                  className="w-full bg-white text-gray-900 placeholder-gray-400 border border-gray-300 rounded-md p-2 shadow-sm outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-colors"
                  rows={3}
                  value={formData.notes}
                  onChange={e => setFormData({...formData, notes: e.target.value})}
                  placeholder={t.missingItems.placeholders.notes}
                />
              </div>
            </div>
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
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

export default MissingItems;