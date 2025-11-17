
import React, { useState } from 'react';
import LeaveRequestForm from './components/LeaveRequestForm';
import ConfirmationView from './components/ConfirmationView';
import { LeaveRequest } from './types';
import { logoBase64 } from './assets/logo';

const App: React.FC = () => {
  const [submittedRequest, setSubmittedRequest] = useState<LeaveRequest | null>(null);

  const handleFormSubmit = (data: LeaveRequest) => {
    setSubmittedRequest(data);
  };

  const handleReset = () => {
    setSubmittedRequest(null);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-gray-50 font-sans">
      <header className="text-center mb-8">
        <img src={logoBase64} alt="Logo Incandescence" className="h-16 md:h-20 w-auto mx-auto mb-4" />
        <h1 className="text-4xl md:text-5xl font-extrabold text-cyan-800 tracking-tight">
          Système de Demande de Congé
        </h1>
        {!submittedRequest && (
          <p className="text-gray-600 mt-2 text-lg">
            Remplissez le formulaire pour soumettre votre demande.
          </p>
        )}
      </header>
      <main className="w-full max-w-3xl animate-fade-in-up">
        <div className="bg-white rounded-2xl shadow-xl p-6 sm:p-10">
          {!submittedRequest ? (
            <LeaveRequestForm onSubmitRequest={handleFormSubmit} />
          ) : (
            <ConfirmationView request={submittedRequest} onReset={handleReset} />
          )}
        </div>
      </main>
      <footer className="text-center mt-8 text-gray-500 text-sm">
        <p>Propulsé par React, Tailwind CSS, et l'API Gemini.</p>
      </footer>
    </div>
  );
};

export default App;