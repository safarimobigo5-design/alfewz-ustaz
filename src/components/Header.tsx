import React, { useState, useRef, useEffect } from 'react';
import {
  FileText,
  Edit3,
  Printer,
  Download,
  Save,
  Share2,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Clock,
  Send,
  Inbox,
  Columns,
  Menu,
  X,
  ExternalLink,
} from 'lucide-react';
import alfewzLogo from '../assets/images/alfewz_logo_1786540686384.jpg';
import { PWAInstallButton } from './PWAInstallButton';

interface HeaderProps {
  viewMode: 'edit' | 'document' | 'split';
  setViewMode: (mode: 'edit' | 'document' | 'split') => void;
  onDownloadPDF: () => void;
  onPrint: () => void;
  onSaveDraft: () => void;
  onReset: () => void;
  onShare: () => void;
  isPdfGenerating: boolean;
  isSaved: boolean;
  lastSavedTime: Date | null;
  completeness: { total: number; filled: number; isComplete: boolean };
  onSubmitContract?: () => void;
  onOpenInbox?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  viewMode,
  setViewMode,
  onDownloadPDF,
  onPrint,
  onSaveDraft,
  onReset,
  onShare,
  isPdfGenerating,
  isSaved,
  lastSavedTime,
  completeness,
  onSubmitContract,
  onOpenInbox,
}) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        isMenuOpen &&
        menuContainerRef.current &&
        !menuContainerRef.current.contains(event.target as Node)
      ) {
        setIsMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isMenuOpen) {
        setIsMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMenuOpen]);

  return (
    <header className="sticky top-0 z-40 bg-white/98 backdrop-blur-md border-b-2 border-[#1B4D3E] shadow-sm print:hidden">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5">
        <div className="flex items-center justify-between gap-2">
          {/* Compact Brand & Title */}
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src={alfewzLogo}
              alt="አልፈውዝ የቁርኣን ማዕከል Logo"
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-[#1B4D3E]/30 object-contain p-0.5 bg-white shadow-2xs shrink-0"
              referrerPolicy="no-referrer"
            />
            <div className="min-w-0">
              <h1 className="text-sm sm:text-base font-bold text-[#1B4D3E] tracking-tight truncate">
                አልፈውዝ የቁርኣን ማዕከል
              </h1>
              <p className="text-[10px] sm:text-xs text-[#2D3436] font-medium truncate">
                የኡስታዞች የሥራ ውል ቅጽ
              </p>
            </div>
          </div>

          {/* Right Controls: Clean View Switcher + Single Organized Menu */}
          <div className="flex items-center gap-2 shrink-0" ref={menuContainerRef}>
            {/* View Mode Toggle */}
            <div className="flex items-center bg-[#F4F4F2] p-1 rounded-lg border border-gray-300">
              <button
                type="button"
                onClick={() => setViewMode('edit')}
                className={`flex items-center gap-1 px-2 sm:px-2.5 py-1.5 rounded text-xs font-bold transition-all cursor-pointer ${
                  viewMode === 'edit'
                    ? 'bg-[#1B4D3E] text-white shadow-xs'
                    : 'text-[#2D3436] hover:text-[#1B4D3E]'
                }`}
                title="ቅጹን ብቻ መሙላት"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>ቅጽ</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('split')}
                className={`flex items-center gap-1 px-2 sm:px-2.5 py-1.5 rounded text-xs font-bold transition-all cursor-pointer ${
                  viewMode === 'split'
                    ? 'bg-[#1B4D3E] text-white shadow-xs'
                    : 'text-[#2D3436] hover:text-[#1B4D3E]'
                }`}
                title="ፎርም ሲሞሉ እዚሁ ላይ ጎን ለጎን ያሳያል (Live Preview)"
              >
                <Columns className="w-3.5 h-3.5 text-amber-400" />
                <span className="hidden md:inline">ቀጥታ እይታ</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('document')}
                className={`flex items-center gap-1 px-2 sm:px-2.5 py-1.5 rounded text-xs font-bold transition-all cursor-pointer ${
                  viewMode === 'document'
                    ? 'bg-[#1B4D3E] text-white shadow-xs'
                    : 'text-[#2D3436] hover:text-[#1B4D3E]'
                }`}
                title="ሙሉ ሰነዱን ማየት"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>ሰነድ</span>
              </button>
            </div>

            {/* Single Unified Menu Trigger (houses all secondary buttons & status cleanly) */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsMenuOpen((prev) => !prev)}
                aria-expanded={isMenuOpen}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-[#1B4D3E] hover:bg-[#143b2f] text-white shadow-xs transition-all cursor-pointer"
                title="ሁሉም አማራጮች እና መሳሪያዎች"
              >
                {isMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
                <span>አማራጮች</span>
                <span
                  className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold ${
                    completeness.isComplete
                      ? 'bg-emerald-400 text-emerald-950'
                      : 'bg-amber-300 text-emerald-950'
                  }`}
                >
                  {completeness.filled}/{completeness.total}
                </span>
              </button>

              {/* Unified Menu Drawer */}
              {isMenuOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border-2 border-[#1B4D3E]/20 p-4 space-y-3 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                  {/* Status & Auto-Save Summary */}
                  <div className="bg-[#E6F0ED] border border-[#1B4D3E]/20 rounded-xl p-3 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#1B4D3E] flex items-center gap-1.5">
                        {completeness.isComplete ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        ) : (
                          <AlertTriangle className="w-4 h-4 text-amber-600" />
                        )}
                        የውሉ ዝግጁነት፦ {completeness.filled}/{completeness.total}
                      </span>
                      <span className="font-mono text-[11px] text-[#1B4D3E] flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {isSaved
                          ? lastSavedTime
                            ? lastSavedTime.toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              })
                            : 'ተቀምጧል'
                          : 'በመቀመጥ ላይ...'}
                      </span>
                    </div>
                    <div className="w-full bg-white/80 rounded-full h-1.5 overflow-hidden">
                      <div
                        className="bg-[#1B4D3E] h-1.5 rounded-full transition-all duration-300"
                        style={{
                          width: `${(completeness.filled / Math.max(1, completeness.total)) * 100}%`,
                        }}
                      />
                    </div>
                  </div>

                  {/* Primary & Document Tools Grid */}
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setIsMenuOpen(false);
                        onDownloadPDF();
                      }}
                      disabled={isPdfGenerating}
                      className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-bold bg-[#1B4D3E] hover:bg-[#143b2f] text-white transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <Download className="w-4 h-4 text-amber-300 shrink-0" />
                      <span className="truncate">
                        {isPdfGenerating ? 'በመዘጋጀት ላይ...' : 'PDF አውርድ'}
                      </span>
                    </button>

                    {onSubmitContract && (
                      <button
                        type="button"
                        onClick={() => {
                          setIsMenuOpen(false);
                          onSubmitContract();
                        }}
                        className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                          completeness.isComplete
                            ? 'bg-amber-400 hover:bg-amber-300 text-emerald-950'
                            : 'bg-gray-100 hover:bg-gray-200 text-gray-700 border border-gray-300'
                        }`}
                      >
                        <Send className="w-4 h-4 shrink-0" />
                        <span className="truncate">ውሉን አስረክብ</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setIsMenuOpen(false);
                        onSaveDraft();
                      }}
                      className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold border border-gray-200 bg-gray-50 hover:bg-gray-100 text-[#2D3436] transition-colors cursor-pointer"
                    >
                      <Save className="w-4 h-4 text-[#1B4D3E] shrink-0" />
                      <span>ረቂቅ አስቀምጥ</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setIsMenuOpen(false);
                        onPrint();
                      }}
                      className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold border border-gray-200 bg-gray-50 hover:bg-gray-100 text-[#2D3436] transition-colors cursor-pointer"
                    >
                      <Printer className="w-4 h-4 text-[#1B4D3E] shrink-0" />
                      <span>አትም (Print)</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setIsMenuOpen(false);
                        onShare();
                      }}
                      className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold border border-gray-200 bg-gray-50 hover:bg-gray-100 text-[#2D3436] transition-colors cursor-pointer"
                    >
                      <Share2 className="w-4 h-4 text-gray-600 shrink-0" />
                      <span>አጋራ (Share)</span>
                    </button>

                    {onOpenInbox && (
                      <button
                        type="button"
                        onClick={() => {
                          setIsMenuOpen(false);
                          onOpenInbox();
                        }}
                        className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-[#1B4D3E] transition-colors cursor-pointer"
                      >
                        <Inbox className="w-4 h-4 text-[#1B4D3E] shrink-0" />
                        <span className="truncate">የተረከቡ ውሎች</span>
                      </button>
                    )}
                  </div>

                  {/* PWA Install & Reset */}
                  <div className="pt-2 border-t border-gray-200 flex items-center justify-between gap-2">
                    <PWAInstallButton />
                    <button
                      type="button"
                      onClick={() => {
                        setIsMenuOpen(false);
                        onReset();
                      }}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-colors cursor-pointer shrink-0"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>ቅጹን አጽዳ</span>
                    </button>
                  </div>

                  {/* Official Contact Channels */}
                  <div className="pt-2 border-t border-gray-200 grid grid-cols-2 gap-2 text-xs">
                    <a
                      href="https://t.me/+JCkdKrZ9WoljZmFk"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl font-bold bg-[#0088cc] hover:bg-[#0077b5] text-white transition-colors"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>ቴሌግራም ግሩፕ</span>
                      <ExternalLink className="w-3 h-3 opacity-80" />
                    </a>
                    <a
                      href="https://wa.me/251930319762"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl font-bold bg-[#25D366] hover:bg-[#20bd5a] text-white transition-colors"
                    >
                      <span>💬 0930319762</span>
                      <ExternalLink className="w-3 h-3 opacity-80" />
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
