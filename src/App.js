import React, { useState } from 'react';
import IntroPage from './IntroPage';
import Dashboard from './Dashboard';
import ToastContainer from './ToastContainer';
import { useToast } from './useToast';

export default function App() {
  const [view, setView] = useState('intro'); // 'intro' | 'dashboard'
  const { toasts, toast } = useToast();

  return (
    <>
      {view === 'intro' && (
        <IntroPage onLaunch={() => setView('dashboard')} />
      )}
      {view === 'dashboard' && (
        <Dashboard onBack={() => setView('intro')} toast={toast} />
      )}
      <ToastContainer toasts={toasts} />
    </>
  );
}
