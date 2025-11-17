
import React, { useRef, useState, useEffect } from 'react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { LeaveRequest } from '../types';
import SignatureModal from './SignatureModal';
import { logoBase64 } from '../assets/logo';

interface ConfirmationViewProps {
  request: LeaveRequest;
  onReset: () => void;
}

const SpinnerIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg aria-hidden="true" className={`animate-spin ${className}`} viewBox="0 0 100 101" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z" fill="currentColor"/>
        <path d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0492C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5424 39.6781 93.9676 39.0409Z" fill="currentColor"/>
    </svg>
);


const ConfirmationView: React.FC<ConfirmationViewProps> = ({ request, onReset }) => {
  const [isDownloading, setIsDownloading] = useState(false);
  const [employeeSignature, setEmployeeSignature] = useState<string | null>(null);
  const [managerSignature, setManagerSignature] = useState<string | null>(null);
  const [signatureModal, setSignatureModal] = useState<{isOpen: boolean; target: 'employee' | 'manager' | null}>({isOpen: false, target: null});
  const [submissionDate, setSubmissionDate] = useState('');
  const pdfContentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSubmissionDate(new Date().toLocaleDateString('fr-FR'));
  }, []);

  const handleDownloadPdf = async () => {
    const contentToCapture = pdfContentRef.current;
    if (!contentToCapture) return;

    setIsDownloading(true);

    const clone = contentToCapture.cloneNode(true) as HTMLElement;
    
    // A4 dimensions in pixels at 96 DPI for capture consistency
    const a4WidthPx = 794;
    const a4HeightPx = 1123;

    clone.style.width = `${a4WidthPx}px`;
    clone.style.height = `${a4HeightPx}px`;
    clone.style.position = 'absolute';
    clone.style.top = '-9999px';
    clone.style.left = '0';
    
    document.body.appendChild(clone);

    try {
        const canvas = await html2canvas(clone, {
            scale: 2, // Increase resolution for better quality
            useCORS: true,
            backgroundColor: '#ffffff',
            width: a4WidthPx,
            height: a4HeightPx,
            windowWidth: a4WidthPx,
            windowHeight: a4HeightPx,
        });

        document.body.removeChild(clone);

        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF('p', 'mm', 'a4');
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = pdf.internal.pageSize.getHeight();
        
        pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
        pdf.save(`demande-conge-${request.employeeName.replace(/\s/g, '_')}.pdf`);

    } catch (error) {
        console.error("Erreur lors de la génération du PDF", error);
        if (document.body.contains(clone)) {
            document.body.removeChild(clone);
        }
    } finally {
        setIsDownloading(false);
    }
  };
  
  const handleSaveSignature = (signature: string) => {
    if (signatureModal.target === 'employee') {
        setEmployeeSignature(signature);
    } else if (signatureModal.target === 'manager') {
        setManagerSignature(signature);
    }
    setSignatureModal({isOpen: false, target: null});
  };

  return (
    <>
      <div className="text-center mb-6 animate-fade-in-up" style={{ animationDelay: '100ms' }}>
        <h2 className="text-2xl font-bold text-slate-800">Demande Soumise avec Succès</h2>
        <p className="text-slate-500 mt-2">
            Voici un aperçu de votre demande. Vous pouvez la signer et la télécharger en PDF.
        </p>
      </div>

      <div className="bg-white shadow-lg w-full max-w-4xl mx-auto overflow-x-auto animate-fade-in-up" style={{ animationDelay: '200ms' }}>
        <div ref={pdfContentRef} className="text-black font-serif bg-white">
            <div className="p-4 sm:p-8 md:p-12 border-2 border-black flex flex-col" style={{ minHeight: '1123px' }}>
                <header className="text-center mb-8 md:mb-16">
                    <img src={logoBase64} alt="logo" className="h-24 md:h-32 w-auto object-contain mx-auto mb-4 md:mb-6"/>
                    <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-wider">INCANDESCENCE SARL</h1>
                    <h2 className="text-lg sm:text-xl md:text-2xl mt-2 md:mt-4 tracking-wide">FORMULAIRE DE DEMANDE DE CONGÉ</h2>
                </header>

                <div className="text-right mb-6 md:mb-10 text-sm sm:text-base md:text-lg">
                    <p>DJIBOUTI LE : {submissionDate}</p>
                </div>

                <div className="space-y-4 mb-6 md:mb-10 text-sm sm:text-base md:text-lg">
                    <div className="flex flex-col sm:flex-row"><p className="font-bold w-full sm:w-48 md:w-52 shrink-0">RESPONSABLE :</p><p className="break-words">{request.managerName}</p></div>
                    <div className="flex flex-col sm:flex-row"><p className="font-bold w-full sm:w-48 md:w-52 shrink-0">NOM DU DEMANDEUR :</p><p className="break-words">{request.employeeName}</p></div>
                    <div className="flex flex-col sm:flex-row"><p className="font-bold w-full sm:w-48 md:w-52 shrink-0">FONCTION :</p><p className="break-words">{request.employeeFunction}</p></div>
                    <div className="flex flex-col sm:flex-row"><p className="font-bold w-full sm:w-48 md:w-52 shrink-0">GROUPE :</p><p className="break-words">{request.employeeGroup}</p></div>
                </div>

                <div className="border-2 border-black grid grid-cols-3 text-center mb-6 md:mb-10 text-sm sm:text-base md:text-lg">
                    <div className="p-2 sm:p-3 border-b-2 border-black font-bold">DATE DEBUT</div>
                    <div className="p-2 sm:p-3 border-b-2 border-black border-l-2 border-r-2 font-bold">DATE FIN</div>
                    <div className="p-2 sm:p-3 border-b-2 border-black font-bold">NOMBRE DE JOURS</div>
                    <div className="p-2 sm:p-3 break-words">{new Date(request.startDate).toLocaleDateString('fr-CA')}</div>
                    <div className="p-2 sm:p-3 border-l-2 border-r-2">{new Date(request.endDate).toLocaleDateString('fr-CA')}</div>
                    <div className="p-2 sm:p-3">{request.numberOfDays}</div>
                </div>
                
                <div className="mb-8 md:mb-12 text-sm sm:text-base md:text-lg">
                    <p className="font-bold">MOTIF :</p>
                    <p className="mt-2 whitespace-pre-wrap">{request.justification}</p>
                </div>

                <div className="mt-auto pt-8 md:pt-16">
                    <div className="flex flex-col sm:flex-row justify-between items-center sm:items-start gap-8 sm:gap-4 text-sm sm:text-base md:text-lg">
                        <div className="text-center w-full sm:w-2/5">
                            <p className="font-bold mb-2 sm:mb-3">SIGNATURE EMPLOYÉ</p>
                            <div className="border-2 border-black h-32 sm:h-36 w-full p-1 bg-white relative">
                                <div className="absolute inset-0 flex items-center justify-center p-1">
                                    {employeeSignature ? <img src={employeeSignature} alt="Signature employé" className="max-h-full max-w-full object-contain"/> : <span className="text-xs sm:text-sm text-slate-400">Non signé</span>}
                                </div>
                                <div className="absolute bottom-4 sm:bottom-8 left-4 right-4 border-b border-dotted border-slate-400"></div>
                            </div>
                        </div>
                        <div className="text-center w-full sm:w-2/5">
                            <p className="font-bold mb-2 sm:mb-3">SIGNATURE MANAGER</p>
                            <div className="border-2 border-black h-32 sm:h-36 w-full p-1 bg-white relative">
                               <div className="absolute inset-0 flex items-center justify-center p-1">
                                    {managerSignature ? <img src={managerSignature} alt="Signature manager" className="max-h-full max-w-full object-contain"/> : <span className="text-xs sm:text-sm text-slate-400">Non signé</span>}
                                </div>
                               <div className="absolute bottom-4 sm:bottom-8 left-4 right-4 border-b border-dotted border-slate-400"></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
      </div>
      
      <div className="mt-8 flex flex-col items-center gap-4 animate-fade-in-up" style={{ animationDelay: '300ms' }}>
        <div className="flex flex-wrap justify-center gap-4">
            <button onClick={() => setSignatureModal({isOpen: true, target: 'employee'})} className="inline-flex justify-center items-center py-2 px-4 border border-slate-300 rounded-md shadow-sm text-base font-medium text-slate-700 bg-white hover:bg-slate-100 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 transition-all duration-200 transform hover:scale-105">
                Signer (Employé)
            </button>
            <button onClick={() => setSignatureModal({isOpen: true, target: 'manager'})} className="inline-flex justify-center items-center py-2 px-4 border border-slate-300 rounded-md shadow-sm text-base font-medium text-slate-700 bg-white hover:bg-slate-100 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 transition-all duration-200 transform hover:scale-105">
                Signer (Manager)
            </button>
            <button
                onClick={handleDownloadPdf}
                disabled={isDownloading}
                className="inline-flex justify-center items-center py-2 px-4 border border-slate-300 rounded-md shadow-sm text-base font-medium text-slate-700 bg-white hover:bg-slate-100 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 disabled:bg-slate-100 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-105"
            >
            {isDownloading ? (
                <>
                <SpinnerIcon className="w-5 h-5 mr-2" />
                Téléchargement...
                </>
            ) : (
                'Télécharger en PDF'
            )}
            </button>
        </div>
        <button
            onClick={onReset}
            className="w-full sm:w-auto mt-4 inline-flex justify-center py-2 px-6 border border-transparent rounded-md shadow-sm text-base font-medium text-white bg-orange-600 hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 transition-transform transform hover:scale-105"
            >
            Faire une autre demande
        </button>
      </div>

      <SignatureModal
        isOpen={signatureModal.isOpen}
        onClose={() => setSignatureModal({isOpen: false, target: null})}
        onSave={handleSaveSignature}
        title={`Signature - ${signatureModal.target === 'employee' ? 'Employé' : 'Manager'}`}
    />
    </>
  );
};

export default ConfirmationView;