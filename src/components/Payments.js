import React, { useState, useEffect } from 'react';
import './Payments.css';

const Payments = () => {
  const [payments, setPayments] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingPayment, setEditingPayment] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [newPayment, setNewPayment] = useState({
    invoiceId: '',
    invoiceNumber: '',
    clientName: '',
    amount: 0,
    paymentMethod: 'bank_transfer',
    paymentDate: new Date().toISOString().split('T')[0],
    reference: '',
    notes: '',
    status: 'completed'
  });

  useEffect(() => {
    const savedInvoices = localStorage.getItem('freelanceInvoices');
    if (savedInvoices) {
      setInvoices(JSON.parse(savedInvoices));
    }

    const savedPayments = localStorage.getItem('freelancePayments');
    if (savedPayments) {
      setPayments(JSON.parse(savedPayments));
    } else {
      // Start with empty payments array
      setPayments([]);
      localStorage.setItem('freelancePayments', JSON.stringify([]));
    }
  }, []);

  const savePayments = (paymentsList) => {
    setPayments(paymentsList);
    localStorage.setItem('freelancePayments', JSON.stringify(paymentsList));
  };

  const handleAddPayment = () => {
    if (newPayment.invoiceId && newPayment.amount > 0) {
      const payment = {
        ...newPayment,
        id: Date.now(),
        createdAt: new Date().toISOString().split('T')[0]
      };
      const updatedPayments = [...payments, payment];
      savePayments(updatedPayments);
      resetForm();
      setShowAddModal(false);
    }
  };

  const handleEditPayment = (payment) => {
    setEditingPayment(payment);
    setNewPayment(payment);
    setShowAddModal(true);
  };

  const handleUpdatePayment = () => {
    if (editingPayment && newPayment.invoiceId && newPayment.amount > 0) {
      const updatedPayment = {
        ...newPayment,
        id: editingPayment.id
      };
      const updatedPayments = payments.map(pay => pay.id === editingPayment.id ? updatedPayment : pay);
      savePayments(updatedPayments);
      resetForm();
      setShowAddModal(false);
    }
  };

  const handleDeletePayment = (paymentId) => {
    if (window.confirm('Are you sure you want to delete this payment?')) {
      const updatedPayments = payments.filter(payment => payment.id !== paymentId);
      savePayments(updatedPayments);
    }
  };

  const resetForm = () => {
    setNewPayment({
      invoiceId: '',
      invoiceNumber: '',
      clientName: '',
      amount: 0,
      paymentMethod: 'bank_transfer',
      paymentDate: new Date().toISOString().split('T')[0],
      reference: '',
      notes: '',
      status: 'completed'
    });
    setEditingPayment(null);
  };

  const filteredPayments = payments.filter(payment => {
    const matchesSearch = payment.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         payment.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         payment.reference.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || payment.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getPaymentMethodIcon = (method) => {
    switch (method) {
      case 'bank_transfer': return '🏦';
      case 'credit_card': return '💳';
      case 'paypal': return '🅿️';
      case 'cash': return '💵';
      case 'check': return '📝';
      default: return '💰';
    }
  };

  const getPaymentMethodName = (method) => {
    switch (method) {
      case 'bank_transfer': return 'Bank Transfer';
      case 'credit_card': return 'Credit Card';
      case 'paypal': return 'PayPal';
      case 'cash': return 'Cash';
      case 'check': return 'Check';
      default: return 'Other';
    }
  };

  const totalRevenue = payments.filter(p => p.status === 'completed').reduce((sum, p) => sum + p.amount, 0);
  const pendingPayments = payments.filter(p => p.status === 'pending').length;
  const thisMonthRevenue = payments.filter(p => {
    const paymentDate = new Date(p.paymentDate);
    const now = new Date();
    return p.status === 'completed' && 
           paymentDate.getMonth() === now.getMonth() && 
           paymentDate.getFullYear() === now.getFullYear();
  }).reduce((sum, p) => sum + p.amount, 0);

  return (
    <div className="payments-page">
      <div className="page-header">
        <div className="page-title">
          <h1>Payments</h1>
          <p>Track payment history and manage transactions</p>
        </div>
        <div className="page-actions">
          <button 
            className="btn-primary"
            onClick={() => {
              resetForm();
              setShowAddModal(true);
            }}
          >
            + Record Payment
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
          <div className="stat-icon">📅</div>
          <div className="stat-content">
            <h3>This Month</h3>
            <p className="stat-number">${thisMonthRevenue.toLocaleString()}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">⏳</div>
          <div className="stat-content">
            <h3>Pending</h3>
            <p className="stat-number">{pendingPayments}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📊</div>
          <div className="stat-content">
            <h3>Total Payments</h3>
            <p className="stat-number">{payments.length}</p>
          </div>
        </div>
      </div>

      <div className="filters-bar">
        <div className="search-bar">
          <input
            type="text"
            placeholder="Search payments..."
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
            <option value="completed">Completed</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
          </select>
        </div>
      </div>

      <div className="payments-table">
        <div className="table-header">
          <div className="table-cell">Invoice</div>
          <div className="table-cell">Client</div>
          <div className="table-cell">Amount</div>
          <div className="table-cell">Method</div>
          <div className="table-cell">Date</div>
          <div className="table-cell">Reference</div>
          <div className="table-cell">Actions</div>
        </div>
        {filteredPayments.map((payment) => (
          <div key={payment.id} className="table-row">
            <div className="table-cell">
              <div className="invoice-info">
                <div className="invoice-number">{payment.invoiceNumber}</div>
              </div>
            </div>
            <div className="table-cell">{payment.clientName}</div>
            <div className="table-cell">
              <div className="amount-info">
                <div className="total-amount">${payment.amount.toLocaleString()}</div>
              </div>
            </div>
            <div className="table-cell">
              <div className="payment-method">
                <span className="method-icon">{getPaymentMethodIcon(payment.paymentMethod)}</span>
                <span className="method-name">{getPaymentMethodName(payment.paymentMethod)}</span>
              </div>
            </div>
            <div className="table-cell">
              <div className="date-info">
                {new Date(payment.paymentDate).toLocaleDateString()}
              </div>
            </div>
            <div className="table-cell">
              <div className="reference-info">
                {payment.reference}
              </div>
            </div>
            <div className="table-cell">
              <div className="action-buttons">
                <button 
                  className="btn-icon"
                  onClick={() => handleEditPayment(payment)}
                  title="Edit"
                >
                  ✏️
                </button>
                <button 
                  className="btn-icon delete"
                  onClick={() => handleDeletePayment(payment.id)}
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
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingPayment ? 'Edit Payment' : 'Record New Payment'}</h2>
              <button 
                className="modal-close"
                onClick={() => setShowAddModal(false)}
              >
                ✕
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label>Invoice *</label>
                <select
                  value={newPayment.invoiceId}
                  onChange={(e) => {
                    const selectedInvoice = invoices.find(inv => inv.id === parseInt(e.target.value));
                    setNewPayment({
                      ...newPayment,
                      invoiceId: e.target.value,
                      invoiceNumber: selectedInvoice?.invoiceNumber || '',
                      clientName: selectedInvoice?.clientName || '',
                      amount: selectedInvoice?.total || 0
                    });
                  }}
                >
                  <option value="">Select an invoice</option>
                  {invoices.filter(inv => inv.status !== 'paid').map(invoice => (
                    <option key={invoice.id} value={invoice.id}>
                      {invoice.invoiceNumber} - {invoice.clientName} (${invoice.total})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Amount *</label>
                  <input
                    type="number"
                    value={newPayment.amount}
                    onChange={(e) => setNewPayment({...newPayment, amount: parseFloat(e.target.value) || 0})}
                    placeholder="0.00"
                    step="0.01"
                  />
                </div>
                <div className="form-group">
                  <label>Payment Method</label>
                  <select
                    value={newPayment.paymentMethod}
                    onChange={(e) => setNewPayment({...newPayment, paymentMethod: e.target.value})}
                  >
                    <option value="bank_transfer">Bank Transfer</option>
                    <option value="credit_card">Credit Card</option>
                    <option value="paypal">PayPal</option>
                    <option value="cash">Cash</option>
                    <option value="check">Check</option>
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Payment Date</label>
                  <input
                    type="date"
                    value={newPayment.paymentDate}
                    onChange={(e) => setNewPayment({...newPayment, paymentDate: e.target.value})}
                  />
                </div>
                <div className="form-group">
                  <label>Reference/Transaction ID</label>
                  <input
                    type="text"
                    value={newPayment.reference}
                    onChange={(e) => setNewPayment({...newPayment, reference: e.target.value})}
                    placeholder="Transaction reference"
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Notes</label>
                <textarea
                  value={newPayment.notes}
                  onChange={(e) => setNewPayment({...newPayment, notes: e.target.value})}
                  placeholder="Additional payment notes"
                  rows="3"
                />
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
                onClick={editingPayment ? handleUpdatePayment : handleAddPayment}
              >
                {editingPayment ? 'Update Payment' : 'Record Payment'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Payments;
