import React, { useState, useEffect } from 'react';
import { Users, FolderKanban, Plus, CheckCircle, Clock, AlertCircle, LogOut, UserPlus, Calendar, Sun, Moon, Check, Trash2, X } from 'lucide-react';

const API_BASE = 'http://localhost/gestion-projets-final/api';

const App = () => {
  const [currentUser, setCurrentUser] = useState(null);
  const [projects, setProjects] = useState([]);
  const [students, setStudents] = useState([]);
  const [showCreateProject, setShowCreateProject] = useState(false);
  const [showEditProject, setShowEditProject] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [showTasks, setShowTasks] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [darkMode, setDarkMode] = useState(false);

  // Auth flow states
  const [authStep, setAuthStep] = useState('role');
  const [selectedRole, setSelectedRole] = useState(null);
  
  // Form states
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: ''
  });

  useEffect(() => {
    if (currentUser?.role === 'prof') {
      fetchStudents();
    }
  }, [currentUser]);

  useEffect(() => {
    if (currentUser) {
      fetchProjects();
    }
  }, [currentUser]);

  const fetchStudents = async () => {
    try {
      const response = await fetch(`${API_BASE}/students/read.php`);
      const data = await response.json();
      if (data.success) {
        setStudents(data.data);
      }
    } catch (err) {
      console.error('Error fetching students:', err);
    }
  };

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const url = currentUser.role === 'etudiant'
        ? `${API_BASE}/projects/read.php?user_id=${currentUser.id}&role=etudiant`
        : `${API_BASE}/projects/read.php?role=prof`;
      
      const response = await fetch(url);
      const data = await response.json();
      if (data.success) {
        setProjects(data.data);
      }
    } catch (err) {
      setError('Erreur lors du chargement des projets');
      console.error('Error fetching projects:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchTasks = async (projectId) => {
    try {
      const response = await fetch(`${API_BASE}/tasks/read.php?project_id=${projectId}`);
      const data = await response.json();
      if (data.success) {
        setTasks(data.data);
      }
    } catch (err) {
      console.error('Error fetching tasks:', err);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE}/auth/login.php`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password
        })
      });

      const data = await response.json();
      
      if (data.success) {
        if (data.data.role !== selectedRole) {
          setError(`Ce compte est un compte ${data.data.role === 'prof' ? 'professeur' : 'étudiant'}, pas ${selectedRole === 'prof' ? 'professeur' : 'étudiant'}`);
          return;
        }
        setCurrentUser(data.data);
        setFormData({ name: '', email: '', password: '' });
      } else {
        setError(data.message || 'Échec de la connexion');
      }
    } catch (err) {
      setError('Erreur de connexion au serveur');
      console.error('Login error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE}/auth/signup.php`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          password: formData.password,
          role: selectedRole
        })
      });

      const data = await response.json();
      
      if (data.success) {
        setCurrentUser(data.data);
        setFormData({ name: '', email: '', password: '' });
      } else {
        setError(data.message || 'Échec de l\'inscription');
      }
    } catch (err) {
      setError('Erreur de connexion au serveur');
      console.error('Signup error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateProject = async (projectData) => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE}/projects/create.php`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...projectData,
          created_by: currentUser.id
        })
      });

      const data = await response.json();
      
      if (data.success) {
        setShowCreateProject(false);
        fetchProjects();
      } else {
        setError(data.message || 'Erreur lors de la création');
      }
    } catch (err) {
      setError('Erreur de connexion');
      console.error('Create project error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleEditProject = async (projectData) => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE}/projects/edit.php`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(projectData)
      });

      const data = await response.json();
      
      if (data.success) {
        setShowEditProject(false);
        setEditingProject(null);
        fetchProjects();
      } else {
        setError(data.message || 'Erreur lors de la modification');
      }
    } catch (err) {
      setError('Erreur de connexion');
      console.error('Edit project error:', err);
    } finally {
      setLoading(false);
    }
  };

  const openEditModal = (project) => {
    setEditingProject(project);
    setShowEditProject(true);
  };

  const handleDeleteProject = async (projectId) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce projet ?')) {
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(`${API_BASE}/projects/delete.php`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id: projectId })
      });

      const data = await response.json();
      
      if (data.success) {
        fetchProjects();
      } else {
        setError(data.message || 'Erreur lors de la suppression');
      }
    } catch (err) {
      setError('Erreur de connexion');
      console.error('Delete project error:', err);
    } finally {
      setLoading(false);
    }
  };

  const updateProjectStatus = async (projectId, newStatus) => {
    try {
      const response = await fetch(`${API_BASE}/projects/update.php`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          id: projectId,
          status: newStatus
        })
      });

      const data = await response.json();
      
      if (data.success) {
        fetchProjects();
      } else {
        setError(data.message || 'Erreur de mise à jour');
      }
    } catch (err) {
      setError('Erreur de connexion');
      console.error('Update status error:', err);
    }
  };

  const openTasksModal = (project) => {
    setSelectedProject(project);
    setShowTasks(true);
    fetchTasks(project.id);
  };

  const handleCreateTask = async (taskData) => {
    try {
      const response = await fetch(`${API_BASE}/tasks/create.php`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(taskData)
      });

      const data = await response.json();
      
      if (data.success) {
        fetchTasks(selectedProject.id);
        fetchProjects(); // Refresh to update progress
      } else {
        setError(data.message || 'Erreur lors de la création de la tâche');
      }
    } catch (err) {
      setError('Erreur de connexion');
      console.error('Create task error:', err);
    }
  };

  const handleToggleTask = async (taskId) => {
    try {
      const response = await fetch(`${API_BASE}/tasks/toggle.php`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id: taskId })
      });

      const data = await response.json();
      
      if (data.success) {
        fetchTasks(selectedProject.id);
        fetchProjects(); // Refresh to update progress
      }
    } catch (err) {
      console.error('Toggle task error:', err);
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!confirm('Supprimer cette tâche ?')) return;

    try {
      const response = await fetch(`${API_BASE}/tasks/delete.php`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id: taskId })
      });

      const data = await response.json();
      
      if (data.success) {
        fetchTasks(selectedProject.id);
        fetchProjects();
      }
    } catch (err) {
      console.error('Delete task error:', err);
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      en_cours: { text: 'En cours', color: 'bg-blue-50 text-blue-700 border border-blue-200' },
      termine: { text: 'Terminé', color: 'bg-emerald-50 text-emerald-700 border border-emerald-200' },
      en_retard: { text: 'En retard', color: 'bg-rose-50 text-rose-700 border border-rose-200' }
    };
    const badge = badges[status];
    return (
      <span className={`inline-flex items-center px-3 py-1 rounded-md text-xs font-medium ${badge.color}`}>
        {badge.text}
      </span>
    );
  };

  const getStudentNames = (studentIds) => {
    return studentIds
      .map(id => students.find(s => s.id === id)?.name)
      .filter(Boolean)
      .join(', ');
  };

  const resetAuth = () => {
    setAuthStep('role');
    setSelectedRole(null);
    setFormData({ name: '', email: '', password: '' });
    setError('');
  };

  // AUTH SCREENS
  if (!currentUser) {
    return (
      <div className={`min-h-screen ${darkMode ? 'bg-gray-900' : 'bg-gradient-to-br from-blue-50 via-white to-blue-100'} flex items-center justify-center p-4 transition-colors duration-300`}>
        <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'} rounded-xl shadow-lg border p-10 max-w-md w-full transition-all duration-300 transform hover:scale-[1.01]`}>
          
          <div className="text-center mb-8">
            <div className={`w-14 h-14 ${darkMode ? 'bg-blue-500' : 'bg-gradient-to-br from-blue-600 to-blue-700'} rounded-lg mx-auto mb-4 flex items-center justify-center transition-all duration-300 transform hover:rotate-6`}>
              <FolderKanban className="w-7 h-7 text-white" />
            </div>
            <h1 className={`text-2xl font-semibold ${darkMode ? 'text-white' : 'text-gray-900'} mb-1 transition-colors duration-300`}>Gestion de Projets</h1>
            <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'} transition-colors duration-300`}>
              {authStep === 'role' && 'Bienvenue'}
              {authStep === 'login' && `Connexion ${selectedRole === 'prof' ? 'Professeur' : 'Étudiant'}`}
              {authStep === 'signup' && `Inscription ${selectedRole === 'prof' ? 'Professeur' : 'Étudiant'}`}
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-100 text-red-700 rounded-lg text-sm animate-shake">
              {error}
            </div>
          )}

          {authStep === 'role' && (
            <div className="space-y-3">
              <button
                onClick={() => {
                  setSelectedRole('prof');
                  setAuthStep('login');
                }}
                className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-medium py-3.5 px-6 rounded-lg transition-all duration-300 shadow-sm hover:shadow-md transform hover:-translate-y-0.5"
              >
                Professeur
              </button>
              <button
                onClick={() => {
                  setSelectedRole('etudiant');
                  setAuthStep('login');
                }}
                className="w-full bg-white hover:bg-gray-50 text-gray-700 font-medium py-3.5 px-6 rounded-lg transition-all duration-300 border border-gray-200 hover:border-gray-300 transform hover:-translate-y-0.5"
              >
                Étudiant
              </button>
            </div>
          )}

          {authStep === 'login' && (
            <div className="space-y-4">
              <div>
                <label className={`block text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'} mb-1.5`}>Email</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  className={`w-full border ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'border-gray-200 bg-white text-gray-900'} rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300`}
                  placeholder="votre@email.com"
                />
              </div>
              <div>
                <label className={`block text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'} mb-1.5`}>Mot de passe</label>
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({...formData, password: e.target.value})}
                  className={`w-full border ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'border-gray-200 bg-white text-gray-900'} rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300`}
                  placeholder="••••••••"
                />
              </div>
              <button
                onClick={handleLogin}
                disabled={loading}
                className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:from-gray-300 disabled:to-gray-400 text-white font-medium py-2.5 px-6 rounded-lg transition-all duration-300 shadow-sm hover:shadow-md transform hover:-translate-y-0.5 disabled:transform-none"
              >
                {loading ? 'Connexion...' : 'Se connecter'}
              </button>
              
              <div className="text-center pt-2">
                <button
                  onClick={() => setAuthStep('signup')}
                  className={`text-sm ${darkMode ? 'text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-700'} font-medium`}
                >
                  Créer un compte
                </button>
              </div>

              <button
                onClick={resetAuth}
                className={`w-full text-sm ${darkMode ? 'text-gray-400 hover:text-gray-300' : 'text-gray-500 hover:text-gray-700'} pt-2`}
              >
                ← Retour
              </button>
            </div>
          )}

          {authStep === 'signup' && (
            <div className="space-y-4">
              <div>
                <label className={`block text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'} mb-1.5`}>Nom complet</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className={`w-full border ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'border-gray-200 bg-white text-gray-900'} rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300`}
                  placeholder="Jean Dupont"
                />
              </div>
              <div>
                <label className={`block text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'} mb-1.5`}>Email</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  className={`w-full border ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'border-gray-200 bg-white text-gray-900'} rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300`}
                  placeholder="votre@email.com"
                />
              </div>
              <div>
                <label className={`block text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'} mb-1.5`}>Mot de passe</label>
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({...formData, password: e.target.value})}
                  className={`w-full border ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'border-gray-200 bg-white text-gray-900'} rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300`}
                  placeholder="••••••••"
                />
              </div>
              <button
                onClick={handleSignup}
                disabled={loading}
                className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:from-gray-300 disabled:to-gray-400 text-white font-medium py-2.5 px-6 rounded-lg transition-all duration-300 shadow-sm hover:shadow-md transform hover:-translate-y-0.5 disabled:transform-none"
              >
                {loading ? 'Inscription...' : 'Créer mon compte'}
              </button>
              
              <div className="text-center pt-2">
                <button
                  onClick={() => setAuthStep('login')}
                  className={`text-sm ${darkMode ? 'text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-700'} font-medium`}
                >
                  Déjà un compte ?
                </button>
              </div>

              <button
                onClick={resetAuth}
                className={`w-full text-sm ${darkMode ? 'text-gray-400 hover:text-gray-300' : 'text-gray-500 hover:text-gray-700'} pt-2`}
              >
                ← Retour
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // MAIN DASHBOARD
  return (
    <div className={`min-h-screen ${darkMode ? 'bg-gray-900' : 'bg-gray-50'} transition-colors duration-300`}>
      <header className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border-b transition-colors duration-300`}>
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 ${darkMode ? 'bg-blue-500' : 'bg-gradient-to-br from-blue-600 to-blue-700'} rounded-lg flex items-center justify-center transition-all duration-300 transform hover:rotate-6`}>
              <FolderKanban className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className={`text-lg font-semibold ${darkMode ? 'text-white' : 'text-gray-900'} transition-colors duration-300`}>Gestion de Projets</h1>
              <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'} transition-colors duration-300`}>{currentUser.name} • {currentUser.role === 'prof' ? 'Professeur' : 'Étudiant'}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setDarkMode(!darkMode)}
              className={`p-2.5 rounded-lg ${darkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-100 hover:bg-gray-200'} transition-all duration-300 transform hover:scale-110 group`}
              title={darkMode ? 'Mode clair' : 'Mode sombre'}
            >
              {darkMode ? (
                <Sun className="w-4 h-4 text-yellow-400 group-hover:rotate-45 transition-transform duration-300" />
              ) : (
                <Moon className="w-4 h-4 text-gray-600 group-hover:-rotate-12 transition-transform duration-300" />
              )}
            </button>
            <button
              onClick={() => setCurrentUser(null)}
              className={`flex items-center gap-2 ${darkMode ? 'text-gray-300 hover:text-white' : 'text-gray-600 hover:text-gray-900'} text-sm font-medium transition-all duration-300 px-3 py-2 rounded-lg hover:bg-opacity-10 ${darkMode ? 'hover:bg-white' : 'hover:bg-gray-900'}`}
            >
              <LogOut className="w-4 h-4" />
              Déconnexion
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {error && (
          <div className="mb-6 p-3 bg-red-50 border border-red-100 text-red-700 rounded-lg text-sm">
            {error}
          </div>
        )}

        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className={`text-xl font-semibold ${darkMode ? 'text-white' : 'text-gray-900'} transition-colors duration-300`}>
              {currentUser.role === 'prof' ? 'Tous les projets' : 'Mes projets'}
            </h2>
            <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'} mt-0.5 transition-colors duration-300`}>{projects.length} projet{projects.length !== 1 ? 's' : ''}</p>
          </div>
          {currentUser.role === 'prof' && (
            <button
              onClick={() => setShowCreateProject(true)}
              className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-4 py-2.5 rounded-lg transition-all duration-300 font-medium text-sm shadow-sm hover:shadow-md transform hover:-translate-y-0.5"
            >
              <Plus className="w-4 h-4" />
              Nouveau projet
            </button>
          )}
        </div>

        {loading && <div className={`text-center py-16 ${darkMode ? 'text-gray-500' : 'text-gray-400'} text-sm`}>Chargement...</div>}

        {!loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {projects.map(project => (
              <div key={project.id} className={`${darkMode ? 'bg-gray-800 border-gray-700 hover:border-blue-600' : 'bg-white border-gray-200 hover:border-blue-200'} rounded-lg border hover:shadow-md transition-all duration-300 p-5 transform hover:-translate-y-1`}>
                <div className="flex items-start justify-between mb-3">
                  <h3 className={`text-base font-semibold ${darkMode ? 'text-white' : 'text-gray-900'} leading-snug transition-colors duration-300`}>{project.name}</h3>
                  {getStatusBadge(project.status)}
                </div>
                <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'} mb-4 line-clamp-2 leading-relaxed transition-colors duration-300`}>{project.description}</p>
                
                {/* Progress Bar */}
                <div className="mb-4">
                  <div className="flex items-center justify-between mb-1">
                    <span className={`text-xs font-medium ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Progression</span>
                    <span className={`text-xs font-semibold ${darkMode ? 'text-blue-400' : 'text-blue-600'}`}>{project.progress}%</span>
                  </div>
                  <div className={`w-full h-2 ${darkMode ? 'bg-gray-700' : 'bg-gray-200'} rounded-full overflow-hidden`}>
                    <div 
                      className="h-full bg-gradient-to-r from-blue-500 to-blue-600 rounded-full transition-all duration-500"
                      style={{ width: `${project.progress}%` }}
                    ></div>
                  </div>
                </div>

                <div className={`space-y-2.5 mb-4 pb-4 border-b ${darkMode ? 'border-gray-700' : 'border-gray-100'} transition-colors duration-300`}>
                  <div className={`flex items-center gap-2 text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'} transition-colors duration-300`}>
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{new Date(project.start_date).toLocaleDateString('fr-FR')} - {new Date(project.end_date).toLocaleDateString('fr-FR')}</span>
                  </div>
                  <div className={`flex items-center gap-2 text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'} transition-colors duration-300`}>
                    <Users className="w-3.5 h-3.5" />
                    <span className="line-clamp-1">{getStudentNames(project.assigned_students) || 'Aucun étudiant'}</span>
                  </div>
                </div>

                <button
                  onClick={() => openTasksModal(project)}
                  className={`w-full mb-2 text-xs border ${darkMode ? 'border-blue-500 text-blue-400 hover:bg-blue-900' : 'border-blue-200 text-blue-600 hover:bg-blue-50'} rounded-lg px-3 py-2 transition-all duration-300 font-medium transform hover:-translate-y-0.5`}
                >
                  Voir les tâches
                </button>

                {currentUser.role === 'prof' && (
                  <div className="space-y-2">
                    <select
                      value={project.status}
                      onChange={(e) => updateProjectStatus(project.id, e.target.value)}
                      className={`w-full text-xs border ${darkMode ? 'bg-gray-700 border-gray-600 text-gray-200' : 'border-gray-200 bg-white text-gray-700'} rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300`}
                    >
                      <option value="en_cours">En cours</option>
                      <option value="termine">Terminé</option>
                      <option value="en_retard">En retard</option>
                    </select>
                    <div className="flex gap-2">
                      <button
                        onClick={() => openEditModal(project)}
                        className={`flex-1 text-xs border ${darkMode ? 'border-blue-500 text-blue-400 hover:bg-blue-900' : 'border-blue-200 text-blue-600 hover:bg-blue-50'} rounded-lg px-3 py-2 transition-all duration-300 font-medium transform hover:-translate-y-0.5`}
                      >
                        Modifier
                      </button>
                      <button
                        onClick={() => handleDeleteProject(project.id)}
                        className={`flex-1 text-xs border ${darkMode ? 'border-red-500 text-red-400 hover:bg-red-900' : 'border-red-200 text-red-600 hover:bg-red-50'} rounded-lg px-3 py-2 transition-all duration-300 font-medium transform hover:-translate-y-0.5`}
                      >
                        Supprimer
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {!loading && projects.length === 0 && (
          <div className="text-center py-16 animate-fade-in">
            <div className={`w-16 h-16 ${darkMode ? 'bg-gray-800' : 'bg-gray-100'} rounded-full flex items-center justify-center mx-auto mb-4 transition-colors duration-300`}>
              <FolderKanban className={`w-8 h-8 ${darkMode ? 'text-gray-600' : 'text-gray-400'}`} />
            </div>
            {currentUser.role === 'etudiant' ? (
              <>
                <p className={`${darkMode ? 'text-gray-200' : 'text-gray-900'} font-medium mb-2 transition-colors duration-300`}>Vous n'êtes intégré dans aucun projet</p>
                <p className={`${darkMode ? 'text-gray-400' : 'text-gray-500'} text-sm transition-colors duration-300`}>Demandez à votre professeur de vous ajouter à un projet</p>
              </>
            ) : (
              <p className={`${darkMode ? 'text-gray-400' : 'text-gray-500'} text-sm transition-colors duration-300`}>Aucun projet pour le moment</p>
            )}
          </div>
        )}
      </main>

      {/* Tasks Modal */}
      {showTasks && selectedProject && (
        <TasksModal
          project={selectedProject}
          tasks={tasks}
          students={students}
          currentUser={currentUser}
          darkMode={darkMode}
          onClose={() => setShowTasks(false)}
          onCreate={handleCreateTask}
          onToggle={handleToggleTask}
          onDelete={handleDeleteTask}
        />
      )}

      {showCreateProject && (
        <CreateProjectModal
          students={students}
          darkMode={darkMode}
          onClose={() => setShowCreateProject(false)}
          onSubmit={handleCreateProject}
          loading={loading}
        />
      )}

      {showEditProject && editingProject && (
        <EditProjectModal
          project={editingProject}
          students={students}
          darkMode={darkMode}
          onClose={() => {
            setShowEditProject(false);
            setEditingProject(null);
          }}
          onSubmit={handleEditProject}
          loading={loading}
        />
      )}
    </div>
  );
};

// Tasks Modal Component
const TasksModal = ({ project, tasks, students, currentUser, darkMode, onClose, onCreate, onToggle, onDelete }) => {
  const [showCreateTask, setShowCreateTask] = useState(false);
  const [newTask, setNewTask] = useState({ title: '', description: '', assigned_to: '' });

  const handleCreate = () => {
    if (newTask.title && newTask.assigned_to) {
      onCreate({
        ...newTask,
        project_id: project.id
      });
      setNewTask({ title: '', description: '', assigned_to: '' });
      setShowCreateTask(false);
    }
  };

  const projectStudents = students.filter(s => project.assigned_students.includes(s.id));
  const userTasks = currentUser.role === 'etudiant' 
    ? tasks.filter(t => t.assigned_to === currentUser.id)
    : tasks;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} rounded-xl border shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto transition-colors duration-300`}>
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className={`text-xl font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                Tâches - {project.name}
              </h2>
              <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'} mt-1`}>
                {tasks.filter(t => t.is_completed).length} / {tasks.length} complétées
              </p>
            </div>
            <button
              onClick={onClose}
              className={`p-2 rounded-lg ${darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'} transition`}
            >
              <X className={`w-5 h-5 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`} />
            </button>
          </div>

          {currentUser.role === 'prof' && (
            <>
              {!showCreateTask ? (
                <button
                  onClick={() => setShowCreateTask(true)}
                  className="w-full mb-4 flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-4 py-2.5 rounded-lg transition-all duration-300 font-medium text-sm shadow-sm hover:shadow-md"
                >
                  <Plus className="w-4 h-4" />
                  Nouvelle tâche
                </button>
              ) : (
                <div className={`mb-4 p-4 ${darkMode ? 'bg-gray-700' : 'bg-gray-50'} rounded-lg`}>
                  <input
                    type="text"
                    placeholder="Titre de la tâche"
                    value={newTask.title}
                    onChange={(e) => setNewTask({...newTask, title: e.target.value})}
                    className={`w-full mb-2 border ${darkMode ? 'bg-gray-600 border-gray-500 text-white' : 'border-gray-200 bg-white'} rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500`}
                  />
                  <textarea
                    placeholder="Description (optionnel)"
                    value={newTask.description}
                    onChange={(e) => setNewTask({...newTask, description: e.target.value})}
                    className={`w-full mb-2 border ${darkMode ? 'bg-gray-600 border-gray-500 text-white' : 'border-gray-200 bg-white'} rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500`}
                    rows={2}
                  />
                  <select
                    value={newTask.assigned_to}
                    onChange={(e) => setNewTask({...newTask, assigned_to: e.target.value})}
                    className={`w-full mb-2 border ${darkMode ? 'bg-gray-600 border-gray-500 text-white' : 'border-gray-200 bg-white'} rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500`}
                  >
                    <option value="">Assigner à...</option>
                    {projectStudents.map(student => (
                      <option key={student.id} value={student.id}>{student.name}</option>
                    ))}
                  </select>
                  <div className="flex gap-2">
                    <button
                      onClick={handleCreate}
                      className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium"
                    >
                      Créer
                    </button>
                    <button
                      onClick={() => setShowCreateTask(false)}
                      className={`flex-1 ${darkMode ? 'bg-gray-600 hover:bg-gray-500' : 'bg-gray-200 hover:bg-gray-300'} ${darkMode ? 'text-white' : 'text-gray-700'} px-4 py-2 rounded-lg text-sm font-medium`}
                    >
                      Annuler
                    </button>
                  </div>
                </div>
              )}
            </>
          )}

          <div className="space-y-2">
            {userTasks.length === 0 ? (
              <p className={`text-center py-8 ${darkMode ? 'text-gray-400' : 'text-gray-500'} text-sm`}>
                Aucune tâche pour le moment
              </p>
            ) : (
              userTasks.map(task => (
                <div
                  key={task.id}
                  className={`p-4 ${darkMode ? 'bg-gray-700' : 'bg-gray-50'} rounded-lg flex items-start gap-3 transition-colors duration-300`}
                >
                  <button
                    onClick={() => onToggle(task.id)}
                    className={`mt-0.5 flex-shrink-0 w-5 h-5 rounded border-2 ${
                      task.is_completed
                        ? 'bg-blue-600 border-blue-600'
                        : darkMode ? 'border-gray-500' : 'border-gray-300'
                    } flex items-center justify-center transition-all duration-300`}
                  >
                    {task.is_completed && <Check className="w-3 h-3 text-white" />}
                  </button>
                  <div className="flex-1">
                    <h4 className={`font-medium ${task.is_completed ? 'line-through opacity-50' : ''} ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                      {task.title}
                    </h4>
                    {task.description && (
                      <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'} mt-1`}>{task.description}</p>
                    )}
                    <p className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-500'} mt-2`}>
                      Assigné à: {task.assigned_name}
                    </p>
                  </div>
                  {currentUser.role === 'prof' && (
                    <button
                      onClick={() => onDelete(task.id)}
                      className={`flex-shrink-0 p-2 rounded ${darkMode ? 'hover:bg-gray-600' : 'hover:bg-gray-200'} transition`}
                    >
                      <Trash2 className={`w-4 h-4 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`} />
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// Other modals remain the same...
const EditProjectModal = ({ project, students, darkMode, onClose, onSubmit, loading }) => {
  const [formData, setFormData] = useState({
    id: project.id,
    name: project.name,
    description: project.description,
    startDate: project.start_date,
    endDate: project.end_date,
    selectedStudents: project.assigned_students || []
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      id: formData.id,
      name: formData.name,
      description: formData.description,
      start_date: formData.startDate,
      end_date: formData.endDate,
      assigned_students: formData.selectedStudents
    });
  };

  const toggleStudent = (studentId) => {
    setFormData(prev => ({
      ...prev,
      selectedStudents: prev.selectedStudents.includes(studentId)
        ? prev.selectedStudents.filter(id => id !== studentId)
        : [...prev.selectedStudents, studentId]
    }));
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center p-4 z-50">
      <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} rounded-xl border shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto`}>
        <div className="p-6">
          <h2 className={`text-xl font-semibold ${darkMode ? 'text-white' : 'text-gray-900'} mb-6`}>Modifier le projet</h2>
          <div className="space-y-4">
            <div>
              <label className={`block text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'} mb-1.5`}>Nom du projet</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                className={`w-full border ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'border-gray-200 bg-white'} rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
              />
            </div>

            <div>
              <label className={`block text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'} mb-1.5`}>Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                rows={3}
                className={`w-full border ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'border-gray-200 bg-white'} rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none`}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={`block text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'} mb-1.5`}>Date de début</label>
                <input
                  type="date"
                  value={formData.startDate}
                  onChange={(e) => setFormData({...formData, startDate: e.target.value})}
                  className={`w-full border ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'border-gray-200 bg-white'} rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                />
              </div>
              <div>
                <label className={`block text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'} mb-1.5`}>Date de fin</label>
                <input
                  type="date"
                  value={formData.endDate}
                  onChange={(e) => setFormData({...formData, endDate: e.target.value})}
                  className={`w-full border ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'border-gray-200 bg-white'} rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                />
              </div>
            </div>

            <div>
              <label className={`block text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'} mb-2`}>Membres du projet</label>
              <div className={`space-y-1 max-h-48 overflow-y-auto border ${darkMode ? 'border-gray-600 bg-gray-700' : 'border-gray-200 bg-gray-50'} rounded-lg p-3`}>
                {students.map((student) => (
                  <label key={student.id} className={`flex items-center gap-2.5 cursor-pointer ${darkMode ? 'hover:bg-gray-600' : 'hover:bg-white'} p-2 rounded transition`}>
                    <input
                      type="checkbox"
                      checked={formData.selectedStudents.includes(student.id)}
                      onChange={() => toggleStudent(student.id)}
                      className="w-4 h-4 text-blue-600 focus:ring-blue-500 rounded border-gray-300"
                    />
                    <span className={`text-sm ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>{student.name}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="flex gap-3 pt-4">
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:from-gray-300 disabled:to-gray-400 text-white font-medium py-2.5 px-4 rounded-lg transition shadow-sm"
              >
                {loading ? 'Enregistrement...' : 'Enregistrer'}
              </button>
              <button
                onClick={onClose}
                className={`flex-1 ${darkMode ? 'bg-gray-700 hover:bg-gray-600 text-white' : 'bg-white hover:bg-gray-50 text-gray-700 border border-gray-200'} font-medium py-2.5 px-4 rounded-lg transition`}
              >
                Annuler
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const CreateProjectModal = ({ students, darkMode, onClose, onSubmit, loading }) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    startDate: '',
    endDate: '',
    selectedStudents: []
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      name: formData.name,
      description: formData.description,
      start_date: formData.startDate,
      end_date: formData.endDate,
      assigned_students: formData.selectedStudents
    });
  };

  const toggleStudent = (studentId) => {
    setFormData(prev => ({
      ...prev,
      selectedStudents: prev.selectedStudents.includes(studentId)
        ? prev.selectedStudents.filter(id => id !== studentId)
        : [...prev.selectedStudents, studentId]
    }));
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center p-4 z-50">
      <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} rounded-xl border shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto`}>
        <div className="p-6">
          <h2 className={`text-xl font-semibold ${darkMode ? 'text-white' : 'text-gray-900'} mb-6`}>Créer un nouveau projet</h2>
          <div className="space-y-4">
            <div>
              <label className={`block text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'} mb-1.5`}>Nom du projet</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                className={`w-full border ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'border-gray-200 bg-white'} rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                placeholder="Ex: Site Web E-commerce"
              />
            </div>

            <div>
              <label className={`block text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'} mb-1.5`}>Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                rows={3}
                className={`w-full border ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'border-gray-200 bg-white'} rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none`}
                placeholder="Décrivez le projet..."
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={`block text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'} mb-1.5`}>Date de début</label>
                <input
                  type="date"
                  value={formData.startDate}
                  onChange={(e) => setFormData({...formData, startDate: e.target.value})}
                  className={`w-full border ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'border-gray-200 bg-white'} rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                />
              </div>
              <div>
                <label className={`block text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'} mb-1.5`}>Date de fin</label>
                <input
                  type="date"
                  value={formData.endDate}
                  onChange={(e) => setFormData({...formData, endDate: e.target.value})}
                  className={`w-full border ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'border-gray-200 bg-white'} rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                />
              </div>
            </div>

            <div>
              <label className={`block text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'} mb-2`}>Affecter des étudiants</label>
              <div className={`space-y-1 max-h-48 overflow-y-auto border ${darkMode ? 'border-gray-600 bg-gray-700' : 'border-gray-200 bg-gray-50'} rounded-lg p-3`}>
                {students.map((student) => (
                  <label key={student.id} className={`flex items-center gap-2.5 cursor-pointer ${darkMode ? 'hover:bg-gray-600' : 'hover:bg-white'} p-2 rounded transition`}>
                    <input
                      type="checkbox"
                      checked={formData.selectedStudents.includes(student.id)}
                      onChange={() => toggleStudent(student.id)}
                      className="w-4 h-4 text-blue-600 focus:ring-blue-500 rounded border-gray-300"
                    />
                    <span className={`text-sm ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>{student.name}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="flex gap-3 pt-4">
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:from-gray-300 disabled:to-gray-400 text-white font-medium py-2.5 px-4 rounded-lg transition shadow-sm"
              >
                {loading ? 'Création...' : 'Créer le projet'}
              </button>
              <button
                onClick={onClose}
                className={`flex-1 ${darkMode ? 'bg-gray-700 hover:bg-gray-600 text-white' : 'bg-white hover:bg-gray-50 text-gray-700 border border-gray-200'} font-medium py-2.5 px-4 rounded-lg transition`}
              >
                Annuler
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;