import React, { useState, useEffect } from 'react';
import { User, MapPin, Calendar, Mail, Phone, FileText, CheckSquare, Square, Briefcase, AlignLeft } from 'lucide-react';

const ClientForm = ({ clientData, setClientData }) => {
  // Lokalny stan dla checkboxa zaliczki
  const [isAdvanceEnabled, setIsAdvanceEnabled] = useState(!!clientData.advance);

  // Synchronizacja: Jeśli wczytasz preset z zaliczką, zaznacz checkbox automatycznie
  useEffect(() => {
    if (clientData.advance && clientData.advance.length > 0) {
      setIsAdvanceEnabled(true);
    }
  }, [clientData.advance]);

  // Obsługa pól tekstowych
  const handleChange = (e) => {
    const { name, value } = e.target;
    setClientData({ ...clientData, [name]: value });
  };

  // Obsługa przełączania checkboxa zaliczki
  const toggleAdvance = () => {
    if (isAdvanceEnabled) {
      setIsAdvanceEnabled(false);
      setClientData({ ...clientData, advance: '' });
    } else {
      setIsAdvanceEnabled(true);
    }
  };

  return (
    <div className="space-y-8">
      
      {/* ---------------------------------------------------------- */}
      {/* KARTA 1: DANE KLIENTA (Kontaktowe)                         */}
      {/* ---------------------------------------------------------- */}
      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
        <h3 className="font-bold text-gray-700 mb-6 flex items-center gap-2 text-lg">
          <User size={20} className="text-blue-600"/> Dane Klienta
        </h3>

        <div className="space-y-4">
          {/* Nazwa i NIP */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1 ml-1">Nazwa Klienta</label>
              <input
                type="text"
                name="clientName"
                value={clientData.clientName || ''}
                onChange={handleChange}
                placeholder="Pełna nazwa firmy"
                className="w-full p-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1 ml-1">NIP</label>
              <input
                type="text"
                name="nip"
                value={clientData.nip || ''}
                onChange={handleChange}
                placeholder="000-000-00-00"
                className="w-full p-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Adres */}
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase mb-1 ml-1 flex items-center gap-1">
              <MapPin size={12}/> Adres
            </label>
            <input
              type="text"
              name="address"
              value={clientData.address || ''}
              onChange={handleChange}
              placeholder="Ulica, Miasto, Kod pocztowy"
              className="w-full p-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>

          {/* Email i Telefon */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="relative">
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1 ml-1">Email</label>
              <div className="relative">
                 <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail size={14} className="text-gray-400" />
                 </div>
                 <input
                  type="email"
                  name="email"
                  value={clientData.email || ''}
                  onChange={handleChange}
                  placeholder="email@klienta.pl"
                  className="w-full pl-9 p-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1 ml-1">Telefon</label>
              <div className="relative">
                 <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Phone size={14} className="text-gray-400" />
                 </div>
                 <input
                  type="text"
                  name="phone"
                  value={clientData.phone || ''}
                  onChange={handleChange}
                  placeholder="+48..."
                  className="w-full pl-9 p-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ---------------------------------------------------------- */}
      {/* KARTA 2: DANE PROJEKTU (Finanse i terminy)                 */}
      {/* ---------------------------------------------------------- */}
      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
        <h3 className="font-bold text-gray-700 mb-6 flex items-center gap-2 text-lg">
          <Briefcase size={20} className="text-blue-600"/> Dane Projektu
        </h3>

        <div className="space-y-4">
          
          {/* Tytuł i Data ważności */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1 ml-1">
                Tytuł Projektu / Nazwa Zlecenia
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FileText size={16} className="text-gray-400" />
                </div>
                <input
                  type="text"
                  name="projectTitle"
                  value={clientData.projectTitle || ''}
                  onChange={handleChange}
                  placeholder="np. Film Promocyjny dla Firmy X"
                  className="w-full pl-10 p-3 bg-gray-50 border border-gray-200 rounded-lg text-sm font-medium focus:border-blue-500 focus:bg-white focus:outline-none transition"
                />
              </div>
            </div>
            
            {/* Ważność oferty */}
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1 ml-1 flex items-center gap-1">
                <Calendar size={12}/> Oferta ważna do
              </label>
              <input
                type="date"
                name="validUntil"
                value={clientData.validUntil || ''}
                onChange={handleChange}
                className="w-full p-3 border border-gray-200 rounded-lg text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          {/* NOWE POLE: OPIS PROJEKTU */}
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase mb-1 ml-1 flex items-center gap-1">
               <AlignLeft size={12}/> Krótki opis projektu (opcjonalne)
            </label>
            <textarea
              name="projectDescription"
              rows="2"
              value={clientData.projectDescription || ''}
              onChange={handleChange}
              placeholder="Np. Realizacja obejmuje jeden dzień zdjęciowy w siedzibie klienta oraz postprodukcję..."
              className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:border-blue-500 focus:bg-white focus:outline-none transition resize-none"
            />
          </div>

          {/* SEKCJA FINANSOWA */}
          <div className="pt-2 grid grid-cols-1 md:grid-cols-3 gap-4">
            
            {/* A. ZALICZKA */}
            <div>
              <div 
                onClick={toggleAdvance}
                className="h-6 flex items-center gap-2 mb-1 cursor-pointer group"
              >
                {isAdvanceEnabled ? (
                  <CheckSquare size={16} className="text-blue-600" />
                ) : (
                  <Square size={16} className="text-gray-400 group-hover:text-gray-600" />
                )}
                <label className="text-xs font-bold uppercase cursor-pointer select-none text-gray-500 group-hover:text-blue-600 transition">
                  Wymagana zaliczka
                </label>
              </div>
              
              {isAdvanceEnabled ? (
                <input 
                  name="advance"
                  placeholder="np. 30% lub 1000 PLN" 
                  value={clientData.advance || ''}
                  onChange={handleChange}
                  className="w-full p-3 border border-blue-200 bg-blue-50/50 rounded-lg text-sm focus:border-blue-500 focus:outline-none animate-in fade-in zoom-in-95 duration-200"
                />
              ) : (
                <div className="w-full p-3 border border-gray-100 bg-gray-50 rounded-lg text-sm text-gray-400 italic cursor-not-allowed select-none">
                  Brak zaliczki
                </div>
              )}
            </div>

            {/* B. TERMIN PŁATNOŚCI */}
            <div>
              <div className="h-6 flex items-center mb-1">
                <label className="text-xs font-bold text-gray-500 uppercase">Termin płatności</label>
              </div>
              
              <select
                value={clientData.paymentTerms || '14'}
                onChange={(e) => setClientData({ ...clientData, paymentTerms: e.target.value })}
                className="w-full p-3 bg-white border border-gray-200 rounded-lg text-sm focus:border-blue-500 focus:outline-none"
              >
                <option value="0">0 dni (Przedpłata)</option>
                <option value="7">7 dni</option>
                <option value="14">14 dni</option>
                <option value="30">30 dni</option>
              </select>
            </div>

            {/* C. DŁUGOŚĆ DNIA ZDJĘCIOWEGO (POWRÓT DO INPUTA WEWNĄTRZ) */}
            <div>
              <div className="h-6 flex items-center mb-1">
                 <label className="text-xs font-bold text-blue-600 uppercase">Długość dnia zdjęciowego</label>
              </div>

              <div className="relative">
                <input
                  type="number"
                  min="1"
                  max="24"
                  value={clientData.shootingDayHours || 10} 
                  onChange={(e) => setClientData({ ...clientData, shootingDayHours: parseFloat(e.target.value) })}
                  // pr-12 robi miejsce na napis, żeby tekst na niego nie wjechał
                  className="w-full p-3 pr-12 bg-blue-50 border border-blue-200 rounded-lg text-sm font-bold text-blue-900 focus:border-blue-500 focus:outline-none"
                />
                {/* right-8 przesuwa napis w lewo, robiąc miejsce na systemowe strzałki */}
                <span className="absolute right-3 top-3.5 text-xs text-blue-400 font-bold pointer-events-none">GODZ</span>
              </div>
            </div>

          </div>
        </div>
      </div>

    </div>
  );
};

export default ClientForm;