import React, { useState } from 'react';
import { useData } from '../../context/DataProvider';
import { Plus, Trash2, Calculator } from 'lucide-react';

const FixedCosts = () => {
  const { data, updateData } = useData();
  const [newName, setNewName] = useState('');
  const [newAmount, setNewAmount] = useState('');

  // Dodawanie kosztu
  const addCost = () => {
    if (!newName || !newAmount) return;
    const newCost = { id: Date.now(), name: newName, amount: parseFloat(newAmount) };
    updateData('costs', [...data.costs, newCost]);
    setNewName('');
    setNewAmount('');
  };

  // Usuwanie kosztu
  const removeCost = (id) => {
    updateData('costs', data.costs.filter(c => c.id !== id));
  };

  // Zmiana godzin pracy
  const handleHoursChange = (e) => {
    updateData('userProfile', { ...data.userProfile, monthlyHours: parseInt(e.target.value) || 0 });
  };

  // Matematyka
  const totalMonthlyCost = data.costs.reduce((sum, item) => sum + item.amount, 0);
  const hourlyCost = data.userProfile.monthlyHours > 0 
    ? (totalMonthlyCost / data.userProfile.monthlyHours).toFixed(2) 
    : 0;

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
      <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
        <Calculator className="text-blue-600" /> Koszty stałe (miesięcznie)
      </h2>

      {/* Input godzin pracy */}
      <div className="mb-6 bg-blue-50 p-4 rounded-lg flex items-center justify-between">
        <div>
          <label className="block text-sm font-medium text-blue-900">Efektywne godziny pracy</label>
          <p className="text-xs text-blue-700">Przez ile godzin realnie wykonujesz pracę zarobkową?</p>
        </div>
        <input 
          type="number" 
          value={data.userProfile.monthlyHours}
          onChange={handleHoursChange}
          className="w-24 p-2 border border-blue-200 rounded text-center font-bold text-blue-900"
        />
      </div>

      {/* Lista kosztów */}
      <div className="space-y-3 mb-6">
        {data.costs.map(cost => (
          <div key={cost.id} className="flex items-center justify-between p-3 bg-gray-50 rounded group">
            <span className="font-medium text-gray-700">{cost.name}</span>
            <div className="flex items-center gap-4">
              <span className="font-bold text-gray-900">{cost.amount} PLN</span>
              <button onClick={() => removeCost(cost.id)} className="text-gray-400 hover:text-red-500 transition">
                <Trash2 size={18} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Formularz dodawania */}
      <div className="flex gap-2 mb-8">
        <input 
          type="text" 
          placeholder="Nazwa (np. ZUS, Adobe)" 
          value={newName}
          onChange={e => setNewName(e.target.value)}
          className="flex-1 p-2 border border-gray-300 rounded"
        />
        <input 
          type="number" 
          placeholder="Kwota" 
          value={newAmount}
          onChange={e => setNewAmount(e.target.value)}
          className="w-24 p-2 border border-gray-300 rounded"
        />
        <button onClick={addCost} className="bg-green-600 text-white p-2 rounded hover:bg-green-700 transition">
          <Plus size={24} />
        </button>
      </div>

      {/* Podsumowanie */}
      <div className="border-t pt-4">
        <div className="flex justify-between text-sm text-gray-500 mb-1">
          <span>Suma kosztów stałych:</span>
          <span>{totalMonthlyCost} PLN</span>
        </div>
        <div className="flex justify-between items-center text-xl font-bold text-gray-800">
          <span>Stawka bazowa:</span>
          <span className="text-red-600">{hourlyCost} PLN/h</span>
        </div>
      </div>
    </div>
  );
};

export default FixedCosts;