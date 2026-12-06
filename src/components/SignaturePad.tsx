import React, { useRef, useState, useEffect } from 'react';
import { Eraser, Check, Type, Edit3 } from 'lucide-react';

interface SignaturePadProps {
  label: string;
  value: string;
  onChange: (dataUrl: string) => void;
  readOnly?: boolean;
}

export const SignaturePad: React.FC<SignaturePadProps> = ({
  label,
  value,
  onChange,
  readOnly = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [activeTab, setActiveTab] = useState<'draw' | 'type'>('draw');
  const [typedName, setTypedName] = useState('');

  // Synchronize initial signature canvas if value exists
  useEffect(() => {
    if (value && canvasRef.current && activeTab === 'draw') {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        const img = new Image();
        img.onload = () => {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0);
        };
        img.src = value;
      }
    }
  }, [value, activeTab]);

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (readOnly) return;
    setIsDrawing(true);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#1B4D3E'; // Deep forest green stroke

    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

    ctx.beginPath();
    ctx.moveTo(clientX - rect.left, clientY - rect.top);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing || readOnly) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

    ctx.lineTo(clientX - rect.left, clientY - rect.top);
    ctx.stroke();
  };

  const stopDrawing = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    if (canvasRef.current) {
      onChange(canvasRef.current.toDataURL());
    }
  };

  const clearCanvas = () => {
    if (readOnly) return;
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
    setTypedName('');
    onChange('');
  };

  const generateTypedSignature = (text: string) => {
    setTypedName(text);
    if (!text.trim()) {
      onChange('');
      return;
    }
    const canvas = document.createElement('canvas');
    canvas.width = 320;
    canvas.height = 100;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.font = 'italic bold 28px "Playfair Display", Georgia, serif';
      ctx.fillStyle = '#065f46';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, canvas.width / 2, canvas.height / 2);

      // Add a subtle underline
      ctx.strokeStyle = '#059669';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(40, canvas.height / 2 + 20);
      ctx.lineTo(canvas.width - 40, canvas.height / 2 + 20);
      ctx.stroke();

      onChange(canvas.toDataURL());
    }
  };

  return (
    <div className="border border-[#1B4D3E]/30 rounded-lg bg-[#E6F0ED]/40 p-3 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="text-xs font-bold text-[#1B4D3E] flex items-center gap-1.5">
          <Edit3 className="w-4 h-4 text-[#1B4D3E]" />
          {label}
        </label>
        {!readOnly && (
          <div className="flex items-center gap-1 bg-white p-0.5 rounded border border-gray-300 text-xs shadow-2xs">
            <button
              type="button"
              onClick={() => setActiveTab('draw')}
              className={`px-2 py-0.5 rounded text-[11px] font-bold transition-colors flex items-center gap-1 ${
                activeTab === 'draw'
                  ? 'bg-[#1B4D3E] text-white shadow-2xs'
                  : 'text-[#2D3436] hover:text-[#1B4D3E]'
              }`}
            >
              <Edit3 className="w-3 h-3" />
              በእጅ መፈረሚያ
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('type')}
              className={`px-2 py-0.5 rounded text-[11px] font-bold transition-colors flex items-center gap-1 ${
                activeTab === 'type'
                  ? 'bg-[#1B4D3E] text-white shadow-2xs'
                  : 'text-[#2D3436] hover:text-[#1B4D3E]'
              }`}
            >
              <Type className="w-3 h-3" />
              በጽሑፍ መፈረሚያ
            </button>
          </div>
        )}
      </div>

      {value ? (
        <div className="relative bg-white border border-[#1B4D3E]/40 rounded p-2 flex flex-col items-center justify-center min-h-[90px] shadow-2xs">
          <img src={value} alt="Digital Signature" className="max-h-20 object-contain" />
          <div className="absolute top-1.5 right-1.5 flex items-center gap-1 bg-[#E6F0ED] text-[#1B4D3E] text-[10px] px-2 py-0.5 rounded font-bold border border-[#1B4D3E]/20">
            <Check className="w-3 h-3 text-[#1B4D3E]" />
            የተፈረመ
          </div>
          {!readOnly && (
            <button
              type="button"
              onClick={clearCanvas}
              className="mt-1.5 text-[11px] text-rose-600 hover:text-rose-800 flex items-center gap-1 font-bold"
            >
              <Eraser className="w-3 h-3" />
              ፊርማውን አጽዳ / ድገም
            </button>
          )}
        </div>
      ) : activeTab === 'draw' && !readOnly ? (
        <div className="space-y-1.5">
          <div className="relative bg-white rounded border-2 border-dashed border-[#1B4D3E]/40 overflow-hidden cursor-crosshair">
            <canvas
              ref={canvasRef}
              width={320}
              height={100}
              onMouseDown={startDrawing}
              onMouseMove={draw}
              onMouseUp={stopDrawing}
              onMouseLeave={stopDrawing}
              onTouchStart={startDrawing}
              onTouchMove={draw}
              onTouchEnd={stopDrawing}
              className="w-full h-[100px] touch-none"
            />
            <div className="absolute bottom-1 right-2 text-[9px] text-gray-400 select-none pointer-events-none font-mono">
              እዚህ ቦታ ላይ ጣትዎን ወይም ማውስዎን በመጠቀም ይፈርሙ
            </div>
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={clearCanvas}
              className="text-[11px] text-gray-500 hover:text-rose-600 flex items-center gap-1 font-semibold"
            >
              <Eraser className="w-3 h-3" />
              ማጽጃ
            </button>
          </div>
        </div>
      ) : activeTab === 'type' && !readOnly ? (
        <div className="space-y-1.5">
          <input
            type="text"
            value={typedName}
            onChange={(e) => generateTypedSignature(e.target.value)}
            placeholder="ሙሉ ስምዎን እዚህ ይፃፉ (ለምሳሌ፦ ኡስታዝ ሐሰን አሊ)"
            className="w-full px-3 py-1.5 bg-white border border-[#1B4D3E]/40 rounded text-xs text-[#2D3436] placeholder:text-gray-400 focus:outline-hidden focus:ring-2 focus:ring-[#1B4D3E]"
          />
          <p className="text-[10px] text-gray-500">
            ስምዎን ሲጽፉ በዲጂታል ዲዛይን የተዘጋጀ ህጋዊ የፅሁፍ ፊርማ ይፈጠራል።
          </p>
        </div>
      ) : (
        <div className="bg-gray-100 border border-gray-200 rounded p-2 text-center text-xs text-gray-500 italic">
          ፊርማ አልተቀመጠም
        </div>
      )}
    </div>
  );
};
