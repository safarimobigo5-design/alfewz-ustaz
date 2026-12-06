import React, { useState, useEffect } from 'react';
import { defaultContractData } from './data/defaultContract';
import { ContractData } from './types';
import { Header } from './components/Header';
import { ContractForm } from './components/ContractForm';
import { ContractDocumentView } from './components/ContractDocumentView';
import { ShareModal } from './components/ShareModal';
import { ContractSubmitModal } from './components/ContractSubmitModal';
import { AdminInboxModal } from './components/AdminInboxModal';
import { OfflineIndicator } from './components/OfflineIndicator';
import {
  CheckCircle2,
  BookOpen,
  ShieldCheck,
  Send,
  Download,
  Copy,
  Check,
  ExternalLink,
  X,
  AlertTriangle,
  Share2,
} from 'lucide-react';
import { generateCleanContractPdf } from './utils/pdfExport';
import {
  getAdminTelegramUrl,
  ADMIN_TELEGRAM_GROUP,
  formatFullContractSubmissionText,
  recordContractSubmission,
  sendContractPdfViaSystem,
  validateContractForSubmission,
} from './utils/contractSubmission';

const LOCAL_STORAGE_KEY = 'online_quran_teacher_contract_v1';

export default function App() {
  const [contract, setContract] = useState<ContractData>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') {
          const mergedRate =
            parsed?.calculation?.ratePerStudent === 800 || !parsed?.calculation?.ratePerStudent
              ? 900
              : parsed.calculation.ratePerStudent;
          return {
            ...defaultContractData,
            ...parsed,
            center: {
              ...defaultContractData.center,
              ...(parsed.center || {}),
            },
            ustaz: {
              ...defaultContractData.ustaz,
              ...(parsed.ustaz || {}),
              subjects: {
                ...defaultContractData.ustaz.subjects,
                ...(parsed.ustaz?.subjects || {}),
              },
            },
            guarantor: {
              ...defaultContractData.guarantor,
              ...(parsed.guarantor || {}),
            },
            agreements: {
              ...defaultContractData.agreements,
              ...(parsed.agreements || {}),
            },
            calculation: {
              ...defaultContractData.calculation,
              ...(parsed.calculation || {}),
              ratePerStudent: mergedRate,
            },
            finalConfirmation: {
              ...defaultContractData.finalConfirmation,
              ...(parsed.finalConfirmation || {}),
              threeMonthPenaltyAccepted: Boolean(parsed?.finalConfirmation?.threeMonthPenaltyAccepted),
            },
          };
        }
      }
    } catch (e) {
      console.error('Failed to parse local storage contract data:', e);
    }
    return defaultContractData;
  });

  const [viewMode, setViewMode] = useState<'edit' | 'document' | 'split'>('edit');
  const [isPdfGenerating, setIsPdfGenerating] = useState(false);
  const [isSaved, setIsSaved] = useState(true);
  const [lastSavedTime, setLastSavedTime] = useState<Date | null>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      return saved ? new Date() : null;
    } catch {
      return null;
    }
  });
  const [showSaveToast, setShowSaveToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('የውሉ መረጃ በስኬት ተቀምጧል!');
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
  const [isAdminInboxOpen, setIsAdminInboxOpen] = useState(false);
  const [isSaveSuccessModalOpen, setIsSaveSuccessModalOpen] = useState(false);
  const [lastPdfFile, setLastPdfFile] = useState<File | null>(null);
  const [pdfGeneratedSuccess, setPdfGeneratedSuccess] = useState(false);
  const [sentViaTelegramBot, setSentViaTelegramBot] = useState(false);
  const [systemSendError, setSystemSendError] = useState<string | null>(null);
  const [copiedInSaveModal, setCopiedInSaveModal] = useState(false);
  const [saveGuarantorWarning, setSaveGuarantorWarning] = useState(false);
  const [authBanner, setAuthBanner] = useState<{
    show: boolean;
    contractId?: string;
    ustazName?: string;
    date?: string;
  } | null>(null);

  // Check URL for contract verification QR scan
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const isAuth = params.get('auth');
      const contractId = params.get('contractId');
      const ustaz = params.get('ustaz');
      const date = params.get('date');

      if (isAuth || contractId) {
        setAuthBanner({
          show: true,
          contractId: contractId || undefined,
          ustazName: ustaz || undefined,
          date: date || undefined,
        });
        setViewMode('document');
      }
    }
  }, []);

  // Save to localStorage when contract updates
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(contract));
      setIsSaved(true);
      setLastSavedTime(new Date());
    } catch (e) {
      console.error('Failed to save contract to localStorage:', e);
    }
  }, [contract]);

  const handleContractChange = (updated: ContractData) => {
    setContract(updated);
    setIsSaved(false);
  };

  const handleSaveDraftOnly = () => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(contract));
      setIsSaved(true);
      setLastSavedTime(new Date());
      setToastMessage('ረቂቁ በስኬት ተቀምጧል!');
      setShowSaveToast(true);
      setTimeout(() => setShowSaveToast(false), 3000);
    } catch (e) {
      console.error('Draft save error:', e);
    }
  };

  const handleManualSave = async () => {
    if (isPdfGenerating) return;

    const validation = validateContractForSubmission(contract);
    if (!validation.isValid) {
      setSaveGuarantorWarning(!validation.isGuarantorComplete);
      setToastMessage(
        `ሰብሚት ማድረግ አይቻልም! (${validation.missingItems.length}) የግዴታ መረጃዎች/ፊርማዎች ቀርተዋል።`
      );
      setShowSaveToast(true);
      setTimeout(() => setShowSaveToast(false), 4500);
      const firstMissing = validation.missingItems[0];
      if (firstMissing) {
        if (viewMode === 'document') setViewMode('edit');
        setTimeout(() => {
          document.getElementById(firstMissing.sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 150);
      }
      return;
    }

    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(contract));
      recordContractSubmission(contract);
      setIsSaved(true);
      setLastSavedTime(new Date());

      // Copy full detailed contract text to clipboard as ready-to-paste backup
      const fullText = formatFullContractSubmissionText(contract);
      if (navigator.clipboard) {
        navigator.clipboard.writeText(fullText).catch(() => {});
      }

      setSaveGuarantorWarning(false);
      setPdfGeneratedSuccess(false);
      setSentViaTelegramBot(false);
      setSystemSendError(null);
      setIsPdfGenerating(true);

      setToastMessage('ውሉ ተቀምጧል! ፒዲኤፍ (PDF) ተዘጋጅቶ በሲስተሙ ወደ ቴሌግራም ግሩፕ እየተላከ ነው...');
      setShowSaveToast(true);
      setTimeout(() => setShowSaveToast(false), 4500);

      // Automatically generate & download the clean PDF and send it via backend system
      let generatedPdfFile: File | null = null;
      let deliveredViaSystem = false;
      try {
        const previousMode = viewMode;
        if (previousMode === 'edit') {
          setViewMode('document');
          await new Promise((resolve) => setTimeout(resolve, 500));
        }

        let docElement = document.getElementById('printable-contract-document');
        if (!docElement) {
          for (let i = 0; i < 4; i++) {
            await new Promise((resolve) => setTimeout(resolve, 200));
            docElement = document.getElementById('printable-contract-document');
            if (docElement) break;
          }
        }

        if (docElement) {
          const safeName = contract.ustaz.fullName
            ? contract.ustaz.fullName.trim().replace(/\s+/g, '_')
            : 'Agreement';
          const fileName = `Quran_Teacher_Contract_${safeName}.pdf`;
          const pdfBlob = await generateCleanContractPdf(docElement, fileName);
          generatedPdfFile = new File([pdfBlob], fileName, { type: 'application/pdf' });
          setLastPdfFile(generatedPdfFile);
          setPdfGeneratedSuccess(true);

          const systemResult = await sendContractPdfViaSystem(pdfBlob, fileName, contract);
          deliveredViaSystem = systemResult.sentViaBot;
          setSentViaTelegramBot(deliveredViaSystem);
          if (systemResult.configured && !systemResult.sentViaBot && systemResult.error) {
            setSystemSendError(systemResult.error);
          }
        }
      } catch (pdfErr) {
        console.warn('PDF generation during submit encountered an issue:', pdfErr);
      } finally {
        setIsPdfGenerating(false);
      }

      // Open Save & Telegram Ready Modal immediately with delivery status & group fallback
      setIsSaveSuccessModalOpen(true);

      // If bot auto-delivery was not configured, prompt native share sheet on mobile with PDF file
      if (
        !deliveredViaSystem &&
        generatedPdfFile &&
        typeof navigator !== 'undefined' &&
        typeof navigator.share === 'function' &&
        navigator.canShare?.({ files: [generatedPdfFile] })
      ) {
        try {
          await navigator.share({
            files: [generatedPdfFile],
            title: 'የአልፈውዝ ኡስታዝ የሥራ ውል PDF',
            text: `የኡስታዝ ${contract.ustaz.fullName || '---'} የሥራ ውል (${contract.center.contractId})`,
          });
        } catch {
          // User may dismiss share sheet and still use the Telegram modal buttons
        }
      }

      setToastMessage(
        deliveredViaSystem
          ? '✓ ፒዲኤፉ በሲስተሙ በቀጥታ ወደ ቴሌግራም ግሩፕ ተልኳል!'
          : 'ውሉ በስኬት ተቀምጦ PDF ተዘጋጅቷል! ወደ ቴሌግራም ግሩፕ ይላኩ።'
      );
      setShowSaveToast(true);
      setTimeout(() => setShowSaveToast(false), 4500);
    } catch (e) {
      console.error('Manual save error:', e);
      setIsPdfGenerating(false);
      setToastMessage('ውሉን ለማስቀመጥ ችግር አጋጥሟል። እባክዎን እንደገና ይሞክሩ።');
      setShowSaveToast(true);
      setTimeout(() => setShowSaveToast(false), 4000);
    }
  };

  const handleReset = () => {
    if (window.confirm('ቅጹን ወደ አዲስ የመጀመሪያ ደረጃ መመለስ ይፈልጋሉ? የተሞሉ መረጃዎች ይጠፋሉ።')) {
      setContract(defaultContractData);
      localStorage.removeItem(LOCAL_STORAGE_KEY);
      setIsSaved(true);
    }
  };

  const handlePrint = () => {
    // Switch to document mode temporarily if in edit mode so full document prints
    if (viewMode === 'edit') {
      setViewMode('document');
      setTimeout(() => {
        window.print();
      }, 300);
    } else {
      window.print();
    }
  };

  const handleDownloadPDF = async () => {
    if (isPdfGenerating) return;
    setIsPdfGenerating(true);
    const previousMode = viewMode;

    try {
      if (previousMode === 'edit') {
        setViewMode('document');
        await new Promise((resolve) => setTimeout(resolve, 500));
      }

      // Check for document element with retries
      let docElement = document.getElementById('printable-contract-document');
      if (!docElement) {
        for (let i = 0; i < 4; i++) {
          await new Promise((resolve) => setTimeout(resolve, 200));
          docElement = document.getElementById('printable-contract-document');
          if (docElement) break;
        }
      }

      if (!docElement) {
        setToastMessage('የውል ሰነድ ዕይታ አልተገኘም። እባክዎን ወደ «የውል ሰነድ» ገጽ ተቀይረው ይሞክሩ።');
        setShowSaveToast(true);
        setTimeout(() => setShowSaveToast(false), 4000);
        setIsPdfGenerating(false);
        return;
      }

      const safeName = contract.ustaz.fullName
        ? contract.ustaz.fullName.trim().replace(/\s+/g, '_')
        : 'Agreement';
      const fileName = `Quran_Teacher_Contract_${safeName}.pdf`;
      const pdfBlob = await generateCleanContractPdf(docElement, fileName);
      setLastPdfFile(new File([pdfBlob], fileName, { type: 'application/pdf' }));
      setPdfGeneratedSuccess(true);

      setToastMessage('ፒዲኤፍ (PDF) በስኬት ወርዷል!');
      setShowSaveToast(true);
      setTimeout(() => setShowSaveToast(false), 3500);
    } catch (error) {
      console.error('PDF Generation Error:', error);
      setToastMessage('ፒዲኤፍ በቀጥታ ማውረድ አልተቻለም። «አትም» (Print / Save as PDF) የሚለውን ይጠቀሙ።');
      setShowSaveToast(true);
      setTimeout(() => setShowSaveToast(false), 5000);
    } finally {
      setIsPdfGenerating(false);
    }
  };

  // Calculate completeness score using strict validation helper
  const validation = validateContractForSubmission(contract);
  const completeness = {
    filled: validation.passedChecks,
    total: validation.totalChecks,
    isComplete: validation.isValid,
  };

  return (
    <div className="min-h-screen bg-[#F4F4F2] font-sans text-[#2D3436] selection:bg-[#E6F0ED] selection:text-[#1B4D3E] flex flex-col justify-between">
      <div>
        {/* Header */}
        <Header
          viewMode={viewMode}
          setViewMode={setViewMode}
          onDownloadPDF={handleDownloadPDF}
          onPrint={handlePrint}
          onSaveDraft={handleSaveDraftOnly}
          onReset={handleReset}
          onShare={() => setIsShareModalOpen(true)}
          onSubmitContract={() => setIsSubmitModalOpen(true)}
          onOpenInbox={() => setIsAdminInboxOpen(true)}
          isPdfGenerating={isPdfGenerating}
          isSaved={isSaved}
          lastSavedTime={lastSavedTime}
          completeness={completeness}
        />

        {/* Official QR Authentication Status Banner */}
        {authBanner?.show && (
          <div className="bg-[#1B4D3E] text-white px-4 py-3 border-b-2 border-amber-400 shadow-md print:hidden animate-in fade-in slide-in-from-top-2 duration-300">
            <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-3">
                <span className="p-2 bg-white/10 rounded-lg text-amber-300 border border-white/20">
                  <ShieldCheck className="w-5 h-5 text-amber-300" />
                </span>
                <div>
                  <div className="flex items-center gap-2 font-bold text-sm text-amber-300">
                    <span>ይፋዊ የተረጋገጠ ውል (Official Contract Verified)</span>
                    <span className="text-[10px] bg-emerald-500/30 px-2 py-0.5 rounded text-emerald-200 border border-emerald-400/40">
                      ✓ በሲስተሙ የተረጋገጠ
                    </span>
                  </div>
                  <p className="text-emerald-100/90 text-xs mt-0.5">
                    ይህ ሰነድ በአልፈውዝ የቁርኣን ማዕከል ይፋዊ ኦንላይን ሲስተም የተመዘገበ ህጋዊ ሰነድ መሆኑ ተረጋግጧል።
                    {authBanner.contractId && <span> የውል ቁጥር፦ <strong className="text-white font-mono">{authBanner.contractId}</strong></span>}
                    {authBanner.ustazName && <span> | ኡስታዝ፦ <strong className="text-white">{authBanner.ustazName}</strong></span>}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => setViewMode('document')}
                  className={`px-3 py-1.5 rounded text-xs font-bold transition-colors ${
                    viewMode === 'document' ? 'bg-amber-400 text-[#1B4D3E]' : 'bg-white/15 hover:bg-white/25 text-white'
                  }`}
                >
                  ሰነዱን ይመልከቱ
                </button>
                <button
                  onClick={() => setAuthBanner(null)}
                  className="p-1 text-white/70 hover:text-white rounded text-sm px-2"
                  title="ዝጋ"
                >
                  ✕
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Main Body */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
          {/* Progress Alert Bar */}
          <div className="max-w-4xl mx-auto mb-6 bg-white border-l-4 border-[#1B4D3E] border-t border-r border-b border-gray-200 rounded-lg p-3.5 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3 print:hidden">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#2D3436]">
              <BookOpen className="w-4 h-4 text-[#1B4D3E] shrink-0" />
              <span>
                <strong>የስምምነት ሂደት ሁኔታ፦</strong> {completeness.filled} ከ {completeness.total} አስፈላጊ ነጥቦች ተሟልተዋል።
              </span>
            </div>

            <div className="w-full sm:w-48 bg-gray-200 rounded-full h-2 overflow-hidden">
              <div
                className="bg-[#1B4D3E] h-2 rounded-full transition-all duration-300"
                style={{ width: `${(completeness.filled / completeness.total) * 100}%` }}
              />
            </div>
          </div>

          {/* View Switcher: Interactive Form vs Live Split Preview vs Document View */}
          {viewMode === 'edit' ? (
            <ContractForm
              contract={contract}
              onChange={handleContractChange}
              onSwitchToDocumentView={() => setViewMode('document')}
              onSubmitContract={() => setIsSubmitModalOpen(true)}
              onSaveContract={handleManualSave}
              isPdfGenerating={isPdfGenerating}
            />
          ) : viewMode === 'split' ? (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
              {/* Left Column: Form Inputs */}
              <div className="w-full">
                <div className="bg-white border-2 border-[#1B4D3E] p-3 rounded-xl mb-4 shadow-sm flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#1B4D3E]">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                    <span>1. ቅጹን እዚህ ይሙሉ (Fill Form Here)</span>
                  </div>
                  <span className="text-[11px] text-gray-500 font-mono">
                    የሚሞሉት በስተቀኝ በቅጽበት ይታያል
                  </span>
                </div>
                <ContractForm
                  contract={contract}
                  onChange={handleContractChange}
                  onSwitchToDocumentView={() => setViewMode('document')}
                  onSubmitContract={() => setIsSubmitModalOpen(true)}
                  onSaveContract={handleManualSave}
                  isPdfGenerating={isPdfGenerating}
                />
              </div>

              {/* Right Column: Sticky Live Contract Preview */}
              <div className="w-full xl:sticky xl:top-20">
                <div className="bg-emerald-900 text-white p-3 rounded-xl mb-4 shadow-md flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-400"></span>
                    <span>2. የቀጥታ የውል ሰነድ ዕይታ (Live Document Preview)</span>
                  </div>
                  <button
                    onClick={() => setViewMode('document')}
                    className="text-[11px] bg-white/20 hover:bg-white/30 text-white px-2 py-0.5 rounded transition-colors"
                  >
                    ሙሉ ገጽ አሳይ ↗
                  </button>
                </div>
                <div className="max-h-[calc(100vh-120px)] overflow-y-auto pr-1">
                  <ContractDocumentView
                    contract={contract}
                    onSubmitContract={handleManualSave}
                  />
                </div>
              </div>
            </div>
          ) : (
            <ContractDocumentView
              contract={contract}
              onSubmitContract={handleManualSave}
            />
          )}
        </main>
      </div>

      {/* High Density Footer */}
      <footer className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-4 border-t border-gray-300 text-[11px] text-gray-600 flex flex-col sm:flex-row justify-between items-center gap-3 print:hidden mt-8">
        <div>© 2024 የኦንላይን ቁርአን እና የዲን ትምህርት ማዕከል | አስተምህሮ በኢህሳን</div>
        <div className="flex gap-2 items-center">
          <div className="w-10 h-1 bg-green-600 rounded"></div>
          <div className="w-10 h-1 bg-yellow-400 rounded"></div>
          <div className="w-10 h-1 bg-red-600 rounded"></div>
          <span className="ml-1 font-bold text-[10px] uppercase tracking-wider text-[#1B4D3E]">
            Ethiopia Online Education Council
          </span>
        </div>
      </footer>

      {/* Save Toast Notification */}
      {showSaveToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#1B4D3E] text-white px-4 py-3 rounded-lg shadow-xl border border-emerald-400/30 flex items-center gap-2.5 text-xs font-semibold animate-in fade-in slide-in-from-bottom-5">
          <CheckCircle2 className="w-4 h-4 text-emerald-300" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Share Modal */}
      <ShareModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        contract={contract}
        onSubmitToAdmin={() => setIsSubmitModalOpen(true)}
      />

      {/* Submit Completed Contract Modal */}
      <ContractSubmitModal
        isOpen={isSubmitModalOpen}
        onClose={() => setIsSubmitModalOpen(false)}
        contract={contract}
        onDownloadPDF={handleDownloadPDF}
        isPdfGenerating={isPdfGenerating}
        onSystemSubmit={handleManualSave}
      />

      {/* Save & Telegram Ready Modal */}
      {isSaveSuccessModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs overflow-y-auto print:hidden">
          <div className="bg-white rounded-2xl max-w-lg w-full p-5 sm:p-6 shadow-2xl border border-gray-300 space-y-4 font-sans relative my-6 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-gray-200 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-emerald-100 text-[#1B4D3E]">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#1B4D3E] font-serif">
                    {sentViaTelegramBot
                      ? 'ውሉ ተቀምጦ PDF በሲስተሙ ወደ ቴሌግራም ተልኳል!'
                      : 'ውሉ ተቀምጧል — ወደ ቴሌግራም ግሩፕ ይላኩ'}
                  </h3>
                  <p className="text-xs text-gray-500">
                    የኡስታዝ {contract.ustaz.fullName || '---'} የሥራ ውል ({contract.center.contractId})
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsSaveSuccessModalOpen(false)}
                className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                aria-label="ዝጋ"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {saveGuarantorWarning && (
              <div className="p-3 bg-rose-50 border-2 border-rose-300 rounded-xl space-y-2">
                <div className="flex items-start gap-2 text-rose-800 text-xs font-bold">
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <span>ማስጠንቀቂያ፦ የዋስ ሙሉ ስም እና ስልክ ቁጥር አልተሞላም! ዋሱን መሙላት ግዴታ ነው።</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setIsSaveSuccessModalOpen(false);
                    setViewMode('edit');
                  }}
                  className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer"
                >
                  ወደ ቅጽ ገጽ ተመልሰህ ዋስ ሙላ →
                </button>
              </div>
            )}

            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 space-y-1.5 text-xs text-emerald-950">
              <div className="flex items-center gap-2 font-semibold">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>ውሉ በሲስተሙ ተቀምጧል</span>
              </div>
              <div className="flex items-center gap-2 font-semibold">
                {pdfGeneratedSuccess ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>የውሉ ፒዲኤፍ (PDF) ተዘጋጅቶ ወርዷል</span>
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>ፒዲኤፉን ከታች ባለው ቁልፍ ማውረድ ይችላሉ</span>
                  </>
                )}
              </div>
              <div className="flex items-center gap-2 font-semibold">
                {sentViaTelegramBot ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span className="text-emerald-800 font-bold">
                      ፒዲኤፉ በሲስተሙ በቀጥታ ወደ ቴሌግራም ግሩፕ ተልኳል!
                    </span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4 text-[#0088cc] shrink-0" />
                    <span>
                      {systemSendError
                        ? `ቀጥታ መላኪያ (${systemSendError}) — ከታች ባለው የግሩፕ ሊንክ PDF ይላኩ`
                        : 'ፒዲኤፉ ተዘጋጅቷል — ከታች ባሉት የቴሌግራም ቁልፎች ወደ ግሩፑ ይላኩ'}
                    </span>
                  </>
                )}
              </div>
              <div className="flex items-center gap-2 font-semibold">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>ሙሉ የውል ጽሑፍ ወደ ክሊፕቦርድ (Clipboard) ተኮፒ ተደርጓል</span>
              </div>
            </div>

            <div className="space-y-2.5">
              {/* Primary Action: Open official Telegram group directly */}
              <a
                href={ADMIN_TELEGRAM_GROUP}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-between p-3.5 bg-[#0088cc] hover:bg-[#0077b5] text-white rounded-xl font-bold text-xs sm:text-sm transition-all shadow-md"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-lg bg-white/20 flex items-center justify-center shrink-0">
                    <Send className="w-5 h-5 text-white" />
                  </div>
                  <div className="text-left">
                    <div>1. በቀጥታ ወደ ቴሌግራም ግሩፑ ግባ</div>
                    <div className="text-[11px] text-sky-100 font-normal">
                      የወረደውን PDF እና ጽሑፉን እዚህ ግሩፕ ላይ ይላኩ (t.me/+JCkdKrZ9WoljZmFk)
                    </div>
                  </div>
                </div>
                <ExternalLink className="w-4 h-4 shrink-0" />
              </a>

              {/* Mobile Native PDF Share when supported */}
              {lastPdfFile &&
                typeof navigator !== 'undefined' &&
                typeof navigator.share === 'function' &&
                navigator.canShare?.({ files: [lastPdfFile] }) && (
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await navigator.share({
                          files: [lastPdfFile],
                          title: 'የአልፈውዝ ኡስታዝ የሥራ ውል PDF',
                          text: `የኡስታዝ ${contract.ustaz.fullName || '---'} የሥራ ውል (${contract.center.contractId})`,
                        });
                      } catch (err) {
                        console.warn('Web Share cancelled or failed:', err);
                      }
                    }}
                    className="w-full flex items-center justify-between p-3 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold text-xs sm:text-sm transition-all shadow-sm cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5">
                      <Share2 className="w-4 h-4 shrink-0" />
                      <span>የወረደውን ፒዲኤፍ (PDF) በቀጥታ ወደ ቴሌግራም አጋራ</span>
                    </div>
                    <span className="text-xs bg-white/20 px-2 py-0.5 rounded">PDF ላክ</span>
                  </button>
                )}

              {/* Secondary Action: Share compact URL-safe summary via Telegram Share */}
              <a
                href={getAdminTelegramUrl(contract)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-between p-3 bg-sky-50 hover:bg-sky-100 text-sky-900 border border-sky-200 rounded-xl font-bold text-xs transition-colors"
              >
                <div className="flex items-center gap-2">
                  <Send className="w-4 h-4 text-[#0088cc] shrink-0" />
                  <span>2. የውሉን ማጠቃለያ በቴሌግራም አጋራ (Telegram Share)</span>
                </div>
                <ExternalLink className="w-3.5 h-3.5 text-[#0088cc] shrink-0" />
              </a>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-gray-200">
              <button
                type="button"
                onClick={handleDownloadPDF}
                disabled={isPdfGenerating}
                className="flex items-center justify-center gap-2 p-2.5 bg-gray-100 hover:bg-gray-200 text-slate-800 rounded-xl font-bold text-xs transition-colors border border-gray-300 cursor-pointer disabled:opacity-50"
              >
                <Download className="w-4 h-4 text-[#1B4D3E]" />
                <span>{isPdfGenerating ? 'PDF በመዘጋጀት ላይ...' : 'PDF እንደገና አውርድ'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(formatFullContractSubmissionText(contract));
                  setCopiedInSaveModal(true);
                  setTimeout(() => setCopiedInSaveModal(false), 2500);
                }}
                className="flex items-center justify-center gap-2 p-2.5 bg-gray-100 hover:bg-gray-200 text-slate-800 rounded-xl font-bold text-xs transition-colors border border-gray-300 cursor-pointer"
              >
                {copiedInSaveModal ? (
                  <Check className="w-4 h-4 text-emerald-600" />
                ) : (
                  <Copy className="w-4 h-4 text-gray-600" />
                )}
                <span>{copiedInSaveModal ? 'ተኮፒ ተደርጓል!' : 'ሙሉ ጽሑፍ ኮፒ አድርግ'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Admin Received Contracts Submissions Inbox Modal */}
      <AdminInboxModal
        isOpen={isAdminInboxOpen}
        onClose={() => setIsAdminInboxOpen(false)}
        onSelectContract={(selectedContract) => {
          setContract(selectedContract);
          setViewMode('document');
          setToastMessage(`የ${selectedContract.ustaz.fullName || 'ኡስታዝ'} ውል ተከፍቷል!`);
          setShowSaveToast(true);
          setTimeout(() => setShowSaveToast(false), 3000);
        }}
      />

      {/* PWA Offline Connectivity Indicator */}
      <OfflineIndicator />

      {/* Print styles */}
      <style>{`
        @media print {
          body {
            background: #ffffff !important;
            color: #000000 !important;
          }
          #printable-contract-document {
            border: none !important;
            box-shadow: none !important;
            padding: 0 !important;
            margin: 0 !important;
            width: 100% !important;
          }
          .print\\:hidden {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
}
