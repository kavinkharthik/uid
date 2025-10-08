import React, { useState, useEffect } from 'react';
import './Reports.css';

const Reports = () => {
  const [reports, setReports] = useState({
    invoices: [],
    projects: [],
    clients: [],
    payments: []
  });
  const [dateRange, setDateRange] = useState({
    start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    end: new Date().toISOString().split('T')[0]
  });

  useEffect(() => {
    const savedInvoices = localStorage.getItem('freelanceInvoices');
    const savedProjects = localStorage.getItem('freelanceProjects');
    const savedClients = localStorage.getItem('freelanceClients');
    const savedPayments = localStorage.getItem('freelancePayments');

    setReports({
      invoices: savedInvoices ? JSON.parse(savedInvoices) : [],
      projects: savedProjects ? JSON.parse(savedProjects) : [],
      clients: savedClients ? JSON.parse(savedClients) : [],
      payments: savedPayments ? JSON.parse(savedPayments) : []
    });
  }, []);

  const getFilteredData = () => {
    const startDate = new Date(dateRange.start);
    const endDate = new Date(dateRange.end);

    return {
      invoices: reports.invoices.filter(inv => {
        const invoiceDate = new Date(inv.issueDate);
        return invoiceDate >= startDate && invoiceDate <= endDate;
      }),
      projects: reports.projects.filter(proj => {
        const projectDate = new Date(proj.startDate);
        return projectDate >= startDate && projectDate <= endDate;
      }),
      clients: reports.clients,
      payments: reports.payments.filter(pay => {
        const paymentDate = new Date(pay.date);
        return paymentDate >= startDate && paymentDate <= endDate;
      })
    };
  };

  const filteredData = getFilteredData();

  const calculateMetrics = () => {
    const invoices = filteredData.invoices;
    const projects = filteredData.projects;
    const clients = filteredData.clients;

    const totalRevenue = invoices.filter(inv => inv.status === 'paid').reduce((sum, inv) => sum + inv.total, 0);
    const pendingRevenue = invoices.filter(inv => inv.status === 'pending').reduce((sum, inv) => sum + inv.total, 0);
    const overdueRevenue = invoices.filter(inv => inv.status === 'overdue').reduce((sum, inv) => sum + inv.total, 0);
    
    const activeProjects = projects.filter(p => p.status === 'in-progress').length;
    const completedProjects = projects.filter(p => p.status === 'completed').length;
    const totalProjects = projects.length;

    const averageProjectValue = projects.length > 0 ? projects.reduce((sum, p) => sum + p.budget, 0) / projects.length : 0;
    const averageInvoiceValue = invoices.length > 0 ? invoices.reduce((sum, inv) => sum + inv.total, 0) / invoices.length : 0;

    return {
      totalRevenue,
      pendingRevenue,
      overdueRevenue,
      activeProjects,
      completedProjects,
      totalProjects,
      averageProjectValue,
      averageInvoiceValue,
      totalClients: clients.length
    };
  };

  const metrics = calculateMetrics();

  const getMonthlyRevenue = () => {
    const monthlyData = {};
    const invoices = filteredData.invoices.filter(inv => inv.status === 'paid');
    
    invoices.forEach(invoice => {
      const month = new Date(invoice.issueDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
      monthlyData[month] = (monthlyData[month] || 0) + invoice.total;
    });

    return Object.entries(monthlyData).map(([month, revenue]) => ({ month, revenue }));
  };

  const getProjectStatusDistribution = () => {
    const statusCount = {};
    filteredData.projects.forEach(project => {
      statusCount[project.status] = (statusCount[project.status] || 0) + 1;
    });

    return Object.entries(statusCount).map(([status, count]) => ({ status, count }));
  };

  const getClientRevenue = () => {
    const clientRevenue = {};
    filteredData.invoices.filter(inv => inv.status === 'paid').forEach(invoice => {
      clientRevenue[invoice.clientName] = (clientRevenue[invoice.clientName] || 0) + invoice.total;
    });

    return Object.entries(clientRevenue)
      .map(([client, revenue]) => ({ client, revenue }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);
  };

  const monthlyRevenue = getMonthlyRevenue();
  const projectStatus = getProjectStatusDistribution();
  const topClients = getClientRevenue();

  const SimpleBarChart = ({ data, title, color = '#667eea' }) => {
    const maxValue = Math.max(...data.map(d => d.revenue || d.count));
    
    return (
      <div className="chart-container">
        <h3>{title}</h3>
        <div className="bar-chart">
          {data.map((item, index) => (
            <div key={index} className="bar-item">
              <div className="bar-label">{item.month || item.status || item.client}</div>
              <div className="bar-wrapper">
                <div 
                  className="bar"
                  style={{ 
                    width: `${((item.revenue || item.count) / maxValue) * 100}%`,
                    backgroundColor: color
                  }}
                ></div>
                <span className="bar-value">
                  ${item.revenue ? item.revenue.toLocaleString() : item.count}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const SimplePieChart = ({ data, title }) => {
    const colors = ['#667eea', '#764ba2', '#f093fb', '#f5576c', '#4facfe'];
    const total = data.reduce((sum, item) => sum + item.count, 0);
    
    return (
      <div className="chart-container">
        <h3>{title}</h3>
        <div className="pie-chart">
          {data.map((item, index) => (
            <div key={index} className="pie-item">
              <div 
                className="pie-color"
                style={{ backgroundColor: colors[index % colors.length] }}
              ></div>
              <span className="pie-label">{item.status}</span>
              <span className="pie-value">{item.count}</span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="reports-page">
      <div className="page-header">
        <div className="page-title">
          <h1>Reports & Analytics</h1>
          <p>Track your business performance and insights</p>
        </div>
        <div className="date-range-picker">
          <input
            type="date"
            value={dateRange.start}
            onChange={(e) => setDateRange({...dateRange, start: e.target.value})}
            className="date-input"
          />
          <span>to</span>
          <input
            type="date"
            value={dateRange.end}
            onChange={(e) => setDateRange({...dateRange, end: e.target.value})}
            className="date-input"
          />
        </div>
      </div>

      <div className="metrics-grid">
        <div className="metric-card">
          <div className="metric-icon">💰</div>
          <div className="metric-content">
            <h3>Total Revenue</h3>
            <p className="metric-number">${metrics.totalRevenue.toLocaleString()}</p>
            <p className="metric-subtitle">Paid invoices</p>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon">⏳</div>
          <div className="metric-content">
            <h3>Pending Revenue</h3>
            <p className="metric-number">${metrics.pendingRevenue.toLocaleString()}</p>
            <p className="metric-subtitle">Awaiting payment</p>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon">⚠️</div>
          <div className="metric-content">
            <h3>Overdue Revenue</h3>
            <p className="metric-number">${metrics.overdueRevenue.toLocaleString()}</p>
            <p className="metric-subtitle">Past due date</p>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon">🚀</div>
          <div className="metric-content">
            <h3>Active Projects</h3>
            <p className="metric-number">{metrics.activeProjects}</p>
            <p className="metric-subtitle">In progress</p>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon">✅</div>
          <div className="metric-content">
            <h3>Completed Projects</h3>
            <p className="metric-number">{metrics.completedProjects}</p>
            <p className="metric-subtitle">Finished</p>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon">👥</div>
          <div className="metric-content">
            <h3>Total Clients</h3>
            <p className="metric-number">{metrics.totalClients}</p>
            <p className="metric-subtitle">Active clients</p>
          </div>
        </div>
      </div>

      <div className="analytics-grid">
        <div className="chart-section">
          <SimpleBarChart 
            data={monthlyRevenue} 
            title="Monthly Revenue Trend"
            color="#667eea"
          />
        </div>
        
        <div className="chart-section">
          <SimplePieChart 
            data={projectStatus} 
            title="Project Status Distribution"
          />
        </div>
        
        <div className="chart-section">
          <SimpleBarChart 
            data={topClients} 
            title="Top Clients by Revenue"
            color="#764ba2"
          />
        </div>
      </div>

      <div className="detailed-reports">
        <div className="report-section">
          <h2>Invoice Summary</h2>
          <div className="report-table">
            <div className="table-header">
              <div className="table-cell">Status</div>
              <div className="table-cell">Count</div>
              <div className="table-cell">Total Amount</div>
              <div className="table-cell">Percentage</div>
            </div>
            {['paid', 'pending', 'overdue', 'draft'].map(status => {
              const statusInvoices = filteredData.invoices.filter(inv => inv.status === status);
              const count = statusInvoices.length;
              const total = statusInvoices.reduce((sum, inv) => sum + inv.total, 0);
              const percentage = filteredData.invoices.length > 0 ? (count / filteredData.invoices.length * 100).toFixed(1) : 0;
              
              return (
                <div key={status} className="table-row">
                  <div className="table-cell">
                    <span className={`status-badge ${status}`}>
                      {status === 'paid' && '✅'} 
                      {status === 'pending' && '⏳'} 
                      {status === 'overdue' && '⚠️'} 
                      {status === 'draft' && '📝'} 
                      {status.charAt(0).toUpperCase() + status.slice(1)}
                    </span>
                  </div>
                  <div className="table-cell">{count}</div>
                  <div className="table-cell">${total.toLocaleString()}</div>
                  <div className="table-cell">{percentage}%</div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="report-section">
          <h2>Project Performance</h2>
          <div className="performance-cards">
            <div className="performance-card">
              <div className="performance-icon">📊</div>
              <div className="performance-content">
                <h3>Average Project Value</h3>
                <p>${metrics.averageProjectValue.toLocaleString()}</p>
              </div>
            </div>
            <div className="performance-card">
              <div className="performance-icon">📈</div>
              <div className="performance-content">
                <h3>Average Invoice Value</h3>
                <p>${metrics.averageInvoiceValue.toLocaleString()}</p>
              </div>
            </div>
            <div className="performance-card">
              <div className="performance-icon">🎯</div>
              <div className="performance-content">
                <h3>Completion Rate</h3>
                <p>{metrics.totalProjects > 0 ? (metrics.completedProjects / metrics.totalProjects * 100).toFixed(1) : 0}%</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="export-section">
        <h2>Export Reports</h2>
        <div className="export-buttons">
          <button className="btn-export">
            📊 Export Analytics
          </button>
          <button className="btn-export">
            📄 Export Invoices
          </button>
          <button className="btn-export">
            🚀 Export Projects
          </button>
          <button className="btn-export">
            👥 Export Clients
          </button>
        </div>
      </div>
    </div>
  );
};

export default Reports;