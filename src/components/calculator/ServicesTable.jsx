import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useData } from '../../context/DataProvider';

const ServicesTable = ({ items, addItem, removeItem, updateItem }) => {
  const { data } = useData();
  const { userProfile, currentOffer } = data;
  
  // Bezpieczne pobieranie długości dnia
  const hoursPerDay = parseFloat(currentOffer?.clientData?.shootingDayHours) || 10;
  
  const categories = [
    { id: 'pre', label: 'PRE-PRODUKCJA', color: 'bg-blue-600', text: 'text-blue-700', bg: 'bg-blue-50' },
    { id: 'prod', label: 'PRODUKCJA (PLAN)', color: 'bg-red-500', text: 'text-red-700', bg: 'bg-red-50' },
    { id: 'post', label: 'POST-PRODUKCJA', color: 'bg-purple-600', text: 'text-purple-700', bg: 'bg-purple-50' }
  ];

  const calculateDefaultPrice = (category, unit) => {
    const hourlyRate = userProfile.customRates?.[category] || 0;
    if (unit === 'dni') return hourlyRate * hoursPerDay; 
    if (unit === 'h') return hourlyRate;
    return 0;
  };

  const handleAddEmpty = (categoryId) => {
    const defaultUnit = 'dni';
    const calculatedPrice = calculateDefaultPrice(categoryId, defaultUnit);

    addItem({
      id: Date.now() + Math.random(),
      category: categoryId,
      name: '',
      qty: 1,
      price: calculatedPrice,
      unit: defaultUnit,
      type: 'labor'
    });
  };

  const handleAddPreset = (categoryId, presetId) => {
    const preset = data.servicePresets.find(p => p.id == presetId);
    if (!preset) return;

    const unit = preset.unit || 'dni';
    let finalPrice = calculateDefaultPrice(categoryId, unit);

    if ((unit === 'usł') && preset.price > 0) finalPrice = preset.price;
    if (finalPrice === 0 && preset.price > 0) finalPrice = preset.price;

    addItem({
      id: Date.now() + Math.random(),
      category: categoryId,
      name: preset.name,
      qty: preset.qty || 1,
      price: finalPrice,
      unit: unit,
      type: 'labor'
    });
  };

  return (
    <div className="space-y-8">
      {categories.map((cat) => (
        <div key={cat.id} className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4 border-b border-gray-100 pb-4">
            <div className="flex items-center gap-3">
              <div className={`w-3 h-3 rounded-full ${cat.color}`}></div>
              <h3 className="font-bold text-gray-700 uppercase tracking-wide text-sm">{cat.label}</h3>
              <span className="text-xs text-gray-400 ml-2">
                (Stawka: {userProfile.customRates?.[cat.id] || 0} zł/h)
              </span>
            </div>
            
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <select 
                className={`text-xs font-bold border border-gray-200 rounded-lg px-3 py-2 cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500 w-full sm:w-auto ${cat.bg} ${cat.text}`}
                onChange={(e) => {
                  if (e.target.value) {
                    handleAddPreset(cat.id, e.target.value);
                    e.target.value = "";
                  }
                }}
                defaultValue=""
              >
                <option value="" disabled>+ Dodaj z szablonu...</option>
                {data.servicePresets
                  .filter(p => p.category === cat.id)
                  .map(preset => (
                    <option key={preset.id} value={preset.id}>
                      {preset.name}
                    </option>
                  ))
                }
              </select>

              <button
                onClick={() => handleAddEmpty(cat.id)}
                className="flex items-center gap-1 text-xs font-bold bg-gray-50 hover:bg-gray-100 text-gray-500 px-3 py-2 rounded-lg border border-gray-200 transition whitespace-nowrap"
              >
                <Plus size={14} /> Inne
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {items
              .filter(item => item.category === cat.id)
              .map((item) => (
                <div key={item.id} className="flex flex-col sm:flex-row gap-3 items-start sm:items-center bg-gray-50/50 p-2 rounded-lg border border-gray-100 group hover:border-blue-100 transition animate-in fade-in slide-in-from-top-2 duration-200">
                  
                  <div className="flex-1 w-full">
                    <input
                      type="text"
                      placeholder="Nazwa usługi..."
                      value={item.name}
                      onChange={(e) => updateItem(item.id, 'name', e.target.value)}
                      className="w-full p-2 bg-white border border-gray-200 rounded text-sm font-medium focus:border-blue-500 focus:outline-none"
                    />
                  </div>

                  <div className="flex w-full sm:w-auto gap-2 items-center">
                    <input
                      type="number"
                      min="1"
                      value={item.qty}
                      onChange={(e) => updateItem(item.id, 'qty', parseFloat(e.target.value))}
                      className="w-16 p-2 bg-white border border-gray-200 rounded text-sm text-center focus:border-blue-500 focus:outline-none"
                    />

                    <select
                      value={item.unit}
                      onChange={(e) => {
                        const newUnit = e.target.value;
                        let newPrice = item.price;
                        
                        // Przeliczanie ceny
                        if (newUnit === 'dni' && item.unit === 'h') {
                            newPrice = item.price * hoursPerDay;
                        }
                        else if (newUnit === 'h' && item.unit === 'dni') {
                            newPrice = item.price / hoursPerDay;
                        }
                        else if (newUnit === 'dni') {
                           newPrice = (userProfile.customRates?.[cat.id] || 0) * hoursPerDay;
                        }
                        else if (newUnit === 'h') {
                           newPrice = (userProfile.customRates?.[cat.id] || 0);
                        }
                        
                        // TU BYŁ BŁĄD W STARYCH WERSJACH: Teraz aktualizujemy UNIT i PRICE naraz
                        updateItem(item.id, { 
                            unit: newUnit, 
                            price: Math.round(newPrice) 
                        });
                      }}
                      className="w-20 p-2 bg-white border border-gray-200 rounded text-sm focus:border-blue-500 focus:outline-none uppercase"
                    >
                      <option value="dni">DNI</option>
                      <option value="h">GODZ</option>
                      <option value="usł">USŁ</option>
                    </select>

                    <div className="relative">
                      <input
                        type="number"
                        min="0"
                        placeholder="0"
                        value={item.price}
                        onChange={(e) => updateItem(item.id, 'price', parseFloat(e.target.value))}
                        className="w-32 sm:w-36 p-2 pr-8 bg-white border border-gray-200 rounded text-sm text-right focus:border-blue-500 focus:outline-none"
                      />
                      <span className="absolute right-3 top-2 text-xs text-gray-400 font-medium pointer-events-none">zł</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between w-full sm:w-auto gap-4 pl-2">
                    <div className="text-sm font-bold text-gray-700 w-24 text-right">
                      {(item.qty * item.price).toFixed(0)} zł
                    </div>
                    
                    <button
                      onClick={() => removeItem(item.id)}
                      className="text-gray-400 hover:text-red-500 p-1 rounded transition"
                      title="Usuń"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}

            {items.filter(item => item.category === cat.id).length === 0 && (
              <div className="text-center py-8 border-2 border-dashed border-gray-100 rounded-lg text-gray-400 text-sm">
                Brak usług.
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

export default ServicesTable;