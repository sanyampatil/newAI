import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

const RecentInvoices = ({ onSelectInvoice }) => {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchInvoices();
  }, []);

  const fetchInvoices = async () => {
    try {
      const { data, error } = await supabase
        .from('invoices')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(10);

      if (error) throw error;
      setInvoices(data || []);
    } catch (error) {
      console.error('Error fetching invoices:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const formatCurrency = (amount, currency) => {
    const symbols = {
      USD: '$',
      EUR: '€',
      GBP: '£',
      INR: '₹'
    };
    return `${symbols[currency] || '$'}${parseFloat(amount).toFixed(2)}`;
  };

  return (
    <div className="recent-invoices">
      <div className="recent-header">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" strokeWidth="2"/>
          <polyline points="14 2 14 8 20 8" strokeWidth="2"/>
          <line x1="16" y1="13" x2="8" y2="13" strokeWidth="2"/>
          <line x1="16" y1="17" x2="8" y2="17" strokeWidth="2"/>
          <polyline points="10 9 9 9 8 9" strokeWidth="2"/>
        </svg>
        <h3>Recent Invoices</h3>
      </div>

      <div className="recent-content">
        {loading ? (
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Loading invoices...</p>
          </div>
        ) : invoices.length === 0 ? (
          <div className="empty-state">
            <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
            </svg>
            <h4>No invoices yet</h4>
            <p>Your recent invoices will appear here</p>
          </div>
        ) : (
          <div className="invoice-list">
            {invoices.map((invoice) => (
              <div
                key={invoice.id}
                className="invoice-item"
                onClick={() => onSelectInvoice && onSelectInvoice(invoice)}
              >
                <div className="invoice-item-header">
                  <span className="invoice-number">{invoice.invoice_number}</span>
                  <span className="invoice-amount">
                    {formatCurrency(invoice.total, invoice.currency)}
                  </span>
                </div>
                <div className="invoice-item-client">{invoice.client_name}</div>
                <div className="invoice-item-date">{formatDate(invoice.created_at)}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default RecentInvoices;
