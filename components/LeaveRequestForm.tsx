
import React, { useState, useEffect, useRef } from 'react';
import { LeaveRequest, LeaveType } from '../types';
import { LEAVE_TYPE_OPTIONS, MANAGERS, DEPARTMENTS } from '../constants';
import { generateJustificationSuggestions } from '../services/geminiService';

interface LeaveRequestFormProps {
  onSubmitRequest: (data: LeaveRequest) => void;
}

const SpinnerIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg aria-hidden="true" className={`animate-spin ${className}`} viewBox="0 0 100 101" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z" fill="currentColor"/>
        <path d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0492C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5424 39.6781 93.9676 39.0409Z" fill="currentColor"/>
    </svg>
);

const FormInput = (props: React.InputHTMLAttributes<HTMLInputElement>) => (
  <input {...props} className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all duration-200 ease-in-out hover:shadow-md focus:scale-[1.01]" />
);

const FormSelect = (props: React.SelectHTMLAttributes<HTMLSelectElement>) => (
    <select {...props} className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all duration-200 ease-in-out hover:shadow-md focus:scale-[1.01]">
        {props.children}
    </select>
);

const FormTextarea = (props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) => (
    <textarea {...props} className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all duration-200 ease-in-out hover:shadow-md focus:scale-[1.01]" />
);


const LeaveRequestForm: React.FC<LeaveRequestFormProps> = ({ onSubmitRequest }) => {
  const [managerName, setManagerName] = useState('');
  const [employeeName, setEmployeeName] = useState('');
  const [employeeFunction, setEmployeeFunction] = useState('');
  const [employeeGroup, setEmployeeGroup] = useState('');
  const [leaveType, setLeaveType] = useState<LeaveType>(LeaveType.VACATION);
  const [customLeaveTypeDetails, setCustomLeaveTypeDetails] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [numberOfDays, setNumberOfDays] = useState(0);
  const [justification, setJustification] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState('');
  
  const prevDeps = useRef({ leaveType, startDate, endDate, customLeaveTypeDetails });

  useEffect(() => {
    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      if (end < start) {
        setNumberOfDays(0);
        return;
      }
      const diffTime = Math.abs(end.getTime() - start.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
      setNumberOfDays(diffDays);
    } else {
      setNumberOfDays(0);
    }
  }, [startDate, endDate]);

  useEffect(() => {
    const currentDeps = { leaveType, startDate, endDate, customLeaveTypeDetails };
    const canGenerate = startDate && endDate && new Date(endDate) >= new Date(startDate);
    const customDetailsOk = leaveType !== LeaveType.CUSTOM || (leaveType === LeaveType.CUSTOM && customLeaveTypeDetails.trim() !== '');

    const depsChanged = 
      currentDeps.leaveType !== prevDeps.current.leaveType ||
      currentDeps.startDate !== prevDeps.current.startDate ||
      currentDeps.endDate !== prevDeps.current.endDate ||
      (currentDeps.leaveType === LeaveType.CUSTOM && currentDeps.customLeaveTypeDetails.trim() !== prevDeps.current.customLeaveTypeDetails.trim());

    if (canGenerate && customDetailsOk && depsChanged && justification.trim() === '' && !isGenerating) {
      const generate = async () => {
        setError('');
        setIsGenerating(true);
        try {
          const result = await generateJustificationSuggestions(leaveType, startDate, endDate, customLeaveTypeDetails);
          if (result && result.length > 0 && result[0] !== "Erreur lors de la génération des suggestions. Veuillez rédiger manuellement.") {
            setJustification(result[0]);
          }
        } catch (e) {
          console.error("Failed to generate justification:", e);
        } finally {
          setIsGenerating(false);
        }
      };
      generate();
    }
    
    prevDeps.current = currentDeps;
    
  }, [leaveType, startDate, endDate, customLeaveTypeDetails, justification, isGenerating]);


  const handleStartDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newStartDate = e.target.value;
    setStartDate(newStartDate);
    if (endDate && newStartDate && new Date(newStartDate) > new Date(endDate)) {
      setEndDate('');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!managerName) {
      setError("Veuillez sélectionner le responsable.");
      return;
    }

    if (!employeeName.trim() || !employeeFunction.trim() || !employeeGroup) {
      setError("Veuillez remplir toutes les informations du demandeur.");
      return;
    }
    
    if (!startDate) {
      setError("Veuillez sélectionner une date de début.");
      return;
    }
    if (!endDate) {
      setError("Veuillez sélectionner une date de fin.");
      return;
    }
    if (new Date(endDate) < new Date(startDate)) {
      setError("La date de fin ne peut pas être antérieure à la date de début.");
      return;
    }

    if (leaveType === LeaveType.CUSTOM && !customLeaveTypeDetails.trim()) {
        setError('Veuillez préciser le motif pour le type de congé "Autre".');
        return;
    }
    if (!justification.trim()) {
      setError('La justification est obligatoire.');
      return;
    }
    setError('');

    onSubmitRequest({
      managerName,
      employeeName: employeeName.trim(),
      employeeFunction,
      employeeGroup,
      leaveType,
      customLeaveTypeDetails,
      startDate,
      endDate,
      numberOfDays,
      justification,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
       <fieldset className="space-y-4">
         <legend className="text-xl font-semibold text-slate-900 border-b border-slate-200 pb-3 w-full">Informations Générales</legend>
           <div>
              <label htmlFor="managerName" className="block text-sm font-medium text-slate-700 mb-1">Responsable</label>
              <FormSelect
                id="managerName"
                value={managerName}
                onChange={(e) => setManagerName(e.target.value)}
              >
                {MANAGERS.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </FormSelect>
          </div>
          <div>
              <label htmlFor="employeeName" className="block text-sm font-medium text-slate-700 mb-1">Nom du demandeur</label>
              <FormInput
                  type="text"
                  id="employeeName"
                  value={employeeName}
                  onChange={(e) => setEmployeeName(e.target.value)}
              />
          </div>
         <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
                <label htmlFor="employeeFunction" className="block text-sm font-medium text-slate-700 mb-1">Fonction</label>
                <FormInput type="text" id="employeeFunction" value={employeeFunction} onChange={(e) => setEmployeeFunction(e.target.value)} />
            </div>
             <div>
                <label htmlFor="employeeGroup" className="block text-sm font-medium text-slate-700 mb-1">Groupe / Département</label>
                <FormSelect 
                  id="employeeGroup" 
                  value={employeeGroup} 
                  onChange={(e) => setEmployeeGroup(e.target.value)} 
                >
                  {DEPARTMENTS.map((option) => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </FormSelect>
            </div>
        </div>
      </fieldset>
      
       <fieldset className="space-y-6">
         <legend className="text-xl font-semibold text-slate-900 border-b border-slate-200 pb-3 w-full">Détails de la Demande</legend>
        <div>
            <label htmlFor="leaveType" className="block text-sm font-medium text-slate-700 mb-1">Type de congé</label>
            <FormSelect
                id="leaveType"
                value={leaveType}
                onChange={(e) => setLeaveType(e.target.value as LeaveType)}
            >
            {LEAVE_TYPE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
            ))}
            </FormSelect>
        </div>

        {leaveType === LeaveType.CUSTOM && (
            <div className="transition-all duration-300 animate-fade-in-up">
            <label htmlFor="customLeaveType" className="block text-sm font-medium text-slate-700 mb-1">Précisez le motif</label>
            <FormInput
                type="text"
                id="customLeaveType"
                value={customLeaveTypeDetails}
                onChange={(e) => setCustomLeaveTypeDetails(e.target.value)}
            />
            </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
            <label htmlFor="startDate" className="block text-sm font-medium text-slate-700 mb-1">Date de début</label>
            <FormInput
                type="date"
                id="startDate"
                value={startDate}
                onChange={handleStartDateChange}
                min={new Date().toISOString().split('T')[0]}
            />
            </div>
            <div>
            <label htmlFor="endDate" className="block text-sm font-medium text-slate-700 mb-1">Date de fin</label>
            <FormInput
                type="date"
                id="endDate"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                min={startDate || new Date().toISOString().split('T')[0]}
                disabled={!startDate}
            />
            </div>
        </div>
        
        <div className="bg-slate-100 p-4 rounded-lg text-center transition-colors duration-300">
            <p className="text-sm font-medium text-slate-600">Nombre de jours demandés</p>
            <p key={numberOfDays} className="text-3xl font-bold text-orange-600 animate-fade-in-up">{numberOfDays}</p>
        </div>

        <div>
            <div className="flex justify-between items-center mb-1">
                <label htmlFor="justification" className="block text-sm font-medium text-slate-700">Justification</label>
                 {isGenerating && <SpinnerIcon className="w-5 h-5 text-orange-500" />}
            </div>
            <FormTextarea
                id="justification"
                rows={4}
                value={justification}
                onChange={(e) => setJustification(e.target.value)}
                placeholder={isGenerating ? "Génération de la justification en cours..." : "La justification sera générée automatiquement ici..."}
            />
        </div>
      </fieldset>


      {error && <p className="text-red-600 text-sm text-center font-medium animate-fade-in-up">{error}</p>}

      <div className="pt-4">
        <button
          type="submit"
          className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-lg font-medium text-white bg-orange-600 hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 transition-all duration-200 transform hover:scale-105 disabled:bg-orange-400 disabled:cursor-not-allowed disabled:scale-100"
          disabled={isGenerating}
        >
          {isGenerating ? 'Veuillez patienter...' : 'Soumettre la demande'}
        </button>
      </div>
    </form>
  );
};

export default LeaveRequestForm;