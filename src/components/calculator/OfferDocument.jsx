import React from 'react';
import { Page, Text, View, Document, StyleSheet, Font } from '@react-pdf/renderer';

// Rejestracja czcionki
Font.register({
  family: 'Roboto',
  fonts: [
    { src: 'https://cdnjs.cloudflare.com/ajax/libs/ink/3.1.10/fonts/Roboto/roboto-regular-webfont.ttf', fontWeight: 'normal' },
    { src: 'https://cdnjs.cloudflare.com/ajax/libs/ink/3.1.10/fonts/Roboto/roboto-bold-webfont.ttf', fontWeight: 'bold' },
  ],
});

const styles = StyleSheet.create({
  page: { padding: 40, fontSize: 11, fontFamily: 'Roboto', color: '#333', paddingBottom: 80 },
  header: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10, borderBottomWidth: 1, borderBottomColor: '#eee', paddingBottom: 20 },
  companyName: { fontSize: 15, fontWeight: 'bold', textTransform: 'uppercase', color: '#2563EB' },
  label: { fontSize: 9, color: '#666', marginBottom: 2 },
  
  // Tabela
  tableHeader: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: '#000', paddingBottom: 5, marginTop: 20, marginBottom: 10 },
  tableRow: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: '#eee', paddingVertical: 8 },
  colDesc: { width: '55%' },
  colQty: { width: '15%', textAlign: 'center' },
  colPrice: { width: '15%', textAlign: 'right' },
  colTotal: { width: '15%', textAlign: 'right', fontWeight: 'bold' },

  // Podsumowanie
  summary: { marginTop: 15, alignItems: 'flex-end' },
  summaryRow: { flexDirection: 'row', marginBottom: 5 },
  summaryLabel: { width: 100, textAlign: 'right', marginRight: 10, color: '#666' },
  summaryValue: { width: 100, textAlign: 'right', fontWeight: 'bold' },
  totalRow: { flexDirection: 'row', marginTop: 5, borderTopWidth: 1, borderTopColor: '#000', paddingTop: 10 },
  totalLarge: { fontSize: 12, color: '#2563EB' },

  // Warunki Płatności
  paymentSection: { marginTop: 40, borderTopWidth: 1, borderTopColor: '#eee', paddingTop: 20 },
  paymentRow: { flexDirection: 'row', marginBottom: 5 },
  paymentLabel: { width: 120, fontSize: 9, color: '#666' },
  paymentValue: { fontSize: 10 },
  bankAccount: { marginTop: 10, fontSize: 10, fontFamily: 'Roboto', fontWeight: 'bold', color: '#333' },

  // STYLE SPRZĘTU (To musi być tutaj!)
  gearSection: { marginTop: 20, padding: 12, backgroundColor: '#f3f4f6', borderRadius: 4 },
  gearHeader: { fontSize: 9, fontWeight: 'bold', color: '#4b5563', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 1 },
  gearContainer: { flexDirection: 'row', flexWrap: 'wrap' },
  gearItem: { fontSize: 9, color: '#374151', width: '50%', marginBottom: 4 },

  footer: { position: 'absolute', bottom: 30, left: 40, right: 40, fontSize: 9, color: '#999', textAlign: 'center', borderTopWidth: 1, borderTopColor: '#eee', paddingTop: 10 }
});

// Tutaj jest poprawiony 'gear' w propsach
const OfferDocument = ({ items, clientData, userProfile, gear }) => {
  const totalNet = items.reduce((sum, item) => sum + (item.qty * item.price), 0);
  const taxRate = userProfile.taxMode === 'JDG' ? 0.23 : 0;
  const taxAmount = totalNet * taxRate;
  const totalGross = totalNet + taxAmount;

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        
        {/* Nagłówek */}
        <View style={styles.header}>
          <View>
            <Text style={styles.companyName}>{userProfile.companyName || 'Twoja Firma'}</Text>
            <Text style={{marginTop: 5}}>Oferta cenowa</Text>
          </View>
          <View>
            <Text style={styles.label}>Data wystawienia:</Text>
            <Text>{new Date().toLocaleDateString('pl-PL')}</Text>
            {clientData.validUntil && (
              <>
                <Text style={[styles.label, {marginTop: 5}]}>Ważna do:</Text>
                <Text>{new Date(clientData.validUntil).toLocaleDateString('pl-PL')}</Text>
              </>
            )}
          </View>
        </View>

        {/* Dane Stron */}
        <View style={{flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20}}>
          <View style={{width: '45%'}}>
            <Text style={[styles.label]}>WYKONAWCA:</Text>
            <Text style={{fontWeight: 'bold'}}>{userProfile.companyName}</Text>
            {userProfile.nip && <Text>NIP: {userProfile.nip}</Text>}
            {userProfile.address && <Text>{userProfile.address}</Text>}
            {userProfile.city && <Text>{userProfile.city}</Text>}
            <Text style={{marginTop: 5}}>Email: {userProfile.email || '-'}</Text>
            {userProfile.phone && <Text>Tel: {userProfile.phone}</Text>}
          </View>
          
          <View style={{width: '45%'}}>
            <Text style={[styles.label]}>DLA KLIENTA:</Text>
            <Text style={{fontWeight: 'bold'}}>{clientData.clientName || 'Klient detaliczny'}</Text>
            {clientData.nip && <Text>NIP: {clientData.nip}</Text>}
          </View>
        </View>

        {/* Tytuł Projektu */}
        <Text style={{fontSize: 12, fontWeight: 'bold', marginBottom: 5}}>
          Projekt: {clientData.projectTitle}
        </Text>

        {/* Tabela Usług */}
        <View style={styles.tableHeader}>
          <Text style={styles.colDesc}>Nazwa usługi / Opis</Text>
          <Text style={styles.colQty}>Ilość</Text>
          <Text style={styles.colPrice}>Cena jedn.</Text>
          <Text style={styles.colTotal}>Wartość</Text>
        </View>

        {items.map((item) => (
          <View key={item.id} style={styles.tableRow}>
            <Text style={styles.colDesc}>{item.name}</Text>
            <Text style={styles.colQty}>{item.qty}</Text>
            <Text style={styles.colPrice}>{item.price.toFixed(2)}</Text>
            <Text style={styles.colTotal}>{(item.qty * item.price).toFixed(2)}</Text>
          </View>
        ))}

        {/* Podsumowanie Finansowe */}
        <View style={styles.summary}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Suma Netto:</Text>
            <Text style={styles.summaryValue}>{totalNet.toFixed(2)} PLN</Text>
          </View>
          {taxRate > 0 && (
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>VAT (23%):</Text>
              <Text style={styles.summaryValue}>{taxAmount.toFixed(2)} PLN</Text>
            </View>
          )}
          <View style={styles.totalRow}>
            <Text style={[styles.summaryLabel, {fontWeight: 'bold', color: '#000'}]}>DO ZAPŁATY:</Text>
            <Text style={[styles.summaryValue, styles.totalLarge]}>{totalGross.toFixed(2)} PLN</Text>
          </View>
        </View>

        {/* --- DIAGNOSTYKA START --- */}
        {/* <View>
          <Text style={{ color: 'black', fontWeight: 'bold' }}>
            Sprzęt do zlecenia:
          </Text>
          {gear ? gear.map((gear) => (
            <Text style={{ color: 'black' }}> {gear.name}</Text>
          )):""}

        </View> */}

        <View style={{marginTop: 20}}>
          <Text style={{ color: 'black', fontWeight: 'bold' }}>
            Zestaw realizacyjny:
          </Text>

          <View
            style={{
              flexDirection: 'row',
              flexWrap: 'wrap',
              marginTop: 10
            }}
          >
            {gear
              ? gear.map((g, index) => (
                  <Text
                    key={index}
                    style={{
                      color: 'black',
                      width: gear.length > 4 ? '50%' : '100%'
                    }}
                  >
                    • {g.name}
                  </Text>
                ))
              : null}
          </View>
        </View>

        {/* --- DIAGNOSTYKA KONIEC --- */}

        {/* Warunki Płatności */}
<View break style={styles.paymentSection}>
            <Text style={{fontSize: 10, fontWeight: 'bold', marginBottom: 10, color: '#333'}}>Warunki Płatności:</Text>
            
            <View style={styles.paymentRow}>
                <Text style={styles.paymentLabel}>Wymagana zaliczka:</Text>
                <Text style={styles.paymentValue}>
                   {clientData.advance ? clientData.advance : 'Brak (płatne całość po realizacji)'}
                </Text>
            </View>

            <View style={styles.paymentRow}>
                <Text style={styles.paymentLabel}>Termin płatności:</Text>
                <Text style={styles.paymentValue}>
                    {clientData.paymentTerms === '0' ? 'Przedpłata / Gotówka' : `${clientData.paymentTerms} dni od wystawienia faktury`}
                </Text>
            </View>

            {userProfile.bankAccount && (
                <View style={{marginTop: 10, padding: 10, backgroundColor: '#f9fafb', borderRadius: 4}}>
                    <Text style={{fontSize: 9, color: '#666'}}>Dane do przelewu:</Text>
                    <Text style={styles.bankAccount}>{userProfile.bankAccount}</Text>
                </View>
            )}
        </View>

        {/* Stopka */}
        <View style={styles.footer}>
          <Text>Niniejsza oferta nie stanowi wiążącej umowy.</Text>
        </View>

      </Page>
    </Document>
  );
};

export default OfferDocument;