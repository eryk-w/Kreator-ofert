import React, { useState } from 'react';
import { useData } from '../../context/DataProvider';
import GearSelector from './GearSelector';
import ServicesTable from './ServicesTable';
import SummarySidebar from './SummarySidebar';
import ClientForm from './ClientForm';
import { Save } from 'lucide-react';

const CalculatorPage = () => {
  const { data, updateData, saveCurrentOfferAsPreset } = useData();
  const { currentOffer } = data;

  const [presetName, setPresetName] = useState('');
  const [showSaveInput, setShowSaveInput] = useState(false);

  // Funkcje pomocnicze (Zgodne z Twoim kodem)
  const setClientData = (newData) => {
    updateData('currentOffer', { ...currentOffer, clientData: newData });
  };

  const addItem = (item) => {
    updateData('currentOffer', { ...currentOffer, items: [...currentOffer.items, item] });
  };

  const removeItem = (id) => {
    updateData('currentOffer', { ...currentOffer, items: currentOffer.items.filter(i => i.id !== id) });
  };

  const toggleGear = (id) => {
    const selected = currentOffer.selectedGear;
    const newSelected = selected.includes(id) 
      ? selected.filter(g => g !== id) 
      : [...selected, id];
    updateData('currentOffer', { ...currentOffer, selectedGear: newSelected });
  };

  const handleSavePreset = () => {
    if (!presetName) return alert("Podaj nazwę dla tego szablonu!");
    saveCurrentOfferAsPreset(presetName);
    setPresetName('');
    setShowSaveInput(false);
    alert("Zapisano ofertę w zakładce 'Oferty'!");
  };

  // --- POPRAWIONA FUNKCJA UPDATE ---
  // Teraz obsługuje albo pojedyncze pole (id, 'name', 'Wartość')
  // Albo obiekt zmian (id, { unit: 'h', price: 100 })
  const updateItem = (id, fieldOrObj, value) => {
    const newItems = currentOffer.items.map(item => {
      if (item.id === id) {
        // Jeśli pierwszy parametr to obiekt, np. { unit: 'h', price: 200 }
        if (typeof fieldOrObj === 'object' && fieldOrObj !== null) {
          return { ...item, ...fieldOrObj };
        }
        // Jeśli to standardowe wywołanie (klucz, wartość)
        return { ...item, [fieldOrObj]: value };
      }
      return item;
    });
    updateData('currentOffer', { ...currentOffer, items: newItems });
  };

  return (
    <div className="max-w-[100%] mx-auto p-0 pb-24">
      
      {/* Nagłówek i Zapisywanie */}
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Kreator Oferty</h1>
        
        <div className="flex gap-2">
           {showSaveInput ? (
             <div className="flex animate-in fade-in slide-in-from-right-4">
               <input 
                 autoFocus
                 className="border border-gray-300 rounded-l px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                 placeholder="Nazwa szablonu..."
                 value={presetName}
                 onChange={e => setPresetName(e.target.value)}
               />
               <button onClick={handleSavePreset} className="bg-green-600 text-white px-3 rounded-r hover:bg-green-700 text-sm">Zapisz</button>
               <button onClick={() => setShowSaveInput(false)} className="ml-2 text-gray-500 hover:text-red-500">✕</button>
             </div>
           ) : (
             <button onClick={() => setShowSaveInput(true)} className="flex items-center gap-2 bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 transition shadow-sm font-medium text-sm">
               <Save size={18} /> Zapisz jako Preset
             </button>
           )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* LEWA KOLUMNA */}
        <div className="lg:col-span-2 space-y-8">
          
          <ClientForm 
            clientData={currentOffer.clientData} 
            setClientData={setClientData} 
          />

          <ServicesTable 
            items={currentOffer.items} 
            addItem={addItem} 
            removeItem={removeItem} 
            updateItem={updateItem} 
          />

          <GearSelector 
            selectedGearIds={currentOffer.selectedGear} 
            onToggle={toggleGear} 
          />

        </div>

        {/* PRAWA KOLUMNA */}
        <div className="lg:col-span-1">
           <SummarySidebar 
             items={currentOffer.items} 
             selectedGearIds={currentOffer.selectedGear}
             clientData={currentOffer.clientData}
           />
        </div>
      </div>
    </div>
  );
};

export default CalculatorPage;