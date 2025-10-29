import { useState } from 'react';

const InvoiceForm = ({ onGeneratePDF }) => {
  const [invoiceData, setInvoiceData] = useState({
    invoiceNumber: 'INV-0001',
    issueDate: new Date().toISOString().split('T')[0],
    dueDate: '',
    paymentTerms: 'NET30',
    currency: 'USD',
    logoUrl: '',
    businessName: '',
    businessAddress: '',
    businessPhone: '',
    businessEmail: '',
    businessTaxId: '',
    clientName: '',
    clientAddress: '',
    clientPhone: '',
    clientEmail: '',
    clientTaxId: '',
    notes: ''
  });

  const [items, setItems] = useState([
    { description: '', quantity: 1, unitPrice: 0 }
  ]);

  const [logoPreview, setLogoPreview] = useState(null);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setInvoiceData(prev => ({ ...prev, [name]: value }));
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoPreview(reader.result);
        setInvoiceData(prev => ({ ...prev, logoUrl: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleItemChange = (index, field, value) => {
    const newItems = [...items];
    newItems[index][field] = value;
    setItems(newItems);
  };

  const addItem = () => {
    setItems([...items, { description: '', quantity: 1, unitPrice: 0 }]);
  };

  const removeItem = (index) => {
    if (items.length > 1) {
      setItems(items.filter((_, i) => i !== index));
    }
  };

  const calculateSubtotal = () => {
    return items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
  };

  const calculateTotal = () => {
    return calculateSubtotal();
  };

  const handleGenerateInvoice = () => {
    const invoiceWithItems = {
      ...invoiceData,
      items,
      subtotal: calculateSubtotal(),
      total: calculateTotal()
    };
    onGeneratePDF(invoiceWithItems);
  };

  return (
    <div className="invoice-form">
      <h2>Create New Invoice</h2>

      <div className="form-section">
        <h3>Invoice Details</h3>
        <div className="form-grid">
          <div className="logo-upload">
            <div className="logo-preview">
              {logoPreview ? (
                <img src={logoPreview} alt="Logo" />
              ) : (
                <div className="upload-placeholder">
                  <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <rect x="3" y="3" width="18" height="18" rx="2" strokeWidth="2"/>
                    <line x1="12" y1="8" x2="12" y2="16" strokeWidth="2"/>
                    <line x1="8" y1="12" x2="16" y2="12" strokeWidth="2"/>
                  </svg>
                  <p>Upload logo</p>
                </div>
              )}
            </div>
            <input
              type="file"
              id="logo-upload"
              accept="image/jpeg,image/png,image/svg+xml"
              onChange={handleLogoUpload}
              style={{ display: 'none' }}
            />
            <button
              type="button"
              className="btn-upload"
              onClick={() => document.getElementById('logo-upload').click()}
            >
              Upload
            </button>
            <small>Supported formats: JPG, PNG, SVG</small>
            <small>Recommended size: 500px × 500px</small>
            <small>Max upload size: 1 MB</small>
          </div>

          <div className="form-fields">
            <div className="form-row">
              <div className="form-group">
                <label>Invoice Number</label>
                <input
                  type="text"
                  name="invoiceNumber"
                  value={invoiceData.invoiceNumber}
                  onChange={handleInputChange}
                  placeholder="INV-0001"
                />
              </div>
              <div className="form-group">
                <label>Payment Terms</label>
                <select
                  name="paymentTerms"
                  value={invoiceData.paymentTerms}
                  onChange={handleInputChange}
                >
                  <option value="NET30">NET30</option>
                  <option value="NET15">NET15</option>
                  <option value="NET60">NET60</option>
                  <option value="DUE_ON_RECEIPT">Due on Receipt</option>
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Issue Date</label>
                <input
                  type="date"
                  name="issueDate"
                  value={invoiceData.issueDate}
                  onChange={handleInputChange}
                />
              </div>
              <div className="form-group">
                <label>Due Date</label>
                <input
                  type="date"
                  name="dueDate"
                  value={invoiceData.dueDate}
                  onChange={handleInputChange}
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Currency</label>
                <select
                  name="currency"
                  value={invoiceData.currency}
                  onChange={handleInputChange}
                >
                  <option value="USD">USD ($)</option>
                  <option value="EUR">EUR (€)</option>
                  <option value="GBP">GBP (£)</option>
                  <option value="INR">INR (₹)</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="form-section">
        <div className="form-row">
          <div className="form-group-half">
            <h3>Invoice From</h3>
            <small>Your Business Details</small>
            <textarea
              name="businessName"
              placeholder="Business Name,&#10;Address,&#10;Phone,&#10;Email,&#10;TAX ID, etc."
              value={`${invoiceData.businessName}${invoiceData.businessAddress ? '\n' + invoiceData.businessAddress : ''}${invoiceData.businessPhone ? '\n' + invoiceData.businessPhone : ''}${invoiceData.businessEmail ? '\n' + invoiceData.businessEmail : ''}${invoiceData.businessTaxId ? '\n' + invoiceData.businessTaxId : ''}`}
              onChange={(e) => {
                const lines = e.target.value.split('\n');
                setInvoiceData(prev => ({
                  ...prev,
                  businessName: lines[0] || '',
                  businessAddress: lines[1] || '',
                  businessPhone: lines[2] || '',
                  businessEmail: lines[3] || '',
                  businessTaxId: lines[4] || ''
                }));
              }}
              rows={6}
            />
          </div>

          <div className="form-group-half">
            <h3>Bill To</h3>
            <small>Client Details</small>
            <textarea
              name="clientName"
              placeholder="Client/Business Name,&#10;Address,&#10;Phone,&#10;Email,&#10;TAX ID, etc."
              value={`${invoiceData.clientName}${invoiceData.clientAddress ? '\n' + invoiceData.clientAddress : ''}${invoiceData.clientPhone ? '\n' + invoiceData.clientPhone : ''}${invoiceData.clientEmail ? '\n' + invoiceData.clientEmail : ''}${invoiceData.clientTaxId ? '\n' + invoiceData.clientTaxId : ''}`}
              onChange={(e) => {
                const lines = e.target.value.split('\n');
                setInvoiceData(prev => ({
                  ...prev,
                  clientName: lines[0] || '',
                  clientAddress: lines[1] || '',
                  clientPhone: lines[2] || '',
                  clientEmail: lines[3] || '',
                  clientTaxId: lines[4] || ''
                }));
              }}
              rows={6}
            />
          </div>
        </div>
      </div>

      <div className="form-section">
        <h3>Items</h3>
        <div className="items-table">
          <div className="items-header">
            <div className="item-desc">Description</div>
            <div className="item-qty">Quantity</div>
            <div className="item-price">Unit Price</div>
            <div className="item-amount">Amount</div>
            <div className="item-action"></div>
          </div>
          {items.map((item, index) => (
            <div key={index} className="item-row">
              <input
                type="text"
                placeholder="Item description"
                value={item.description}
                onChange={(e) => handleItemChange(index, 'description', e.target.value)}
                className="item-desc"
              />
              <input
                type="number"
                placeholder="1"
                value={item.quantity}
                onChange={(e) => handleItemChange(index, 'quantity', parseFloat(e.target.value) || 0)}
                className="item-qty"
                min="0"
                step="0.01"
              />
              <input
                type="number"
                placeholder="0.00"
                value={item.unitPrice}
                onChange={(e) => handleItemChange(index, 'unitPrice', parseFloat(e.target.value) || 0)}
                className="item-price"
                min="0"
                step="0.01"
              />
              <div className="item-amount">
                {(item.quantity * item.unitPrice).toFixed(2)}
              </div>
              <button
                type="button"
                onClick={() => removeItem(index)}
                className="btn-remove"
                disabled={items.length === 1}
              >
                ×
              </button>
            </div>
          ))}
        </div>
        <button type="button" onClick={addItem} className="btn-add-item">
          + Add Item
        </button>

        <div className="totals">
          <div className="total-row">
            <span>Subtotal:</span>
            <span>${calculateSubtotal().toFixed(2)}</span>
          </div>
          <div className="total-row total-final">
            <span>Total:</span>
            <span>${calculateTotal().toFixed(2)}</span>
          </div>
        </div>
      </div>

      <div className="form-section">
        <h3>Notes</h3>
        <textarea
          name="notes"
          placeholder="Additional notes or payment instructions..."
          value={invoiceData.notes}
          onChange={handleInputChange}
          rows={3}
        />
      </div>

      <button type="button" onClick={handleGenerateInvoice} className="btn-generate">
        Generate Invoice PDF
      </button>
    </div>
  );
};

export default InvoiceForm;
