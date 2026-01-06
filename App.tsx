
import React, { useState } from 'react';
import { ViewState } from './types';
import { CondoProvider } from './contexts/CondoContext';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { EntityList } from './components/EntityList';
import { BillingView } from './components/BillingView';
import { OwnerPortal } from './components/OwnerPortal';
import { PaymentsView } from './components/PaymentsView';

const AppContent: React.FC = () => {
  const [currentView, setView] = useState<ViewState>(ViewState.DASHBOARD);

  const renderView = () => {
    switch (currentView) {
      case ViewState.DASHBOARD: return <Dashboard />;
      case ViewState.BUILDINGS: return <EntityList type="BUILDINGS" />;
      case ViewState.OWNERS: return <EntityList type="OWNERS" />;
      case ViewState.SERVICES: return <EntityList type="SERVICES" />;
      case ViewState.APARTMENTS: return <EntityList type="APARTMENTS" />;
      case ViewState.BILLING: return <BillingView />;
      case ViewState.PAYMENTS: return <PaymentsView />;
      case ViewState.OWNER_PORTAL: return <OwnerPortal />;
      default: return <Dashboard />;
    }
  };

  return (
    <Layout currentView={currentView} setView={setView}>
      {renderView()}
    </Layout>
  );
};

export default function App() {
  return (
    <CondoProvider>
      <AppContent />
    </CondoProvider>
  );
}
