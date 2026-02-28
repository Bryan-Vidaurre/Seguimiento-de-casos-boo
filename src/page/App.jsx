import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import CaseTable from './components/CaseTable';
import CaseDetail from './components/CaseDetail';
import CaseForm from './components/CaseForm';
import Settings from './components/Settings';
import { useCases } from './hooks/useCases';
import { useSettings } from './hooks/useSettings';
import './styles/page.css';

export default function App() {
  const [currentView, setCurrentView] = useState('dashboard');
  const [selectedCaseId, setSelectedCaseId] = useState(null);
  const [editingCase, setEditingCase] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const { cases, loading, error, fetchCases, createCase, updateCase, deleteCase, getCaseDetail, getHistory } = useCases();
  const { settings, saveSettings } = useSettings();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.has('caseId')) {
      setSelectedCaseId(params.get('caseId'));
      setCurrentView('detail');
    }
    if (params.has('setup')) {
      setCurrentView('settings');
    }
  }, []);

  const handleNavigate = (view, caseId) => {
    if (view === 'detail' && caseId) {
      setSelectedCaseId(caseId);
      setCurrentView('detail');
    } else {
      setCurrentView(view);
      setSelectedCaseId(null);
      setEditingCase(null);
      setShowForm(false);
    }
  };

  const handleSelectCase = (caseId) => {
    setSelectedCaseId(caseId);
    setCurrentView('detail');
  };

  const handleCreateNew = () => {
    setEditingCase(null);
    setShowForm(true);
  };

  const handleEdit = (caso) => {
    setEditingCase(caso);
    setShowForm(true);
  };

  const handleFormSubmit = async (idOrData, updates) => {
    if (editingCase) {
      await updateCase(idOrData, updates);
      setShowForm(false);
      setEditingCase(null);
      setCurrentView('detail');
    } else {
      await createCase(idOrData);
      setShowForm(false);
      setCurrentView('cases');
    }
  };

  const handleDelete = async (id) => {
    await deleteCase(id);
    setSelectedCaseId(null);
    setCurrentView('cases');
  };

  const handleFormCancel = () => {
    setShowForm(false);
    setEditingCase(null);
  };

  const mainView = currentView === 'detail' ? 'cases' : currentView;

  const renderContent = () => {
    if (showForm) {
      return (
        <CaseForm
          initialData={editingCase}
          onSubmit={handleFormSubmit}
          onCancel={handleFormCancel}
        />
      );
    }

    if (currentView === 'detail' && selectedCaseId) {
      return (
        <CaseDetail
          caseId={selectedCaseId}
          getCaseDetail={getCaseDetail}
          getHistory={getHistory}
          onEdit={handleEdit}
          onBack={() => handleNavigate('cases')}
          onDelete={handleDelete}
        />
      );
    }

    switch (currentView) {
      case 'dashboard':
        return <Dashboard cases={cases} onNavigate={handleNavigate} />;
      case 'cases':
        return (
          <CaseTable
            cases={cases}
            loading={loading}
            onSelectCase={handleSelectCase}
            onCreateNew={handleCreateNew}
          />
        );
      case 'settings':
        return <Settings settings={settings} onSave={saveSettings} />;
      default:
        return <Dashboard cases={cases} onNavigate={handleNavigate} />;
    }
  };

  return (
    <Layout currentView={mainView} onNavigate={handleNavigate}>
      {error && (
        <div className="global-error">
          {error}
          <button onClick={fetchCases} className="btn-text">Reintentar</button>
        </div>
      )}
      {renderContent()}
    </Layout>
  );
}
