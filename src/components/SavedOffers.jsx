import React from 'react';
import { useData } from '../context/DataProvider';
import { FileText, Trash2, Edit, Calendar } from 'lucide-react';

const SavedOffers = ({ onEdit }) => {
  const { data, deleteSavedOffer, loadOfferToEditor } = useData();

  const handleLoad = (id) => {
    if (window.confirm("Wczytanie oferty nadpisze to, co masz teraz w kalkulatorze. Kontynuować?")) {
      loadOfferToEditor(id);
      onEdit(); // Przełącza widok na Kalkulator
    }
  };

  const calculateTotal = (items) => {
    return items.reduce((sum, item) => sum + (item.qty * item.price), 0).toFixed(2);
  };

  return (
    <div className="max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
        <FileText className="text-blue-600" /> Zapisane Oferty i Szablony
      </h2>

      {data.savedOffers.length === 0 ? (
        <div className="bg-white p-10 rounded-xl border border-gray-200 text-center text-gray-400">
          <FileText size={48} className="mx-auto mb-4 opacity-20" />
          <p>Brak zapisanych ofert.</p>
          <p className="text-sm">Stwórz wycenę w Kalkulatorze i kliknij "Zapisz jako Preset".</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {data.savedOffers.map((offer) => (
            <div key={offer.id} className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              
              {/* Informacje o ofercie */}
              <div>
                <h3 className="text-lg font-bold text-gray-800">{offer.name}</h3>
                <div className="text-sm text-gray-500 flex flex-col sm:flex-row gap-2 sm:gap-6 mt-1">
                  <span className="flex items-center gap-1">
                    <Calendar size={14}/> {new Date(offer.createdAt).toLocaleDateString('pl-PL')}
                  </span>
                  <span>Klient: <strong>{offer.clientData.clientName || 'Brak'}</strong></span>
                  <span>Kwota: <strong>{calculateTotal(offer.items)} PLN</strong></span>
                </div>
              </div>

              {/* Przyciski Akcji */}
              <div className="flex gap-2 w-full md:w-auto">
                <button 
                  onClick={() => handleLoad(offer.id)}
                  className="flex-1 md:flex-none bg-blue-50 text-blue-600 hover:bg-blue-100 px-4 py-2 rounded-lg font-medium transition flex items-center justify-center gap-2"
                >
                  <Edit size={16} /> Wczytaj / Edytuj
                </button>
                <button 
                  onClick={() => { if(window.confirm("Usunąć ten szablon?")) deleteSavedOffer(offer.id) }}
                  className="bg-red-50 text-red-500 hover:bg-red-100 px-3 py-2 rounded-lg transition"
                  title="Usuń"
                >
                  <Trash2 size={18} />
                </button>
              </div>

            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SavedOffers;