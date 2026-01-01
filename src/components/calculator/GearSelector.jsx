import React from 'react';
import { useData } from '../../context/DataProvider';
import { Camera } from 'lucide-react';

const GearSelector = ({ selectedGearIds, onToggle }) => {
  const { data } = useData();

  // NAPRAWIONA funkcja liczenia kosztu
  const getRate = (gear) => {
    // 1. Jeśli wyłączone liczenie (active: false) lub brak miesięcy -> 0
    if (!gear.active || !gear.months || gear.months === 0) return 0;

    const loss = gear.price - gear.resale;
    const hours = gear.months * (data.userProfile.monthlyHours || 1);
    const result = loss / hours;

    // 2. Jeśli wynik to NaN (błąd) -> 0
    return isNaN(result) ? 0 : result;
  };

  return (
    <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm mb-6">
      <h3 className="font-bold text-gray-700 mb-3 flex items-center gap-2">
        <Camera size={20} className="text-purple-600"/> Wybierz sprzęt na to zlecenie
      </h3>
      
      {data.inventory.length === 0 ? (
        <p className="text-sm text-gray-400">Najpierw dodaj sprzęt w ustawieniach.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {data.inventory.map(item => {
            const isSelected = selectedGearIds.includes(item.id);
            const rate = getRate(item).toFixed(2);
            
            return (
              <div 
                key={item.id}
                onClick={() => onToggle(item.id)}
                className={`cursor-pointer p-3 rounded border transition flex justify-between items-center
                  ${isSelected ? 'bg-purple-50 border-purple-500 ring-1 ring-purple-500' : 'bg-gray-50 border-gray-200 hover:bg-gray-100'}
                `}
              >
                <span className="text-sm font-medium text-gray-700">
                  {item.name}
                  {!item.active && <span className="text-xs text-gray-400 font-normal ml-1">(nie liczony)</span>}
                </span>
                <span className={`text-xs font-bold ${isSelected ? 'text-purple-700' : 'text-gray-400'}`}>
                  {rate} zł/h
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default GearSelector;