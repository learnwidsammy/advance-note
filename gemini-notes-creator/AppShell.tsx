import React from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import App from './App';
import Auth from './components/Auth';

const AppContent: React.FC = () => {
  const { user, loading } = useAuth();

  if (loading) {
    // You can add a loading spinner here
    return <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900"></div>;
  }

  return user ? <App /> : <Auth />;
};

const AppShell: React.FC = () => {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
};

export default AppShell;
