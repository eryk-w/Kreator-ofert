import React from 'react';
import { useData } from '../../context/DataProvider';
import { PDFDownloadLink } from '@react-pdf/renderer';
import OfferDocument from './OfferDocument';
import { Download, AlertCircle } from 'lucide-react';

const SummarySidebar = ({ items, selectedGearIds, clientData }) => {
  const { data } = useData();

  // --- 1. FILTROWANIE SPRZĘTU (Bez duplikatów) ---
  const uniqueGearMap = new Map();
  data.inventory.forEach(item => {
    // Porównujemy ID jako stringi, żeby uniknąć błędów typów (1 vs "1")
    const isSelected = selectedGearIds.some(id => id.toString() === item.id.toString());
    if (isSelected) uniqueGearMap.set(item.id.toString(), item);
  });
  const gearForPDF = Array.from(uniqueGearMap.values());


  // --- 2. KONFIGURACJA CZASU ---
  // Pobieramy długość dnia zdjęciowego. Konwertujemy na liczbę. Domyślnie 10h.
  const hoursPerDay = Number(clientData.shootingDayHours) || 10;


  // --- 3. OBLICZANIE STAWEK ---
  const totalRevenue = items.reduce((sum, item) => sum + (Number(item.qty) * Number(item.price)), 0);

  const calculateGearHourlyRate = (gear) => {
    if (!gear.active || !gear.months || gear.months === 0) return 0;
    const hours = Number(gear.months) * (Number(data.userProfile.monthlyHours) || 160);
    const result = (Number(gear.price) - Number(gear.resale)) / hours;
    return isNaN(result) ? 0 : result;
  };

  const gearCostPerHour = gearForPDF.reduce((sum, gear) => sum + calculateGearHourlyRate(gear), 0);


  // --- 4. LICZENIE GODZIN (POPRAWIONE) ---
  
  // Funkcja pomocnicza do liczenia godzin z listy itemów
  const calculateHours = (itemList) => {
    return itemList
      .filter(i => i.type === 'labor') // Liczymy tylko usługi oznaczone jako praca
      .reduce((sum, i) => {
        const qty = Number(i.qty) || 0;
        
        // Sprawdzamy jednostkę (dni / h / inne)
        if (i.unit === 'dni') {
          return sum + (qty * hoursPerDay); // np. 2 dni * 10h = 20h
        }
        if (i.unit === 'h' || !i.unit) {
          return sum + qty; // np. 2h = 2h
        }
        // Dla 'usł', 'km', 'szt' nie dodajemy czasu pracy (chyba że chcesz inaczej)
        return sum;
      }, 0);
  };

  // A. Całkowity czas pracy (do kosztów stałych firmy) - liczymy z usług PRE, PROD i POST
  const totalWorkHours = calculateHours(items);

  // B. Czas pracy sprzętu (do amortyzacji) - liczymy TYLKO z kategorii 'prod' (Produkcja)
  const productionHours = calculateHours(
    items.filter(i => i.category === 'prod' || !i.category)
  );


  // --- 5. FINALNE WYLICZENIA KOSZTÓW ---
  
  // Sprzęt mnożymy tylko razy godziny produkcyjne!
  const totalGearCost = gearCostPerHour * productionHours; 

  // Koszty stałe mnożymy razy cały czas poświęcony na projekt
  const fixedMonthly = data.costs.reduce((s, c) => s + Number(c.amount), 0);
  const fixedHourly = data.userProfile.monthlyHours ? (fixedMonthly / Number(data.userProfile.monthlyHours)) : 0;
  const totalFixedCost = fixedHourly * totalWorkHours;

  const externalCosts = items
    .filter(i => i.type !== 'labor') 
    .reduce((sum, i) => sum + (Number(i.qty) * Number(i.price)), 0);

  const totalCosts = totalGearCost + totalFixedCost + externalCosts;
  const profit = totalRevenue - totalCosts;

  return (
    <div className="bg-slate-900 text-white p-6 rounded-xl shadow-xl sticky top-24">
      <h2 className="text-xl font-bold mb-6 text-emerald-400">Podsumowanie</h2>

      <div className="space-y-4 mb-6 text-sm">
        <div className="flex justify-between text-slate-400">
          <span>Przychód (Netto):</span>
          <span className="text-white font-medium">{totalRevenue.toFixed(2)} zł</span>
        </div>
        
        <div className="border-t border-slate-700 my-2"></div>

        <div className="flex justify-between text-red-300">
          <span>Koszty zewnętrzne:</span>
          <span>- {externalCosts.toFixed(2)} zł</span>
        </div>
        
        {/* Sprzęt - TOOLTIP DEBUGUJĄCY */}
        <div className="flex justify-between text-orange-300 group relative cursor-help">
          <span className="border-b border-orange-300/30 border-dashed">Zużycie sprzętu:</span>
          <span>- {totalGearCost.toFixed(2)} zł</span>
          
          <div className="absolute bottom-full right-0 mb-2 w-64 bg-black p-3 text-xs rounded hidden group-hover:block z-50 shadow-lg border border-slate-700">
            <div className="font-bold text-white mb-1">Jak to policzyliśmy?</div>
            <div>Godziny produkcji: <span className="text-emerald-400">{productionHours}h</span></div>
            <div className="text-slate-500">(Dzień zdjęciowy = {hoursPerDay}h)</div>
            <div>Koszt sprzętu/h: <span className="text-emerald-400">{gearCostPerHour.toFixed(2)} zł</span></div>
            <div className="border-t border-slate-700 mt-1 pt-1 text-right font-bold">
              = {totalGearCost.toFixed(2)} zł
            </div>
          </div>
        </div>

        {/* Koszty stałe - TOOLTIP DEBUGUJĄCY */}
        <div className="flex justify-between text-orange-300 group relative cursor-help">
          <span className="border-b border-orange-300/30 border-dashed">Koszty stałe firmy:</span>
          <span>- {totalFixedCost.toFixed(2)} zł</span>
           
           <div className="absolute bottom-full right-0 mb-2 w-64 bg-black p-3 text-xs rounded hidden group-hover:block z-50 shadow-lg border border-slate-700">
             <div className="font-bold text-white mb-1">Narzut kosztów stałych:</div>
             <div>Łączny czas pracy: <span className="text-emerald-400">{totalWorkHours}h</span></div>
             <div>Stawka godzinowa firmy: <span className="text-emerald-400">{fixedHourly.toFixed(2)} zł</span></div>
             <div className="border-t border-slate-700 mt-1 pt-1 text-right font-bold">
               = {totalFixedCost.toFixed(2)} zł
             </div>
          </div>
        </div>
      </div>

      <div className="bg-slate-800 p-4 rounded-lg border border-slate-700">
        <div className="text-xs text-slate-400 uppercase tracking-wider mb-1">Czysty Zysk "Na rękę"</div>
        <div className={`text-3xl font-bold ${profit > 0 ? 'text-green-400' : 'text-red-500'}`}>
          {profit.toFixed(2)} zł
        </div>
      </div>
      
      <div className="mt-6">
        {items.length === 0 ? (
          <button disabled className="w-full bg-slate-700 text-slate-500 font-bold py-3 px-4 rounded cursor-not-allowed">
            Dodaj usługi aby wycenić
          </button>
        ) : (
          <PDFDownloadLink
            document={
              <OfferDocument 
                items={items} 
                clientData={clientData} 
                userProfile={data.userProfile} 
                gear={gearForPDF} 
              />
            }
            fileName={`Oferta_${clientData.clientName || 'Projekt'}.pdf`}
            className="w-full flex justify-center items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-4 rounded transition"
          >
            {({ loading }) => 
              loading ? 'Generowanie...' : <><Download size={20} /> Pobierz Ofertę PDF</>
            }
          </PDFDownloadLink>
        )}
      </div>
    </div>
  );
};

export default SummarySidebar;