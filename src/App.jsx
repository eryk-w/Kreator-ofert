import React, { useState } from 'react';
import { useData } from './context/DataProvider';
import FixedCosts from './components/settings/FixedCosts';
import Inventory from './components/settings/Inventory';
import BusinessProfileForm from './components/settings/BusinessProfileForm';
import CalculatorPage from './components/calculator/CalculatorPage';
import SavedOffers from './components/SavedOffers';
import ServicePresetsSettings from './components/settings/ServicePresetsSettings'; // Import nowego komponentu
import { Building2, Calculator, Settings, FileText } from 'lucide-react';

function App() {
  const { data } = useData();
  const [activeTab, setActiveTab] = useState('calculator'); 

  const goToCalculator = () => setActiveTab('calculator');

  return (
    <div className="min-h-screen font-sans pb-20 text-slate-800">
      
      {/* Pasek nawigacji */}
      <nav className="bg-white/60 backdrop-blur-md border-b border-white/40 sticky top-0 z-50 transition-all">
        <div className="w-full max-w-[1600px] mx-auto px-4 h-16 flex items-center justify-between">
          
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 text-white p-2 rounded-lg shadow-md shadow-blue-200">
              <Building2 size={24} />
            </div>
            <span className="font-bold text-slate-800 hidden sm:inline text-lg tracking-tight">
              Creator<span className="text-blue-600">Calc</span>
            </span>
          </div>

          {/* Menu */}
          <div className="flex gap-1 sm:gap-2">
            <button 
              onClick={() => setActiveTab('calculator')}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg transition text-sm sm:text-base font-medium ${
                activeTab === 'calculator' 
                ? 'bg-blue-100/60 text-blue-700 shadow-sm border border-blue-200/50' 
                : 'text-slate-500 hover:bg-white/50 hover:text-slate-700'
              }`}
            >
              <Calculator size={18} /> <span className="hidden sm:inline">Kreator</span>
            </button>
            
            <button 
              onClick={() => setActiveTab('offers')}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg transition text-sm sm:text-base font-medium ${
                activeTab === 'offers' 
                ? 'bg-blue-100/60 text-blue-700 shadow-sm border border-blue-200/50' 
                : 'text-slate-500 hover:bg-white/50 hover:text-slate-700'
              }`}
            >
              <FileText size={18} /> <span className="hidden sm:inline">Oferty</span>
            </button>

            <button 
              onClick={() => setActiveTab('settings')}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg transition text-sm sm:text-base font-medium ${
                activeTab === 'settings' 
                ? 'bg-blue-100/60 text-blue-700 shadow-sm border border-blue-200/50' 
                : 'text-slate-500 hover:bg-white/50 hover:text-slate-700'
              }`}
            >
              <Settings size={18} /> <span className="hidden sm:inline">Ustawienia</span>
            </button>
          </div>
        </div>
      </nav>

      {/* Główna treść */}
      <main className="w-full max-w-[1600px] mx-auto p-4 mt-6">
        
        {/* ZAKŁADKA: USTAWIENIA (Tutaj był błąd duplikacji) */}
        {activeTab === 'settings' && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
             <div className="mb-6 p-4 bg-yellow-50/80 backdrop-blur border border-yellow-200/60 rounded-xl text-yellow-800 text-sm shadow-sm flex items-center gap-3">
               <span className="text-xl">💡</span> 
               <span>Wypełnij te dane raz. Zostaną automatycznie dodane do ofert PDF.</span>
             </div>
             
             {/* 1. Profil Firmy */}
             <BusinessProfileForm />

             {/* 2. Koszty i Sprzęt */}
             <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
                <FixedCosts />
                <Inventory />
             </div>

             {/* 3. Szablony Usług (Nowość) */}
             <ServicePresetsSettings /> 
          </div>
        )}

        {/* ZAKŁADKA: KALKULATOR */}
        {activeTab === 'calculator' && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
             <CalculatorPage />
          </div>
        )}

        {/* ZAKŁADKA: OFERTY */}
        {activeTab === 'offers' && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
             <SavedOffers onEdit={goToCalculator} />
          </div>
        )}

      </main>
    </div>
  );
}

export default App;