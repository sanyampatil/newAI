import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable'; // ✅ correct import

export const generateInvoicePDF = (invoiceData) => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 20;

  let yPosition = margin;

  if (invoiceData.logoUrl) {
    try {
      doc.addImage(invoiceData.logoUrl, 'PNG', margin, yPosition, 30, 30);
      yPosition += 35;
    } catch (error) {
      console.error('Error adding logo:', error);
      yPosition += 10;
    }
  }

  doc.setFontSize(24);
  doc.setFont(undefined, 'bold');
  doc.text('INVOICE', pageWidth - margin, yPosition, { align: 'right' });

  yPosition += 15;

  doc.setFontSize(10);
  doc.setFont(undefined, 'normal');

  const invoiceDetailsY = yPosition;
  doc.setFont(undefined, 'bold');
  doc.text('Invoice Number:', pageWidth - 80, yPosition);
  doc.setFont(undefined, 'normal');
  doc.text(invoiceData.invoiceNumber, pageWidth - margin, yPosition, { align: 'right' });

  yPosition += 6;
  doc.setFont(undefined, 'bold');
  doc.text('Issue Date:', pageWidth - 80, yPosition);
  doc.setFont(undefined, 'normal');
  doc.text(new Date(invoiceData.issueDate).toLocaleDateString(), pageWidth - margin, yPosition, { align: 'right' });

  yPosition += 6;
  doc.setFont(undefined, 'bold');
  doc.text('Due Date:', pageWidth - 80, yPosition);
  doc.setFont(undefined, 'normal');
  doc.text(invoiceData.dueDate ? new Date(invoiceData.dueDate).toLocaleDateString() : 'N/A', pageWidth - margin, yPosition, { align: 'right' });

  yPosition += 6;
  doc.setFont(undefined, 'bold');
  doc.text('Payment Terms:', pageWidth - 80, yPosition);
  doc.setFont(undefined, 'normal');
  doc.text(invoiceData.paymentTerms || 'N/A', pageWidth - margin, yPosition, { align: 'right' });

  yPosition = invoiceDetailsY;

  // FROM Section
  doc.setFontSize(12);
  doc.setFont(undefined, 'bold');
  doc.text('From:', margin, yPosition);
  yPosition += 6;

  doc.setFontSize(10);
  doc.setFont(undefined, 'normal');
  if (invoiceData.businessName) {
    doc.text(invoiceData.businessName, margin, yPosition);
    yPosition += 5;
  }
  if (invoiceData.businessAddress) {
    const addressLines = doc.splitTextToSize(invoiceData.businessAddress, 80);
    doc.text(addressLines, margin, yPosition);
    yPosition += 5 * addressLines.length;
  }
  if (invoiceData.businessPhone) {
    doc.text(invoiceData.businessPhone, margin, yPosition);
    yPosition += 5;
  }
  if (invoiceData.businessEmail) {
    doc.text(invoiceData.businessEmail, margin, yPosition);
    yPosition += 5;
  }
  if (invoiceData.businessTaxId) {
    doc.text(`Tax ID: ${invoiceData.businessTaxId}`, margin, yPosition);
    yPosition += 5;
  }

  yPosition += 10;

  // BILL TO Section
  doc.setFontSize(12);
  doc.setFont(undefined, 'bold');
  doc.text('Bill To:', margin, yPosition);
  yPosition += 6;

  doc.setFontSize(10);
  doc.setFont(undefined, 'normal');
  if (invoiceData.clientName) {
    doc.text(invoiceData.clientName, margin, yPosition);
    yPosition += 5;
  }
  if (invoiceData.clientAddress) {
    const addressLines = doc.splitTextToSize(invoiceData.clientAddress, 80);
    doc.text(addressLines, margin, yPosition);
    yPosition += 5 * addressLines.length;
  }
  if (invoiceData.clientPhone) {
    doc.text(invoiceData.clientPhone, margin, yPosition);
    yPosition += 5;
  }
  if (invoiceData.clientEmail) {
    doc.text(invoiceData.clientEmail, margin, yPosition);
    yPosition += 5;
  }
  if (invoiceData.clientTaxId) {
    doc.text(`Tax ID: ${invoiceData.clientTaxId}`, margin, yPosition);
    yPosition += 5;
  }

  yPosition += 10;

  // ✅ Correct autoTable usage
  const tableData = (invoiceData.items || []).map(item => [
    item.description || '',
    item.quantity?.toString() || '0',
    formatCurrency(item.unitPrice, invoiceData.currency),
    formatCurrency(item.quantity * item.unitPrice, invoiceData.currency)
  ]);

  autoTable(doc, {
    startY: yPosition,
    head: [['Description', 'Quantity', 'Unit Price', 'Amount']],
    body: tableData,
    theme: 'striped',
    headStyles: {
      fillColor: [41, 128, 185],
      textColor: 255,
      fontStyle: 'bold'
    },
    styles: {
      fontSize: 10,
      cellPadding: 5
    },
    columnStyles: {
      0: { cellWidth: 'auto' },
      1: { cellWidth: 30, halign: 'center' },
      2: { cellWidth: 35, halign: 'right' },
      3: { cellWidth: 35, halign: 'right' }
    }
  });

  yPosition = doc.lastAutoTable.finalY + 10;

  // Totals
  const totalsX = pageWidth - 70;
  doc.setFontSize(10);
  doc.setFont(undefined, 'normal');
  doc.text('Subtotal:', totalsX, yPosition);
  doc.text(formatCurrency(invoiceData.subtotal, invoiceData.currency), pageWidth - margin, yPosition, { align: 'right' });

  yPosition += 8;
  doc.setFont(undefined, 'bold');
  doc.setFontSize(12);
  doc.text('Total:', totalsX, yPosition);
  doc.text(formatCurrency(invoiceData.total, invoiceData.currency), pageWidth - margin, yPosition, { align: 'right' });

  // Notes
  if (invoiceData.notes) {
    yPosition += 15;
    doc.setFontSize(10);
    doc.setFont(undefined, 'bold');
    doc.text('Notes:', margin, yPosition);
    yPosition += 6;
    doc.setFont(undefined, 'normal');
    const notesLines = doc.splitTextToSize(invoiceData.notes, pageWidth - 2 * margin);
    doc.text(notesLines, margin, yPosition);
  }

  // Footer
  yPosition = pageHeight - 30;
  doc.setFontSize(8);
  doc.setTextColor(128, 128, 128);
  doc.text('Thank you for your business!', pageWidth / 2, yPosition, { align: 'center' });

  const fileName = `Invoice_${invoiceData.invoiceNumber || 'New'}_${new Date().toISOString().split('T')[0]}.pdf`;
  doc.save(fileName);

  return doc;
};

const formatCurrency = (amount, currency) => {
  const symbols = { USD: '$', EUR: '€', GBP: '£', INR: '₹' };
  const value = parseFloat(amount || 0).toFixed(2);
  return `${symbols[currency] || '$'}${value}`;
};
