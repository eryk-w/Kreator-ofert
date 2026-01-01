import React, { createContext, useContext, useState, useEffect } from 'react';

// Domyślne szablony
const defaultPresets = [
  { id: 'p1', category: 'pre', name: 'Konsultacja scenariusza', unit: 'usł', price: 300, qty: 1 },
  { id: 'p2', category: 'pre', name: 'Dokumentacja obiektowa', unit: 'dni', price: 500, qty: 1 },
  { id: 'p3', category: 'prod', name: 'Dzień zdjęciowy - Operator', unit: 'dni', price: 1500, qty: 1 },
  { id: 'p4', category: 'prod', name: 'Asystent planu', unit: 'dni', price: 600, qty: 1 },
  { id: 'p5', category: 'post', name: 'Montaż video', unit: 'dni', price: 1000, qty: 3 },
  { id: 'p6', category: 'post', name: 'Korekcja barwna', unit: 'usł', price: 800, qty: 1 },
];

const defaultState = {
  userProfile: {
    companyName: "",
    nip: "",
    address: "",
    city: "",
    email: "",
    phone: "",
    phone2: "",
    bankAccount: "",
    
    // USTAWIENIA PODATKOWE
    taxMode: "SKALA", // SKALA, LINIOWY, RYCZALT, ZLECENIE, NIEREJESTROWANA
    vatRate: 23,
    lumpSumRate: 12, // Tylko dla ryczałtu (np. 8.5%, 12%, 15%)
    zusAmount: 1773.96, // Domyślny "Duży ZUS" 2025 (społeczne z chorobowym)
    isStudent: false, // NOWOŚĆ: Status studenta < 26 lat
    
    monthlyHours: 120, 
    desiredIncome: 10000, // NETTO (na rękę)
    
    customRates: {
      pre: 100,
      prod: 150,
      post: 100
    }
  },
  costs: [], 
  inventory: [],
  servicePresets: defaultPresets,
  currentOffer: {
    clientData: { 
      clientName: '', 
      projectTitle: '', 
      nip: '', 
      validUntil: '', 
      advance: '', 
      paymentTerms: '14',
      shootingDayHours: 10
    },
    items: [],
    selectedGear: []
  },
  savedOffers: []
};

const DataContext = createContext();

export const DataProvider = ({ children }) => {
  const [data, setData] = useState(() => {
    const saved = localStorage.getItem('wyceniarka_data');
    if (saved) {
      const parsed = JSON.parse(saved);
      // Migracja: Ustawienie domyślnych wartości podatkowych, jeśli ich nie ma
      if (!parsed.userProfile.taxMode) parsed.userProfile.taxMode = "SKALA";
      if (parsed.userProfile.zusAmount === undefined) parsed.userProfile.zusAmount = 1773.96;
      if (parsed.userProfile.lumpSumRate === undefined) parsed.userProfile.lumpSumRate = 12;
      
      // Migracja dla studenta
      if (parsed.userProfile.isStudent === undefined) parsed.userProfile.isStudent = false;
      
      if (!parsed.servicePresets) parsed.servicePresets = defaultPresets;
      return parsed;
    }
    return defaultState;
  });

  // --- ZAAWANSOWANY KALKULATOR PRZYCHODU (OD NETTO DO BRUTTO) ---
  const calculateRevenueNeeded = (netTarget, fixedCosts) => {
    const { taxMode, zusAmount, lumpSumRate, isStudent } = data.userProfile;
    
    // Całkowita kwota, którą musimy "wyjąć" z firmy, żeby pokryć koszty i mieć netto
    // Zmienna 'Revenue' to przychód netto na fakturze (bez VAT)
    
    // 1. NIEREJESTROWANA (Zasady ogólne, brak ZUS, kwota wolna 30k)
    // Uproszczenie: Zakładamy 12% podatku (minus kwota zmniejszająca)
    if (taxMode === 'NIEREJESTROWANA') {
       // Netto = (Przychód - Koszty) * 0.88 + 300 (ulga miesięczna 3600/12)
       // Przychód = (Netto - 300) / 0.88 + Koszty
       return (netTarget - 300) / 0.88 + fixedCosts;
    }

    // 2. UMOWA ZLECENIE (Dla freelancera)
    if (taxMode === 'ZLECENIE') {
       if (isStudent) {
         // Student < 26 lat: Zwolnienie z PIT i ZUS. Brutto = Netto.
         // Musisz zarobić tyle, żeby pokryć koszty "firmowe" i mieć na rękę cel.
         return netTarget + fixedCosts;
       } else {
         // Standardowe Zlecenie (Zleceniobiorca płaci ZUS i PIT)
         // Przyjmujemy uśredniony współczynnik ~0.72 (z 1000 brutto -> ~720 netto)
         // Uwaga: Koszty firmowe (fixedCosts) freelancer musi pokryć z netto.
         return ((netTarget + fixedCosts) / 0.72); 
       }
    }

    // 3. RYCZAŁT (Podatek od przychodu, koszty nie pomniejszają podatku)
    if (taxMode === 'RYCZALT') {
      // Składka zdrowotna na ryczałcie jest stała. Przyjmijmy średnią ~770 zł.
      const healthInsurance = 770; 
      
      // Mamy równanie:
      // Przychód - Koszty - ZUS - Zdrowotna - (Przychód * StawkaRyczałtu) = CelNetto
      // Przychód * (1 - StawkaRyczałtu) = CelNetto + Koszty + ZUS + Zdrowotna
      const effectiveRate = lumpSumRate / 100;
      return (netTarget + fixedCosts + parseFloat(zusAmount) + healthInsurance) / (1 - effectiveRate);
    }

    // 4. LINIOWY (19% podatek, 4.9% zdrowotna od dochodu, ZUS odliczany)
    if (taxMode === 'LINIOWY') {
      // Netto = Dochód - Podatek - Zdrowotna
      // Netto = Dochód * (1 - 0.19 - 0.049) = Dochód * 0.761
      // Dochód = Netto / 0.761
      const incomeNeeded = netTarget / 0.761;
      return incomeNeeded + fixedCosts + parseFloat(zusAmount);
    }

    // 5. SKALA (12% / 32%, Zdrowotna 9% nieodliczalna)
    // Zakładamy pierwszy próg (<120k rocznie) dla uproszczenia miesięcznego
    if (taxMode === 'SKALA') {
      // Netto = Dochód * 0.79 + 300 (kwota wolna)
      // Dochód = (Netto - 300) / 0.79
      const incomeNeeded = (netTarget - 300) / 0.79;
      return incomeNeeded + fixedCosts + parseFloat(zusAmount);
    }
    
    return netTarget + fixedCosts; // Fallback
  };


  // --- GŁÓWNA FUNKCJA ---
  const calculateSuggestedRates = () => {
    const { monthlyHours, desiredIncome } = data.userProfile;
    const hours = parseFloat(monthlyHours) || 1;
    const incomeTarget = parseFloat(desiredIncome) || 0;

    // 1. Suma kosztów stałych
    const totalFixedCosts = data.costs.reduce((sum, cost) => sum + (parseFloat(cost.amount) || 0), 0);

    // 2. Amortyzacja
    const totalGearDepreciation = data.inventory.reduce((sum, item) => {
      if (!item.active) return sum;
      const price = parseFloat(item.price) || 0;
      const resale = parseFloat(item.resale) || 0;
      const months = parseFloat(item.months) || 1;
      return sum + ((price - resale) / months);
    }, 0);

    // 3. Obliczamy wymagany PRZYCHÓD (Revenue), żeby po opłaceniu podatków zostało Netto
    const revenueNeededForLabor = calculateRevenueNeeded(incomeTarget, totalFixedCosts);
    
    // Amortyzacja to koszt, który "zostaje w firmie", ale doliczamy go do stawki produkcyjnej
    const baseHourlyRate = revenueNeededForLabor / hours;
    const gearHourlyRate = totalGearDepreciation / hours;

    const productionHourlyRate = baseHourlyRate + gearHourlyRate;

    return {
      pre: Math.ceil(baseHourlyRate),
      prod: Math.ceil(productionHourlyRate),
      post: Math.ceil(baseHourlyRate),
      details: {
        revenueNeeded: revenueNeededForLabor,
        fixedCosts: totalFixedCosts,
        gearDepreciation: totalGearDepreciation
      }
    };
  };

  useEffect(() => {
    localStorage.setItem('wyceniarka_data', JSON.stringify(data));
  }, [data]);

  const updateData = (section, value) => {
    setData(prev => ({
      ...prev,
      [section]: value
    }));
  };
  
  // --- FUNKCJE POMOCNICZE (ZACHOWANE) ---
  
  const reorderInventory = (startIndex, endIndex) => {
    const result = Array.from(data.inventory);
    const [removed] = result.splice(startIndex, 1);
    result.splice(endIndex, 0, removed);
    updateData('inventory', result);
  };

  const saveCurrentOfferAsPreset = (name) => {
    const newPreset = { id: Date.now(), name: name, createdAt: new Date().toISOString(), ...data.currentOffer };
    updateData('savedOffers', [newPreset, ...data.savedOffers]);
  };

  const loadOfferToEditor = (offerId) => {
    const offerToLoad = data.savedOffers.find(o => o.id === offerId);
    if (offerToLoad) { const { id, name, createdAt, ...offerData } = offerToLoad; updateData('currentOffer', offerData); }
  };

  const deleteSavedOffer = (id) => { 
    updateData('savedOffers', data.savedOffers.filter(o => o.id !== id)); 
  };

  const addServicePreset = (preset) => { 
    updateData('servicePresets', [...data.servicePresets, { ...preset, id: Date.now() }]); 
  };

  const removeServicePreset = (id) => { 
    updateData('servicePresets', data.servicePresets.filter(p => p.id !== id)); 
  };

  return (
    <DataContext.Provider value={{ 
      data, 
      updateData, 
      reorderInventory, 
      saveCurrentOfferAsPreset, 
      loadOfferToEditor, 
      deleteSavedOffer, 
      addServicePreset, 
      removeServicePreset,
      calculateSuggestedRates 
    }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => useContext(DataContext);