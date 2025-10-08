import React, { useState, useEffect } from 'react';
import './Invoices.css';

const Invoices = () => {
  const [invoices, setInvoices] = useState([]);
  const [clients, setClients] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [newInvoice, setNewInvoice] = useState({
    clientId: '',
    clientName: '',
    invoiceNumber: '',
    issueDate: new Date().toISOString().split('T')[0],
    dueDate: '',
    items: [{ description: '', quantity: 1, rate: 0, amount: 0 }],
    notes: '',
    status: 'draft'
  });

  useEffect(() => {
    const savedClients = localStorage.getItem('freelanceClients');
    if (savedClients) {
      setClients(JSON.parse(savedClients));
    }

    const savedInvoices = localStorage.getItem('freelanceInvoices');
    if (savedInvoices) {
      setInvoices(JSON.parse(savedInvoices));
    } else {
      // Start with empty invoices array
      setInvoices([]);
      localStorage.setItem('freelanceInvoices', JSON.stringify([]));
    }
  }, []);

  const saveInvoices = (invoicesList) => {
    setInvoices(invoicesList);
    localStorage.setItem('freelanceInvoices', JSON.stringify(invoicesList));
  };

  const generateInvoiceNumber = () => {
    const lastInvoice = invoices.sort((a, b) => b.id - a.id)[0];
    const lastNumber = lastInvoice ? parseInt(lastInvoice.invoiceNumber.split('-')[1]) : 0;
    return `INV-${String(lastNumber + 1).padStart(3, '0')}`;
  };

  const calculateItemAmount = (quantity, rate) => {
    return quantity * rate;
  };

  const calculateInvoiceTotal = (items) => {
    const subtotal = items.reduce((sum, item) => sum + item.amount, 0);
    const tax = subtotal * 0.08; // 8% tax
    return { subtotal, tax, total: subtotal + tax };
  };

  const handleItemChange = (index, field, value) => {
    const updatedItems = [...newInvoice.items];
    updatedItems[index] = { ...updatedItems[index], [field]: value };
    
    if (field === 'quantity' || field === 'rate') {
      updatedItems[index].amount = calculateItemAmount(updatedItems[index].quantity, updatedItems[index].rate);
    }
    
    setNewInvoice({ ...newInvoice, items: updatedItems });
  };

  const addItem = () => {
    setNewInvoice({
      ...newInvoice,
      items: [...newInvoice.items, { description: '', quantity: 1, rate: 0, amount: 0 }]
    });
  };

  const removeItem = (index) => {
    if (newInvoice.items.length > 1) {
      const updatedItems = newInvoice.items.filter((_, i) => i !== index);
      setNewInvoice({ ...newInvoice, items: updatedItems });
    }
  };

  const handleAddInvoice = () => {
    if (newInvoice.clientId && newInvoice.items.some(item => item.description && item.amount > 0)) {
      const { subtotal, tax, total } = calculateInvoiceTotal(newInvoice.items);
      const invoice = {
        ...newInvoice,
        id: Date.now(),
        invoiceNumber: newInvoice.invoiceNumber || generateInvoiceNumber(),
        subtotal,
        tax,
        total,
        clientName: clients.find(c => c.id === parseInt(newInvoice.clientId))?.name || newInvoice.clientName
      };
      
      const updatedInvoices = [...invoices, invoice];
      saveInvoices(updatedInvoices);
      resetForm();
      setShowAddModal(false);
    }
  };

  const handleEditInvoice = (invoice) => {
    setEditingInvoice(invoice);
    setNewInvoice(invoice);
    setShowAddModal(true);
  };

  const handleUpdateInvoice = () => {
    if (editingInvoice && newInvoice.clientId && newInvoice.items.some(item => item.description && item.amount > 0)) {
      const { subtotal, tax, total } = calculateInvoiceTotal(newInvoice.items);
      const updatedInvoice = {
        ...newInvoice,
        id: editingInvoice.id,
        subtotal,
        tax,
        total,
        clientName: clients.find(c => c.id === parseInt(newInvoice.clientId))?.name || newInvoice.clientName
      };
      
      const updatedInvoices = invoices.map(inv => inv.id === editingInvoice.id ? updatedInvoice : inv);
      saveInvoices(updatedInvoices);
      resetForm();
      setShowAddModal(false);
    }
  };

  const handleStatusChange = (invoiceId, newStatus) => {
    const updatedInvoices = invoices.map(invoice => {
      if (invoice.id === invoiceId) {
        return {
          ...invoice,
          status: newStatus,
          paymentDate: newStatus === 'paid' ? new Date().toISOString().split('T')[0] : null
        };
      }
      return invoice;
    });
    saveInvoices(updatedInvoices);
  };

  const handleDeleteInvoice = (invoiceId) => {
    if (window.confirm('Are you sure you want to delete this invoice?')) {
      const updatedInvoices = invoices.filter(invoice => invoice.id !== invoiceId);
      saveInvoices(updatedInvoices);
    }
  };

  const resetForm = () => {
    setNewInvoice({
      clientId: '',
      clientName: '',
      invoiceNumber: '',
      issueDate: new Date().toISOString().split('T')[0],
      dueDate: '',
      items: [{ description: '', quantity: 1, rate: 0, amount: 0 }],
      notes: '',
      status: 'draft'
    });
    setEditingInvoice(null);
  };

  const filteredInvoices = invoices.filter(invoice => {
    const matchesSearch = invoice.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         invoice.clientName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || invoice.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status) => {
    switch (status) {
      case 'paid': return '#10b981';
      case 'overdue': return '#ef4444';
      case 'pending': return '#f59e0b';
      case 'draft': return '#6b7280';
      default: return '#6b7280';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'paid': return '✅';
      case 'overdue': return '⚠️';
      case 'pending': return '⏳';
      case 'draft': return '📝';
      default: return '📄';
    }
  };

  const totalRevenue = invoices.filter(inv => inv.status === 'paid').reduce((sum, inv) => sum + inv.total, 0);
  const overdueAmount = invoices.filter(inv => inv.status === 'overdue').reduce((sum, inv) => sum + inv.total, 0);
  const pendingAmount = invoices.filter(inv => inv.status === 'pending').reduce((sum, inv) => sum + inv.total, 0);

  return (
    <div className="invoices-page">
      <div className="page-header">
        <div className="page-title">
          <h1>Invoices</h1>
          <p>Create and manage your invoices</p>
        </div>
        <div className="page-actions">
          <button 
            className="btn-primary"
            onClick={() => {
              resetForm();
              setNewInvoice(prev => ({ ...prev, invoiceNumber: generateInvoiceNumber() }));
              setShowAddModal(true);
            }}
          >
            + Create Invoice
          </button>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">💰</div>
          <div className="stat-content">
            <h3>Total Revenue</h3>
            <p className="stat-number">${totalRevenue.toLocaleString()}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">⏳</div>
          <div className="stat-content">
            <h3>Pending</h3>
            <p className="stat-number">${pendingAmount.toLocaleString()}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">⚠️</div>
          <div className="stat-content">
            <h3>Overdue</h3>
            <p className="stat-number">${overdueAmount.toLocaleString()}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📄</div>
          <div className="stat-content">
            <h3>Total Invoices</h3>
            <p className="stat-number">{invoices.length}</p>
          </div>
        </div>
      </div>

      <div className="filters-bar">
        <div className="search-bar">
          <input
            type="text"
            placeholder="Search invoices..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
        <div className="status-filter">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="filter-select"
          >
            <option value="all">All Status</option>
            <option value="draft">Draft</option>
            <option value="pending">Pending</option>
            <option value="paid">Paid</option>
            <option value="overdue">Overdue</option>
          </select>
        </div>
      </div>

      <div className="invoices-table">
        <div className="table-header">
          <div className="table-cell">Invoice #</div>
          <div className="table-cell">Client</div>
          <div className="table-cell">Date</div>
          <div className="table-cell">Amount</div>
          <div className="table-cell">Status</div>
          <div className="table-cell">Actions</div>
        </div>
        {filteredInvoices.map((invoice) => (
          <div key={invoice.id} className="table-row">
            <div className="table-cell">
              <div className="invoice-number">{invoice.invoiceNumber}</div>
            </div>
            <div className="table-cell">{invoice.clientName}</div>
            <div className="table-cell">
              <div className="date-info">
                <div>Issue: {new Date(invoice.issueDate).toLocaleDateString()}</div>
                <div>Due: {new Date(invoice.dueDate).toLocaleDateString()}</div>
              </div>
            </div>
            <div className="table-cell">
              <div className="amount-info">
                <div className="total-amount">${invoice.total.toLocaleString()}</div>
                <div className="subtotal">Sub: ${invoice.subtotal.toLocaleString()}</div>
              </div>
            </div>
            <div className="table-cell">
              <select
                value={invoice.status}
                onChange={(e) => handleStatusChange(invoice.id, e.target.value)}
                className="status-select"
                style={{ borderColor: getStatusColor(invoice.status) }}
              >
                <option value="draft">📝 Draft</option>
                <option value="pending">⏳ Pending</option>
                <option value="paid">✅ Paid</option>
                <option value="overdue">⚠️ Overdue</option>
              </select>
            </div>
            <div className="table-cell">
              <div className="action-buttons">
                <button 
                  className="btn-icon"
                  onClick={() => handleEditInvoice(invoice)}
                  title="Edit"
                >
                  ✏️
                </button>
                <button 
                  className="btn-icon"
                  onClick={() => {/* TODO: Implement PDF export */}}
                  title="Export PDF"
                >
                  📄
                </button>
                <button 
                  className="btn-icon delete"
                  onClick={() => handleDeleteInvoice(invoice.id)}
                  title="Delete"
                >
                  🗑️
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="modal-content large" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingInvoice ? 'Edit Invoice' : 'Create New Invoice'}</h2>
              <button 
                className="modal-close"
                onClick={() => setShowAddModal(false)}
              >
                ✕
              </button>
            </div>
            <div className="modal-body">
              <div className="form-row">
                <div className="form-group">
                  <label>Client *</label>
                  <select
                    value={newInvoice.clientId}
                    onChange={(e) => setNewInvoice({...newInvoice, clientId: e.target.value})}
                  >
                    <option value="">Select a client</option>
                    {clients.map(client => (
                      <option key={client.id} value={client.id}>{client.name}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Invoice Number</label>
                  <input
                    type="text"
                    value={newInvoice.invoiceNumber}
                    onChange={(e) => setNewInvoice({...newInvoice, invoiceNumber: e.target.value})}
                    placeholder="INV-001"
                  />
                </div>
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label>Issue Date</label>
                  <input
                    type="date"
                    value={newInvoice.issueDate}
                    onChange={(e) => setNewInvoice({...newInvoice, issueDate: e.target.value})}
                  />
                </div>
                <div className="form-group">
                  <label>Due Date</label>
                  <input
                    type="date"
                    value={newInvoice.dueDate}
                    onChange={(e) => setNewInvoice({...newInvoice, dueDate: e.target.value})}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Invoice Items</label>
                <div className="items-list">
                  {newInvoice.items.map((item, index) => (
                    <div key={index} className="item-row">
                      <input
                        type="text"
                        placeholder="Description"
                        value={item.description}
                        onChange={(e) => handleItemChange(index, 'description', e.target.value)}
                        className="item-description"
                      />
                      <input
                        type="number"
                        placeholder="Qty"
                        value={item.quantity}
                        onChange={(e) => handleItemChange(index, 'quantity', parseInt(e.target.value) || 0)}
                        className="item-quantity"
                      />
                      <input
                        type="number"
                        placeholder="Rate"
                        value={item.rate}
                        onChange={(e) => handleItemChange(index, 'rate', parseFloat(e.target.value) || 0)}
                        className="item-rate"
                      />
                      <div className="item-amount">${item.amount.toFixed(2)}</div>
                      {newInvoice.items.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeItem(index)}
                          className="btn-remove-item"
                        >
                          🗑️
                        </button>
                      )}
                    </div>
                  ))}
                  <button type="button" onClick={addItem} className="btn-add-item">
                    + Add Item
                  </button>
                </div>
              </div>

              <div className="form-group">
                <label>Notes</label>
                <textarea
                  value={newInvoice.notes}
                  onChange={(e) => setNewInvoice({...newInvoice, notes: e.target.value})}
                  placeholder="Additional notes or payment terms"
                  rows="3"
                />
              </div>

              <div className="invoice-summary">
                <div className="summary-row">
                  <span>Subtotal:</span>
                  <span>${calculateInvoiceTotal(newInvoice.items).subtotal.toFixed(2)}</span>
                </div>
                <div className="summary-row">
                  <span>Tax (8%):</span>
                  <span>${calculateInvoiceTotal(newInvoice.items).tax.toFixed(2)}</span>
                </div>
                <div className="summary-row total">
                  <span>Total:</span>
                  <span>${calculateInvoiceTotal(newInvoice.items).total.toFixed(2)}</span>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button 
                className="btn-secondary"
                onClick={() => setShowAddModal(false)}
              >
                Cancel
              </button>
              <button 
                className="btn-primary"
                onClick={editingInvoice ? handleUpdateInvoice : handleAddInvoice}
              >
                {editingInvoice ? 'Update Invoice' : 'Create Invoice'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Invoices;