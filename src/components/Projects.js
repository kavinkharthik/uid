import React, { useState, useEffect } from 'react';
import './Projects.css';

const Projects = () => {
  const [projects, setProjects] = useState([]);
  const [clients, setClients] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [newProject, setNewProject] = useState({
    clientId: '',
    clientName: '',
    name: '',
    description: '',
    startDate: new Date().toISOString().split('T')[0],
    endDate: '',
    budget: 0,
    status: 'planning',
    priority: 'medium',
    progress: 0,
    tasks: [],
    notes: ''
  });

  useEffect(() => {
    const savedClients = localStorage.getItem('freelanceClients');
    if (savedClients) {
      setClients(JSON.parse(savedClients));
    }

    const savedProjects = localStorage.getItem('freelanceProjects');
    if (savedProjects) {
      setProjects(JSON.parse(savedProjects));
    } else {
      // Start with empty projects array
      setProjects([]);
      localStorage.setItem('freelanceProjects', JSON.stringify([]));
    }
  }, []);

  const saveProjects = (projectsList) => {
    setProjects(projectsList);
    localStorage.setItem('freelanceProjects', JSON.stringify(projectsList));
  };

  const handleAddProject = () => {
    if (newProject.clientId && newProject.name && newProject.description) {
      const project = {
        ...newProject,
        id: Date.now(),
        clientName: clients.find(c => c.id === parseInt(newProject.clientId))?.name || newProject.clientName,
        createdAt: new Date().toISOString().split('T')[0]
      };
      const updatedProjects = [...projects, project];
      saveProjects(updatedProjects);
      resetForm();
      setShowAddModal(false);
    }
  };

  const handleEditProject = (project) => {
    setEditingProject(project);
    setNewProject(project);
    setShowAddModal(true);
  };

  const handleUpdateProject = () => {
    if (editingProject && newProject.clientId && newProject.name && newProject.description) {
      const updatedProject = {
        ...newProject,
        id: editingProject.id,
        clientName: clients.find(c => c.id === parseInt(newProject.clientId))?.name || newProject.clientName
      };
      const updatedProjects = projects.map(proj => proj.id === editingProject.id ? updatedProject : proj);
      saveProjects(updatedProjects);
      resetForm();
      setShowAddModal(false);
    }
  };

  const handleStatusChange = (projectId, newStatus) => {
    const updatedProjects = projects.map(project => {
      if (project.id === projectId) {
        return {
          ...project,
          status: newStatus,
          progress: newStatus === 'completed' ? 100 : project.progress
        };
      }
      return project;
    });
    saveProjects(updatedProjects);
  };

  const handleProgressChange = (projectId, newProgress) => {
    const updatedProjects = projects.map(project => {
      if (project.id === projectId) {
        const status = newProgress === 100 ? 'completed' : 
                      newProgress > 0 ? 'in-progress' : 'planning';
        return {
          ...project,
          progress: newProgress,
          status
        };
      }
      return project;
    });
    saveProjects(updatedProjects);
  };

  const handleDeleteProject = (projectId) => {
    if (window.confirm('Are you sure you want to delete this project?')) {
      const updatedProjects = projects.filter(project => project.id !== projectId);
      saveProjects(updatedProjects);
    }
  };

  const resetForm = () => {
    setNewProject({
      clientId: '',
      clientName: '',
      name: '',
      description: '',
      startDate: new Date().toISOString().split('T')[0],
      endDate: '',
      budget: 0,
      status: 'planning',
      priority: 'medium',
      progress: 0,
      tasks: [],
      notes: ''
    });
    setEditingProject(null);
  };

  const filteredProjects = projects.filter(project => {
    const matchesSearch = project.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         project.clientName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || project.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return '#10b981';
      case 'in-progress': return '#10b981';
      case 'planning': return '#f59e0b';
      case 'on-hold': return '#6b7280';
      case 'cancelled': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed': return '✅';
      case 'in-progress': return '🚀';
      case 'planning': return '📋';
      case 'on-hold': return '⏸️';
      case 'cancelled': return '❌';
      default: return '📄';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return '#ef4444';
      case 'medium': return '#f59e0b';
      case 'low': return '#10b981';
      default: return '#6b7280';
    }
  };

  const activeProjects = projects.filter(p => p.status === 'in-progress').length;
  const completedProjects = projects.filter(p => p.status === 'completed').length;
  const totalBudget = projects.reduce((sum, p) => sum + p.budget, 0);
  const overdueProjects = projects.filter(p => {
    if (p.status === 'completed') return false;
    return new Date(p.endDate) < new Date();
  }).length;

  return (
    <div className="projects-page">
      <div className="page-header">
        <div className="page-title">
          <h1>Projects</h1>
          <p>Track and manage your active projects</p>
        </div>
        <div className="page-actions">
          <button 
            className="btn-primary"
            onClick={() => {
              resetForm();
              setShowAddModal(true);
            }}
          >
            + New Project
          </button>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">🚀</div>
          <div className="stat-content">
            <h3>Active Projects</h3>
            <p className="stat-number">{activeProjects}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">✅</div>
          <div className="stat-content">
            <h3>Completed</h3>
            <p className="stat-number">{completedProjects}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">💰</div>
          <div className="stat-content">
            <h3>Total Budget</h3>
            <p className="stat-number">${totalBudget.toLocaleString()}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">⚠️</div>
          <div className="stat-content">
            <h3>Overdue</h3>
            <p className="stat-number">{overdueProjects}</p>
          </div>
        </div>
      </div>

      <div className="filters-bar">
        <div className="search-bar">
          <input
            type="text"
            placeholder="Search projects..."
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
            <option value="planning">Planning</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
            <option value="on-hold">On Hold</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      <div className="projects-grid">
        {filteredProjects.map((project) => (
          <div key={project.id} className="project-card">
            <div className="project-header">
              <div className="project-title-section">
                <h3>{project.name}</h3>
                <p className="client-name">{project.clientName}</p>
              </div>
              <div className="project-actions">
                <button 
                  className="btn-icon"
                  onClick={() => handleEditProject(project)}
                  title="Edit"
                >
                  ✏️
                </button>
                <button 
                  className="btn-icon delete"
                  onClick={() => handleDeleteProject(project.id)}
                  title="Delete"
                >
                  🗑️
                </button>
              </div>
            </div>
            
            <div className="project-description">
              <p>{project.description}</p>
            </div>

            <div className="project-meta">
              <div className="meta-item">
                <span className="meta-label">Budget:</span>
                <span className="meta-value">${project.budget.toLocaleString()}</span>
              </div>
              <div className="meta-item">
                <span className="meta-label">Priority:</span>
                <span 
                  className="meta-value priority"
                  style={{ color: getPriorityColor(project.priority) }}
                >
                  {project.priority.toUpperCase()}
                </span>
              </div>
              <div className="meta-item">
                <span className="meta-label">Due:</span>
                <span className="meta-value">{new Date(project.endDate).toLocaleDateString()}</span>
              </div>
            </div>

            <div className="project-progress">
              <div className="progress-header">
                <span>Progress</span>
                <span>{project.progress}%</span>
              </div>
              <div className="progress-bar">
                <div 
                  className="progress-fill"
                  style={{ width: `${project.progress}%` }}
                ></div>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={project.progress}
                onChange={(e) => handleProgressChange(project.id, parseInt(e.target.value))}
                className="progress-slider"
              />
            </div>

            <div className="project-status">
              <select
                value={project.status}
                onChange={(e) => handleStatusChange(project.id, e.target.value)}
                className="status-select"
                style={{ borderColor: getStatusColor(project.status) }}
              >
                <option value="planning">📋 Planning</option>
                <option value="in-progress">🚀 In Progress</option>
                <option value="completed">✅ Completed</option>
                <option value="on-hold">⏸️ On Hold</option>
                <option value="cancelled">❌ Cancelled</option>
              </select>
            </div>

            {project.tasks.length > 0 && (
              <div className="project-tasks">
                <h4>Tasks ({project.tasks.filter(t => t.completed).length}/{project.tasks.length})</h4>
                <div className="tasks-list">
                  {project.tasks.slice(0, 3).map((task) => (
                    <div key={task.id} className={`task-item ${task.completed ? 'completed' : ''}`}>
                      <span className="task-checkbox">{task.completed ? '✅' : '⏳'}</span>
                      <span className="task-name">{task.name}</span>
                      <span className="task-due">{new Date(task.dueDate).toLocaleDateString()}</span>
                    </div>
                  ))}
                  {project.tasks.length > 3 && (
                    <div className="more-tasks">+{project.tasks.length - 3} more tasks</div>
                  )}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingProject ? 'Edit Project' : 'Create New Project'}</h2>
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
                    value={newProject.clientId}
                    onChange={(e) => setNewProject({...newProject, clientId: e.target.value})}
                  >
                    <option value="">Select a client</option>
                    {clients.map(client => (
                      <option key={client.id} value={client.id}>{client.name}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Priority</label>
                  <select
                    value={newProject.priority}
                    onChange={(e) => setNewProject({...newProject, priority: e.target.value})}
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Project Name *</label>
                <input
                  type="text"
                  value={newProject.name}
                  onChange={(e) => setNewProject({...newProject, name: e.target.value})}
                  placeholder="Enter project name"
                />
              </div>

              <div className="form-group">
                <label>Description *</label>
                <textarea
                  value={newProject.description}
                  onChange={(e) => setNewProject({...newProject, description: e.target.value})}
                  placeholder="Describe the project scope and requirements"
                  rows="4"
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Start Date</label>
                  <input
                    type="date"
                    value={newProject.startDate}
                    onChange={(e) => setNewProject({...newProject, startDate: e.target.value})}
                  />
                </div>
                <div className="form-group">
                  <label>End Date</label>
                  <input
                    type="date"
                    value={newProject.endDate}
                    onChange={(e) => setNewProject({...newProject, endDate: e.target.value})}
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Budget</label>
                  <input
                    type="number"
                    value={newProject.budget}
                    onChange={(e) => setNewProject({...newProject, budget: parseFloat(e.target.value) || 0})}
                    placeholder="0"
                  />
                </div>
                <div className="form-group">
                  <label>Status</label>
                  <select
                    value={newProject.status}
                    onChange={(e) => setNewProject({...newProject, status: e.target.value})}
                  >
                    <option value="planning">Planning</option>
                    <option value="in-progress">In Progress</option>
                    <option value="on-hold">On Hold</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Notes</label>
                <textarea
                  value={newProject.notes}
                  onChange={(e) => setNewProject({...newProject, notes: e.target.value})}
                  placeholder="Additional notes or requirements"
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
                onClick={editingProject ? handleUpdateProject : handleAddProject}
              >
                {editingProject ? 'Update Project' : 'Create Project'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Projects;