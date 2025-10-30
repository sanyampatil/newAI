import { useState, useEffect } from 'react';
import InvoiceForm from './components/InvoiceForm';
import ChatInterface from './components/ChatInterface';
import RecentInvoices from './components/RecentInvoices';
import { generateInvoicePDF } from './utils/pdfGenerator';
import './App.css';

function App() {
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [recentInvoices, setRecentInvoices] = useState([]);

  // Load saved invoices from localStorage
  useEffect(() => {
    const storedInvoices = JSON.parse(localStorage.getItem('invoices')) || [];
    setRecentInvoices(storedInvoices);
  }, []);

  // Save invoice to localStorage and generate PDF
  const handleGeneratePDF = (invoiceData) => {
    try {
      // Generate PDF locally
      generateInvoicePDF(invoiceData);

      // Save to localStorage
      const updatedInvoices = [invoiceData, ...recentInvoices];
      setRecentInvoices(updatedInvoices);
      localStorage.setItem('invoices', JSON.stringify(updatedInvoices));

      alert('Invoice generated and saved locally!');
    } catch (error) {
      console.error('Error generating invoice:', error);
      alert('Error generating invoice PDF.');
    }
  };

  const handleSelectInvoice = (invoice) => {
    setSelectedInvoice(invoice);
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>AI Invoice Generator</h1>
        <p>Create professional invoices instantly</p>
      </header>

      <div className="app-layout">
        <main className="main-content">
          <InvoiceForm onGeneratePDF={handleGeneratePDF} selectedInvoice={selectedInvoice} />
        </main>

        <aside className="sidebar">
          <div className="sidebar-top">
            <RecentInvoices
              invoices={recentInvoices}
              onSelectInvoice={handleSelectInvoice}
            />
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
