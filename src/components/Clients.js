import React, { useState, useEffect } from 'react';
import './Clients.css';

const Clients = () => {
  const [clients, setClients] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingClient, setEditingClient] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [newClient, setNewClient] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    address: '',
    notes: ''
  });

  useEffect(() => {
    const savedClients = localStorage.getItem('freelanceClients');
    if (savedClients) {
      setClients(JSON.parse(savedClients));
    } else {
      // Start with empty clients array
      setClients([]);
      localStorage.setItem('freelanceClients', JSON.stringify([]));
    }
  }, []);

  const saveClients = (clientsList) => {
    setClients(clientsList);
    localStorage.setItem('freelanceClients', JSON.stringify(clientsList));
  };

  const handleAddClient = () => {
    if (newClient.name && newClient.email) {
      const client = {
        ...newClient,
        id: Date.now(),
        totalProjects: 0,
        totalRevenue: 0,
        joinDate: new Date().toISOString().split('T')[0]
      };
      const updatedClients = [...clients, client];
      saveClients(updatedClients);
      setNewClient({ name: '', email: '', phone: '', company: '', address: '', notes: '' });
      setShowAddModal(false);
    }
  };

  const handleEditClient = (client) => {
    setEditingClient(client);
    setNewClient(client);
    setShowAddModal(true);
  };

  const handleUpdateClient = () => {
    if (editingClient && newClient.name && newClient.email) {
      const updatedClients = clients.map(client => 
        client.id === editingClient.id ? { ...newClient, id: editingClient.id } : client
      );
      saveClients(updatedClients);
      setEditingClient(null);
      setNewClient({ name: '', email: '', phone: '', company: '', address: '', notes: '' });
      setShowAddModal(false);
    }
  };

  const handleDeleteClient = (clientId) => {
    if (window.confirm('Are you sure you want to delete this client?')) {
      const updatedClients = clients.filter(client => client.id !== clientId);
      saveClients(updatedClients);
    }
  };

  const filteredClients = clients.filter(client =>
    client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    client.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    client.company.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalRevenue = clients.reduce((sum, client) => sum + client.totalRevenue, 0);
  const totalProjects = clients.reduce((sum, client) => sum + client.totalProjects, 0);

  return (
    <div className="clients-page">
      <div className="page-header">
        <div className="page-title">
          <h1>Clients</h1>
          <p>Manage your client relationships and information</p>
        </div>
        <div className="page-actions">
          <button 
            className="btn-primary"
            onClick={() => {
              setEditingClient(null);
              setNewClient({ name: '', email: '', phone: '', company: '', address: '', notes: '' });
              setShowAddModal(true);
            }}
          >
            + Add Client
          </button>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">👥</div>
          <div className="stat-content">
            <h3>Total Clients</h3>
            <p className="stat-number">{clients.length}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🚀</div>
          <div className="stat-content">
            <h3>Active Projects</h3>
            <p className="stat-number">{totalProjects}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">💰</div>
          <div className="stat-content">
            <h3>Total Revenue</h3>
            <p className="stat-number">${totalRevenue.toLocaleString()}</p>
          </div>
        </div>
      </div>

      <div className="search-bar">
        <input
          type="text"
          placeholder="Search clients..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="search-input"
        />
      </div>

      <div className="clients-grid">
        {filteredClients.map((client) => (
          <div key={client.id} className="client-card">
            <div className="client-header">
              <div className="client-avatar">
                {client.name.charAt(0).toUpperCase()}
              </div>
              <div className="client-info">
                <h3>{client.name}</h3>
                <p>{client.company}</p>
              </div>
              <div className="client-actions">
                <button 
                  className="btn-icon"
                  onClick={() => handleEditClient(client)}
                  title="Edit"
                >
                  ✏️
                </button>
                <button 
                  className="btn-icon delete"
                  onClick={() => handleDeleteClient(client.id)}
                  title="Delete"
                >
                  🗑️
                </button>
              </div>
            </div>
            <div className="client-details">
              <div className="detail-item">
                <span className="detail-label">Email:</span>
                <span className="detail-value">{client.email}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Phone:</span>
                <span className="detail-value">{client.phone}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Projects:</span>
                <span className="detail-value">{client.totalProjects}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Revenue:</span>
                <span className="detail-value">${client.totalRevenue.toLocaleString()}</span>
              </div>
            </div>
            {client.notes && (
              <div className="client-notes">
                <p>{client.notes}</p>
              </div>
            )}
          </div>
        ))}
      </div>

      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingClient ? 'Edit Client' : 'Add New Client'}</h2>
              <button 
                className="modal-close"
                onClick={() => setShowAddModal(false)}
              >
                ✕
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label>Name *</label>
                <input
                  type="text"
                  value={newClient.name}
                  onChange={(e) => setNewClient({...newClient, name: e.target.value})}
                  placeholder="Client name"
                />
              </div>
              <div className="form-group">
                <label>Email *</label>
                <input
                  type="email"
                  value={newClient.email}
                  onChange={(e) => setNewClient({...newClient, email: e.target.value})}
                  placeholder="client@example.com"
                />
              </div>
              <div className="form-group">
                <label>Phone</label>
                <input
                  type="tel"
                  value={newClient.phone}
                  onChange={(e) => setNewClient({...newClient, phone: e.target.value})}
                  placeholder="+1 (555) 123-4567"
                />
              </div>
              <div className="form-group">
                <label>Company</label>
                <input
                  type="text"
                  value={newClient.company}
                  onChange={(e) => setNewClient({...newClient, company: e.target.value})}
                  placeholder="Company name"
                />
              </div>
              <div className="form-group">
                <label>Address</label>
                <textarea
                  value={newClient.address}
                  onChange={(e) => setNewClient({...newClient, address: e.target.value})}
                  placeholder="Full address"
                  rows="3"
                />
              </div>
              <div className="form-group">
                <label>Notes</label>
                <textarea
                  value={newClient.notes}
                  onChange={(e) => setNewClient({...newClient, notes: e.target.value})}
                  placeholder="Additional notes about the client"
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
                onClick={editingClient ? handleUpdateClient : handleAddClient}
              >
                {editingClient ? 'Update Client' : 'Add Client'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Clients;