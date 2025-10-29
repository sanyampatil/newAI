import { useState } from 'react';
import InvoiceForm from './components/InvoiceForm';
import ChatInterface from './components/ChatInterface';
import RecentInvoices from './components/RecentInvoices';
import { generateInvoicePDF } from './utils/pdfGenerator';
import { supabase } from './lib/supabase';
import './App.css';

function App() {
  const [selectedInvoice, setSelectedInvoice] = useState(null);

  const handleGeneratePDF = async (invoiceData) => {
    try {
      generateInvoicePDF(invoiceData);

      const { data: { user } } = await supabase.auth.getUser();

      if (user) {
        const { data: invoice, error: invoiceError } = await supabase
          .from('invoices')
          .insert([
            {
              user_id: user.id,
              invoice_number: invoiceData.invoiceNumber,
              issue_date: invoiceData.issueDate,
              due_date: invoiceData.dueDate,
              payment_terms: invoiceData.paymentTerms,
              currency: invoiceData.currency,
              logo_url: invoiceData.logoUrl,
              business_name: invoiceData.businessName,
              business_address: invoiceData.businessAddress,
              business_phone: invoiceData.businessPhone,
              business_email: invoiceData.businessEmail,
              business_tax_id: invoiceData.businessTaxId,
              client_name: invoiceData.clientName,
              client_address: invoiceData.clientAddress,
              client_phone: invoiceData.clientPhone,
              client_email: invoiceData.clientEmail,
              client_tax_id: invoiceData.clientTaxId,
              subtotal: invoiceData.subtotal,
              tax_amount: 0,
              total: invoiceData.total,
              notes: invoiceData.notes
            }
          ])
          .select()
          .single();

        if (invoiceError) throw invoiceError;

        if (invoice && invoiceData.items) {
          const itemsToInsert = invoiceData.items.map(item => ({
            invoice_id: invoice.id,
            description: item.description,
            quantity: item.quantity,
            unit_price: item.unitPrice,
            amount: item.quantity * item.unitPrice
          }));

          const { error: itemsError } = await supabase
            .from('invoice_items')
            .insert(itemsToInsert);

          if (itemsError) throw itemsError;
        }

        alert('Invoice generated and saved successfully!');
      } else {
        alert('Invoice PDF generated! Sign in to save invoices to your account.');
      }
    } catch (error) {
      console.error('Error saving invoice:', error);
      alert('Invoice PDF generated, but there was an error saving to database.');
    }
  };

  const handleSelectInvoice = (invoice) => {
    setSelectedInvoice(invoice);
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>AI Invoice Generator</h1>
        <p>Create professional invoices with AI assistance</p>
      </header>

      <div className="app-layout">
        <main className="main-content">
          <InvoiceForm onGeneratePDF={handleGeneratePDF} />
        </main>

        <aside className="sidebar">
          <div className="sidebar-top">
            <RecentInvoices onSelectInvoice={handleSelectInvoice} />
          </div>
          <div className="sidebar-bottom">
            <ChatInterface />
          </div>
        </aside>
      </div>
    </div>
  );
}

export default App;
