import React, { useState } from 'react';
import { useData } from '../../context/DataProvider';
import { Camera, Plus, Trash2, Info, GripVertical, CheckSquare, Square } from 'lucide-react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';

const Inventory = () => {
  const { data, updateData, reorderInventory } = useData();
  
  const [form, setForm] = useState({ 
    name: '', 
    price: '', 
    resale: '', 
    months: 36, 
    active: true 
  });

  const addGear = () => {
    // 1. Nazwa jest zawsze wymagana
    if (!form.name) return;

    // 2. Cena jest wymagana TYLKO jeśli opcja "Licz amortyzację" jest włączona
    if (form.active && !form.price) return;

    const newGear = { 
      id: Date.now(), 
      ...form, 
      // Jeśli wyłączone liczenie, wpisujemy zera, żeby w bazie był porządek
      price: form.active ? parseFloat(form.price) : 0, 
      resale: form.active ? (parseFloat(form.resale) || 0) : 0, 
      months: form.active ? parseFloat(form.months) : 0 
    };

    updateData('inventory', [...data.inventory, newGear]);
    
    // Reset formularza
    setForm({ name: '', price: '', resale: '', months: 36, active: true });
  };

  const removeGear = (id) => {
    updateData('inventory', data.inventory.filter(g => g.id !== id));
  };

  const handleOnDragEnd = (result) => {
    if (!result.destination) return;
    reorderInventory(result.source.index, result.destination.index);
  };

  const calculateGearHourlyRate = (gear) => {
    if (!gear.active) return "0.00";
    const totalLoss = gear.price - gear.resale;
    const totalHours = gear.months * (data.userProfile.monthlyHours || 1);
    return (totalLoss / totalHours).toFixed(2);
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 mt-0">
      <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
        <Camera className="text-purple-600" /> Twój Sprzęt
      </h2>

      {/* FORMULARZ */}
      <div className="bg-purple-50 p-5 rounded-xl border border-purple-100 mb-8">
        <div className="flex justify-between items-center mb-4">
           <h3 className="text-sm font-bold text-purple-900 uppercase tracking-wider">Dodaj nowy sprzęt</h3>
           
           <button 
             onClick={() => setForm({...form, active: !form.active})}
             className="flex items-center gap-2 text-sm text-purple-800 hover:text-purple-600 transition"
           >
             {form.active ? <CheckSquare size={18} /> : <Square size={18} />}
             <span>Licz amortyzację</span>
           </button>
        </div>
        
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-purple-800 mb-1 ml-1">Nazwa Sprzętu</label>
            <input 
              placeholder="np. Statyw, Karta pamięci" 
              className="w-full p-2 border border-purple-200 rounded focus:ring-2 focus:ring-purple-500 outline-none"
              value={form.name} 
              onChange={e => setForm({...form, name: e.target.value})}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-purple-800 mb-1 ml-1">Cena Zakupu</label>
              <input 
                type="number" 
                disabled={!form.active} 
                className={`w-full p-2 border border-purple-200 rounded ${!form.active && 'bg-gray-100 text-gray-400 cursor-not-allowed'}`}
                value={form.price} 
                onChange={e => setForm({...form, price: e.target.value})}
              />
            </div>
            <div>
              <div className="flex items-center gap-1 mb-1 ml-1">
                <label className="block text-xs font-bold text-purple-800">Wartość odsprzedaży</label>
              </div>
              <input 
                type="number" 
                disabled={!form.active}
                className={`w-full p-2 border border-purple-200 rounded ${!form.active && 'bg-gray-100 text-gray-400 cursor-not-allowed'}`}
                value={form.resale} 
                onChange={e => setForm({...form, resale: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-purple-800 mb-1 ml-1">Czas (msc)</label>
              <input 
                type="number" 
                disabled={!form.active}
                className={`w-full p-2 border border-purple-200 rounded ${!form.active && 'bg-gray-100 text-gray-400 cursor-not-allowed'}`}
                value={form.months} 
                onChange={e => setForm({...form, months: e.target.value})}
              />
            </div>
          </div>

          <button onClick={addGear} className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded transition flex items-center justify-center gap-2">
            <Plus size={18} /> Dodaj do bazy
          </button>
        </div>
      </div>

      {/* TABELA Z DRAG & DROP */}
      <DragDropContext onDragEnd={handleOnDragEnd}>
        <Droppable droppableId="inventory-list">
          {(provided) => (
            <div className="overflow-x-auto" {...provided.droppableProps} ref={provided.innerRef}>
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-gray-500 uppercase bg-gray-50 border-b">
                  <tr>
                    <th className="p-3 w-10"></th>
                    <th className="p-3">Sprzęt</th>
                    <th className="p-3 text-purple-700 text-right">Koszt/h</th>
                    <th className="p-3 w-10"></th>
                  </tr>
                </thead>
                <tbody>
                  {data.inventory.map((item, index) => (
                    <Draggable key={item.id} draggableId={item.id.toString()} index={index}>
                      {(provided, snapshot) => (
                        <tr 
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          className={`border-b group transition ${snapshot.isDragging ? 'bg-purple-50 shadow-lg' : 'bg-white hover:bg-gray-50'}`}
                        >
                          <td className="p-3 text-gray-300 cursor-grab active:cursor-grabbing" {...provided.dragHandleProps}>
                            <GripVertical size={16} />
                          </td>
                          <td className="p-3 font-medium text-gray-800">
                            {item.name}
                            {!item.active && <span className="ml-2 text-xs text-gray-400 italic">(nie liczony)</span>}
                          </td>
                          <td className={`p-3 font-bold text-right ${item.active ? 'text-purple-600' : 'text-gray-300'}`}>
                            {calculateGearHourlyRate(item)} zł/h
                          </td>
                          <td className="p-3 text-right">
                            <button onClick={() => removeGear(item.id)} className="text-gray-400 hover:text-red-500 transition">
                              <Trash2 size={16} />
                            </button>
                          </td>
                        </tr>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </tbody>
              </table>
            </div>
          )}
        </Droppable>
      </DragDropContext>
      
      {data.inventory.length === 0 && (
          <div className="p-8 text-center text-gray-400 italic">Twój magazyn jest pusty.</div>
      )}
    </div>
  );
};

export default Inventory;