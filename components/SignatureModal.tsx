import React, { useRef, useEffect, useState } from 'react';

interface SignatureModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (signature: string) => void;
  title: string;
}

const SignatureModal: React.FC<SignatureModalProps> = ({ isOpen, onClose, onSave, title }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setIsVisible(true);
    } else {
      // Delay hiding to allow for exit animation
      const timer = setTimeout(() => setIsVisible(false), 300);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  const getCtx = () => canvasRef.current?.getContext('2d');

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = getCtx();
    if (canvas && ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  };

  useEffect(() => {
    if (!isOpen) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = getCtx();
    if (!ctx) return;
    
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();

    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;

    ctx.scale(dpr, dpr);
    
    clearCanvas();

    let isDrawing = false;
    let points: { x: number; y: number }[] = [];
    
    const STROKE_MIN_WIDTH = 0.7;
    const STROKE_MAX_WIDTH = 3.0;
    const VELOCITY_FILTER_WEIGHT = 0.6;
    const VELOCITY_SENSITIVITY = 1.2;
    
    let lastVelocity = 0;
    let lastWidth = (STROKE_MIN_WIDTH + STROKE_MAX_WIDTH) / 2;

    const getCoords = (event: MouseEvent | TouchEvent): { x: number, y: number } | null => {
        const rect = canvas.getBoundingClientRect();
        if (event instanceof MouseEvent) {
          return { x: event.clientX - rect.left, y: event.clientY - rect.top };
        }
        if (event.touches && event.touches.length > 0) {
          return { x: event.touches[0].clientX - rect.left, y: event.touches[0].clientY - rect.top };
        }
        return null;
    }

    const startDrawing = (event: MouseEvent | TouchEvent) => {
        event.preventDefault();
        isDrawing = true;
        points = [];
        lastVelocity = 0;
        lastWidth = (STROKE_MIN_WIDTH + STROKE_MAX_WIDTH) / 2;
        
        const coords = getCoords(event);
        if (coords) {
            points.push(coords);
        }
    };

    const draw = (event: MouseEvent | TouchEvent) => {
        if (!isDrawing) return;
        event.preventDefault();
        
        const coords = getCoords(event);
        if (!coords) return;
        
        points.push(coords);

        if (points.length < 3) return;

        const p1 = points[points.length - 3];
        const p2 = points[points.length - 2];
        const p3 = points[points.length - 1];

        const mid1 = { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 };
        const mid2 = { x: (p2.x + p3.x) / 2, y: (p2.y + p3.y) / 2 };

        const distance = Math.sqrt(Math.pow(p2.x - p1.x, 2) + Math.pow(p2.y - p1.y, 2));
        const smoothedVelocity = distance * (1 - VELOCITY_FILTER_WEIGHT) + lastVelocity * VELOCITY_FILTER_WEIGHT;
        
        const newWidth = Math.max(STROKE_MAX_WIDTH - smoothedVelocity * VELOCITY_SENSITIVITY, STROKE_MIN_WIDTH);

        ctx.beginPath();
        ctx.moveTo(mid1.x, mid1.y);
        ctx.quadraticCurveTo(p2.x, p2.y, mid2.x, mid2.y);
        
        ctx.lineWidth = (newWidth + lastWidth) / 2;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = 'rgba(10, 10, 10, 0.9)';
        ctx.stroke();

        lastVelocity = smoothedVelocity;
        lastWidth = newWidth;
    };

    const stopDrawing = () => {
        if (!isDrawing) return;
        isDrawing = false;
        
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = 'rgba(10, 10, 10, 0.9)';
        ctx.lineWidth = lastWidth;
        
        if (points.length === 1) {
            ctx.beginPath();
            ctx.fillStyle = 'rgba(10, 10, 10, 0.9)';
            ctx.arc(points[0].x, points[0].y, lastWidth / 2, 0, Math.PI * 2, true);
            ctx.fill();
        } else if (points.length === 2) {
            ctx.beginPath();
            ctx.moveTo(points[0].x, points[0].y);
            ctx.lineTo(points[1].x, points[1].y);
            ctx.stroke();
        }

        points = [];
    };

    canvas.addEventListener('mousedown', startDrawing);
    canvas.addEventListener('mousemove', draw);
    canvas.addEventListener('mouseup', stopDrawing);
    canvas.addEventListener('mouseleave', stopDrawing);
    canvas.addEventListener('touchstart', startDrawing, { passive: false });
    canvas.addEventListener('touchmove', draw, { passive: false });
    canvas.addEventListener('touchend', stopDrawing);

    return () => {
      canvas.removeEventListener('mousedown', startDrawing);
      canvas.removeEventListener('mousemove', draw);
      canvas.removeEventListener('mouseup', stopDrawing);
      canvas.removeEventListener('mouseleave', stopDrawing);
      canvas.removeEventListener('touchstart', startDrawing);
      canvas.removeEventListener('touchmove', draw);
      canvas.removeEventListener('touchend', stopDrawing);
    };
  }, [isOpen]);

  if (!isVisible) {
    return null;
  }

  const handleSave = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const context = canvas.getContext('2d');
      if(!context) return;
      
      const pixelBuffer = new Uint32Array(context.getImageData(0, 0, canvas.width, canvas.height).data.buffer);
      const isEmpty = !pixelBuffer.some(color => color !== 0);

      if (isEmpty) {
          alert("Veuillez d'abord signer avant d'enregistrer.");
          return;
      }
      onSave(canvas.toDataURL('image/png'));
    }
  };

  return (
    <div 
        className={`fixed inset-0 flex items-center justify-center z-50 p-4 transition-opacity duration-300 ease-out ${isOpen ? 'bg-black bg-opacity-50 opacity-100' : 'bg-transparent opacity-0'}`} 
        aria-modal="true" 
        role="dialog" 
        onClick={onClose}
    >
      <div 
        className={`bg-white rounded-lg shadow-xl w-full max-w-lg transition-all duration-300 ease-out ${isOpen ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`} 
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-4 border-b flex justify-between items-center">
          <h3 className="text-lg font-medium text-slate-900">{title}</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 text-2xl leading-none">&times;</button>
        </div>
        <div className="p-4">
          <canvas
            ref={canvasRef}
            className="w-full h-[200px] bg-slate-100 border border-slate-300 rounded-md cursor-crosshair touch-none"
          ></canvas>
        </div>
        <div className="p-4 bg-slate-50 flex justify-end items-center gap-3 rounded-b-lg">
          <button
            onClick={clearCanvas}
            className="px-4 py-2 border border-slate-300 rounded-md text-sm font-medium text-slate-700 bg-white hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 transition-colors"
          >
            Effacer
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2 border border-transparent rounded-md text-sm font-medium text-slate-700 hover:bg-slate-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 transition-colors"
          >
            Annuler
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-orange-600 hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 transition-colors"
          >
            Enregistrer la signature
          </button>
        </div>
      </div>
    </div>
  );
};

export default SignatureModal;