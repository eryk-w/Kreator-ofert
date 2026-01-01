import React, { useEffect, useState } from 'react';
import { useData } from '../../context/DataProvider';
import { Briefcase, Calculator, ArrowRight, Landmark, Info } from 'lucide-react';

const BusinessProfileForm = () => {
  const { data, updateData, calculateSuggestedRates } = useData();
  const { userProfile } = data;
  
  const [suggestions, setSuggestions] = useState({ pre: 0, prod: 0, post: 0, details: {} });

  useEffect(() => {
    const result = calculateSuggestedRates();
    setSuggestions(result);
  }, [data.costs, data.inventory, userProfile.monthlyHours, userProfile.desiredIncome, userProfile.taxMode, userProfile.zusAmount, userProfile.lumpSumRate, userProfile.isStudent]);

  const handleChange = (field, value) => {
    updateData('userProfile', { ...userProfile, [field]: value });
  };

  const handleRateChange = (category, value) => {
    updateData('userProfile', {
      ...userProfile,
      customRates: { ...userProfile.customRates, [category]: parseFloat(value) || 0 }
    });
  };

  const applySuggestion = (category) => {
    handleRateChange(category, suggestions[category]);
  };

  // Helper: Czy pokazywać pole ZUS?
  const showZusField = ['SKALA', 'LINIOWY', 'RYCZALT'].includes(userProfile.taxMode);

  return (
    <div className="space-y-8">
      
      {/* 1. DANE FIRMOWE */}
      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
        <h3 className="font-bold text-gray-700 mb-6 flex items-center gap-2 text-lg">
          <Briefcase size={20} className="text-blue-600"/> Dane Firmowe
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold text-gray-500 uppercase">Nazwa firmy / Imię i Nazwisko</label>
            <input 
              className="w-full p-2 border border-gray-200 rounded text-sm focus:outline-blue-500"
              value={userProfile.companyName || ''}
              onChange={e => handleChange('companyName', e.target.value)}
              placeholder="Jan Kowalski Video"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-gray-500 uppercase">NIP</label>
            <input 
              className="w-full p-2 border border-gray-200 rounded text-sm focus:outline-blue-500"
              value={userProfile.nip || ''}
              onChange={e => handleChange('nip', e.target.value)}
              placeholder="000-000-00-00"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-gray-500 uppercase">Ulica i numer</label>
            <input 
              className="w-full p-2 border border-gray-200 rounded text-sm focus:outline-blue-500"
              value={userProfile.address || ''}
              onChange={e => handleChange('address', e.target.value)}
            />
          </div>
          <div>
            <label className="text-xs font-bold text-gray-500 uppercase">Kod pocztowy i Miasto</label>
            <input 
              className="w-full p-2 border border-gray-200 rounded text-sm focus:outline-blue-500"
              value={userProfile.city || ''}
              onChange={e => handleChange('city', e.target.value)}
            />
          </div>
          <div>
            <label className="text-xs font-bold text-gray-500 uppercase">Email</label>
            <input 
              className="w-full p-2 border border-gray-200 rounded text-sm focus:outline-blue-500"
              value={userProfile.email || ''}
              onChange={e => handleChange('email', e.target.value)}
            />
          </div>
          <div>
            <label className="text-xs font-bold text-gray-500 uppercase">Telefon</label>
            <input 
              className="w-full p-2 border border-gray-200 rounded text-sm focus:outline-blue-500"
              value={userProfile.phone || ''}
              onChange={e => handleChange('phone', e.target.value)}
            />
          </div>
          <div className="md:col-span-2">
            <label className="text-xs font-bold text-gray-500 uppercase">Numer Konta Bankowego</label>
            <input 
              className="w-full p-2 border border-gray-200 rounded text-sm focus:outline-blue-500"
              value={userProfile.bankAccount || ''}
              onChange={e => handleChange('bankAccount', e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* 2. USTAWIENIA PODATKOWE */}
      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
        <h3 className="font-bold text-gray-700 mb-6 flex items-center gap-2 text-lg">
          <Landmark size={20} className="text-emerald-600"/> Podatki i ZUS
        </h3>
        <p className="text-sm text-gray-500 mb-6">
          Wybierz formę rozliczenia, aby kalkulator mógł precyzyjnie wyliczyć stawkę "na fakturę" lub "na rachunek".
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Forma opodatkowania */}
          <div>
             <label className="text-xs font-bold text-gray-500 uppercase block mb-2">Forma Rozliczenia</label>
             <select 
               className="w-full p-3 border border-gray-200 rounded text-sm focus:outline-blue-500 bg-white"
               value={userProfile.taxMode}
               onChange={e => handleChange('taxMode', e.target.value)}
             >
               <option value="SKALA">JDG - Zasady ogólne (Skala)</option>
               <option value="LINIOWY">JDG - Podatek Liniowy (19%)</option>
               <option value="RYCZALT">JDG - Ryczałt ewidencjonowany</option>
               <option value="ZLECENIE">Umowa Zlecenie (Freelancer)</option>
               <option value="NIEREJESTROWANA">Działalność Nierejestrowana</option>
             </select>

             {/* CHECKBOX DLA STUDENTA - Widoczny tylko przy zleceniu */}
             {userProfile.taxMode === 'ZLECENIE' && (
               <div className="mt-3 flex items-center gap-2 bg-emerald-50 p-2 rounded border border-emerald-100">
                  <input 
                    type="checkbox" 
                    id="isStudent"
                    className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500 cursor-pointer"
                    checked={userProfile.isStudent || false}
                    onChange={e => handleChange('isStudent', e.target.checked)}
                  />
                  <label htmlFor="isStudent" className="text-sm font-medium text-emerald-800 cursor-pointer">
                    Status studenta / ucznia &lt; 26 lat
                  </label>
               </div>
             )}
          </div>

          {/* Stawka VAT */}
          <div>
            <label className="text-xs font-bold text-gray-500 uppercase block mb-2">Stawka VAT</label>
            <select 
               className="w-full p-3 border border-gray-200 rounded text-sm focus:outline-blue-500 bg-white"
               value={userProfile.vatRate}
               onChange={e => handleChange('vatRate', parseFloat(e.target.value))}
            >
              <option value="23">23% (Standard)</option>
              <option value="8">8%</option>
              <option value="0">0% / Zw. z VAT</option>
            </select>
          </div>

          {/* SEKACJA ZUS - Widoczna tylko dla JDG */}
          {showZusField && (
            <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6 p-4 bg-gray-50 rounded-lg border border-gray-100">
              
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase block mb-2">
                  Miesięczna składka ZUS (Społeczne)
                </label>
                <div className="relative">
                  <input 
                    type="number" 
                    className="w-full p-2 border border-gray-300 rounded focus:outline-blue-500"
                    value={userProfile.zusAmount}
                    onChange={e => handleChange('zusAmount', parseFloat(e.target.value) || 0)}
                  />
                  <span className="absolute right-4 top-2 text-gray-400 text-sm">PLN</span>
                </div>
                <p className="text-[10px] text-gray-400 mt-1">
                  Standardowy "Duży ZUS" z chorobowym w 2025 to ok. 1774 zł.
                </p>
              </div>

              {userProfile.taxMode === 'RYCZALT' && (
                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase block mb-2">
                    Stawka ryczałtu (%)
                  </label>
                  <select 
                     className="w-full p-2 border border-gray-300 rounded focus:outline-blue-500 bg-white"
                     value={userProfile.lumpSumRate}
                     onChange={e => handleChange('lumpSumRate', parseFloat(e.target.value))}
                  >
                    <option value="17">17%</option>
                    <option value="15">15%</option>
                    <option value="14">14%</option>
                    <option value="12">12%</option>
                    <option value="10">10%</option>
                    <option value="8.5">8.5%</option>
                    <option value="5.5">5.5%</option>
                    <option value="3">3%</option>
                  </select>
                </div>
              )}
            </div>
          )}

          {/* INFORMACJA DLA ZLECENIOBIORCY */}
          {userProfile.taxMode === 'ZLECENIE' && (
             <div className="md:col-span-2 p-4 bg-blue-50 rounded-lg border border-blue-100 text-blue-800 flex gap-3 text-sm">
                <Info className="shrink-0" size={20} />
                <div>
                  <p className="font-bold mb-1">
                    {userProfile.isStudent ? 'Umowa Zlecenie (Status Studenta < 26 lat)' : 'Umowa Zlecenie (Standard)'}
                  </p>
                  <p>
                    {userProfile.isStudent 
                      ? 'Dzięki statusowi studenta jesteś zwolniony z ZUS i PIT. Twoje Brutto = Netto. Kalkulator nie dolicza dodatkowych podatków.'
                      : 'Składki ZUS i PIT są potrącane z każdej umowy. Kalkulator dolicza narzut (ok. 28%), abyś na rękę dostał swoją kwotę docelową.'
                    }
                  </p>
                </div>
             </div>
          )}

        </div>
      </div>

      {/* 3. KALKULATOR STAWEK */}
      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
        <h3 className="font-bold text-gray-700 mb-6 flex items-center gap-2 text-lg">
          <Calculator size={20} className="text-blue-600"/> Kalkulator Stawek
        </h3>
        
        <p className="text-sm text-gray-500 mb-8 border-l-4 border-emerald-500 pl-4 py-2 bg-emerald-50/50">
          Wpisz ile chcesz zarabiać <b>NA RĘKĘ</b>. System automatycznie doliczy podatki, ZUS oraz koszty firmy, i poda Ci stawkę, jaką musisz wpisać na ofercie.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div>
             <label className="text-xs font-bold text-gray-500 uppercase block mb-2">Cel Miesięczny (Netto / Na rękę)</label>
             <div className="relative">
               <input 
                 type="number"
                 className="w-full p-3 border border-gray-200 rounded-lg text-lg font-bold text-gray-800 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                 value={userProfile.desiredIncome || 0}
                 onChange={e => handleChange('desiredIncome', parseFloat(e.target.value) || 0)}
               />
               <span className="absolute right-4 top-4 text-gray-400 text-sm font-medium">PLN</span>
             </div>
          </div>

          <div>
             <label className="text-xs font-bold text-gray-500 uppercase block mb-2">Realne godziny pracy</label>
             <div className="relative">
               <input 
                 type="number"
                 className="w-full p-3 border border-gray-200 rounded-lg text-lg font-bold text-gray-800 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                 value={userProfile.monthlyHours || 0}
                 onChange={e => handleChange('monthlyHours', parseFloat(e.target.value) || 0)}
               />
               <span className="absolute right-4 top-4 text-gray-400 text-sm font-medium">GODZ</span>
             </div>
          </div>
        </div>

        {/* TABELA STAWEK */}
        <div className="border border-gray-200 rounded-lg overflow-hidden">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-gray-500 font-bold uppercase text-xs border-b border-gray-200">
              <tr>
                <th className="p-4">Etap Pracy</th>
                <th className="p-4">Sugerowana (Brutto rachunku/faktury)</th>
                <th className="p-4 w-12"></th>
                <th className="p-4 bg-gray-50">Twoja Stawka</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              
              {/* PRE */}
              <tr>
                <td className="p-4 font-bold text-gray-700">Pre-produkcja</td>
                <td className="p-4 text-gray-500">{suggestions.pre} zł</td>
                <td className="p-4 text-center">
                  <button onClick={() => applySuggestion('pre')} className="text-blue-600 hover:bg-blue-50 p-2 rounded-full transition"><ArrowRight size={16}/></button>
                </td>
                <td className="p-4 bg-gray-50/50">
                   <input type="number" className="w-full sm:w-24 p-2 border border-gray-300 rounded text-right font-bold" 
                     value={userProfile.customRates?.pre || 0} onChange={e => handleRateChange('pre', e.target.value)} />
                </td>
              </tr>

              {/* PROD */}
              <tr>
                <td className="p-4 font-bold text-gray-700">Produkcja <span className="text-xs font-normal text-orange-500">(+ sprzęt)</span></td>
                <td className="p-4 text-gray-500">{suggestions.prod} zł</td>
                <td className="p-4 text-center">
                   <button onClick={() => applySuggestion('prod')} className="text-blue-600 hover:bg-blue-50 p-2 rounded-full transition"><ArrowRight size={16}/></button>
                </td>
                <td className="p-4 bg-gray-50/50">
                   <input type="number" className="w-full sm:w-24 p-2 border border-gray-300 rounded text-right font-bold" 
                     value={userProfile.customRates?.prod || 0} onChange={e => handleRateChange('prod', e.target.value)} />
                </td>
              </tr>

              {/* POST */}
              <tr>
                <td className="p-4 font-bold text-gray-700">Post-produkcja</td>
                <td className="p-4 text-gray-500">{suggestions.post} zł</td>
                <td className="p-4 text-center">
                   <button onClick={() => applySuggestion('post')} className="text-blue-600 hover:bg-blue-50 p-2 rounded-full transition"><ArrowRight size={16}/></button>
                </td>
                <td className="p-4 bg-gray-50/50">
                   <input type="number" className="w-full sm:w-24 p-2 border border-gray-300 rounded text-right font-bold" 
                     value={userProfile.customRates?.post || 0} onChange={e => handleRateChange('post', e.target.value)} />
                </td>
              </tr>

            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default BusinessProfileForm;