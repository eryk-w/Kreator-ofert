import React, { useState } from 'react';
import { useData } from '../../context/DataProvider';
import { Plus, Trash2, List } from 'lucide-react';

const ServicePresetsSettings = () => {
  const { data, addServicePreset, removeServicePreset } = useData();
  
  const [newPreset, setNewPreset] = useState({
    name: '',
    category: 'pre',
    price: '',
    unit: 'dni' // Domyślna jednostka
  });

  const categories = [
    { id: 'pre', label: 'PRE-PRODUKCJA', color: 'text-blue-600 bg-blue-50' },
    { id: 'prod', label: 'PRODUKCJA', color: 'text-red-600 bg-red-50' },
    { id: 'post', label: 'POST-PRODUKCJA', color: 'text-purple-600 bg-purple-50' }
  ];

  const handleAdd = () => {
    if (!newPreset.name) return;
    addServicePreset({
      ...newPreset,
      price: parseFloat(newPreset.price) || 0,
      qty: 1
    });
    setNewPreset({ ...newPreset, name: '', price: '' }); // Reset pól (jednostkę i kategorię zostawiamy)
  };

  return (
    <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm mt-8">
      <h3 className="font-bold text-gray-700 mb-6 flex items-center gap-2 text-lg">
        <List size={20} className="text-blue-600"/> Szablony Usług
      </h3>
      
      <p className="text-sm text-gray-500 mb-6">
        Zdefiniuj swoje standardowe stawki (np. dzień zdjęciowy, montaż całościowy itp.).
      </p>

      {/* FORMULARZ DODAWANIA */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 mb-8 bg-gray-50 p-4 rounded-lg border border-gray-100 items-end">
        
        {/* KATEGORIA */}
        <div className="md:col-span-3">
          <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Kategoria</label>
          <select 
            className="w-full p-2 border border-gray-200 rounded text-sm focus:outline-blue-500"
            value={newPreset.category}
            onChange={e => setNewPreset({...newPreset, category: e.target.value})}
          >
            {categories.map(cat => (
              <option key={cat.id} value={cat.id}>{cat.label}</option>
            ))}
          </select>
        </div>
        
        {/* NAZWA */}
        <div className="md:col-span-4">
           <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Nazwa usługi</label>
           <input 
             className="w-full p-2 border border-gray-200 rounded text-sm focus:outline-blue-500"
             placeholder="np. Montaż video"
             value={newPreset.name}
             onChange={e => setNewPreset({...newPreset, name: e.target.value})}
           />
        </div>

        {/* CENA */}
        <div className="md:col-span-2">
           <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Cena</label>
           <input 
             type="number"
             className="w-full p-2 border border-gray-200 rounded text-sm focus:outline-blue-500"
             placeholder="0"
             value={newPreset.price}
             onChange={e => setNewPreset({...newPreset, price: e.target.value})}
           />
        </div>

        {/* JEDNOSTKA (NOWOŚĆ) */}
        <div className="md:col-span-2">
           <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Jednostka</label>
           <select 
             className="w-full p-2 border border-gray-200 rounded text-sm focus:outline-blue-500"
             value={newPreset.unit}
             onChange={e => setNewPreset({...newPreset, unit: e.target.value})}
           >
             <option value="dni">za DZIEŃ</option>
             <option value="h">za GODZ</option>
             <option value="usł">za USŁUGĘ (Całość)</option>
           </select>
        </div>

        {/* PRZYCISK */}
        <div className="md:col-span-1">
          <button 
            onClick={handleAdd}
            className="w-full bg-blue-600 text-white p-2 rounded text-sm font-bold hover:bg-blue-700 transition flex items-center justify-center h-[38px]"
            title="Dodaj"
          >
            <Plus size={18}/>
          </button>
        </div>
      </div>

      {/* LISTA SZABLONÓW */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {categories.map(cat => (
          <div key={cat.id} className="border border-gray-100 rounded-lg overflow-hidden bg-white">
            <div className={`p-2 text-xs font-bold uppercase text-center ${cat.color} border-b border-gray-100`}>
              {cat.label}
            </div>
            <div className="divide-y divide-gray-50 max-h-[300px] overflow-y-auto">
              {data.servicePresets
                .filter(p => p.category === cat.id)
                .map(preset => (
                  <div key={preset.id} className="p-3 flex justify-between items-center hover:bg-gray-50 transition group">
                    <div>
                      <div className="text-sm font-medium text-gray-800">{preset.name}</div>
                      <div className="text-xs text-gray-400">
                        {preset.price} zł / <span className="uppercase">{preset.unit}</span>
                      </div>
                    </div>
                    <button 
                      onClick={() => removeServicePreset(preset.id)}
                      className="text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
                
               {data.servicePresets.filter(p => p.category === cat.id).length === 0 && (
                 <div className="p-4 text-center text-xs text-gray-300 italic">Brak szablonów</div>
               )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ServicePresetsSettings;