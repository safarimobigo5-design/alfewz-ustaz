import React, { useState, useEffect } from 'react';
import {
  User,
  Building,
  CheckCircle,
  XCircle,
  FileText,
  ShieldCheck,
  Calendar,
  BookOpen,
  Award,
  AlertCircle,
  Briefcase,
  Check,
  Send,
  Mail,
  MessageSquare,
  QrCode,
  ExternalLink,
  Save,
  Lock,
  AlertTriangle,
  Phone,
  CheckCircle2,
} from 'lucide-react';
import QRCode from 'qrcode';
import { ContractData, SectionAgreements } from '../types';
import { SignaturePad } from './SignaturePad';
import { SalaryCalculatorWidget } from './SalaryCalculatorWidget';
import { SalarySummaryStats } from './SalarySummaryStats';
import alfewzLogo from '../assets/images/alfewz_logo_1786540686384.jpg';
import alfewzStampSeal from '../assets/images/alfewz_stamp_seal_1786541181448.jpg';
import {
  ADMIN_EMAIL,
  ADMIN_PHONE_DISPLAY,
  getAdminMailtoUrl,
  getAdminWhatsAppUrl,
  getAdminTelegramUrl,
  getVerificationUrl,
  recordContractSubmission,
  validateContractForSubmission,
} from '../utils/contractSubmission';

interface ContractFormProps {
  contract: ContractData;
  onChange: (updated: ContractData) => void;
  onSwitchToDocumentView: () => void;
  onSubmitContract?: () => void;
  onSaveContract?: () => void;
  isPdfGenerating?: boolean;
}

export const ContractForm: React.FC<ContractFormProps> = ({
  contract,
  onChange,
  onSwitchToDocumentView,
  onSubmitContract,
  onSaveContract,
  isPdfGenerating = false,
}) => {
  const { center, ustaz, guarantor, agreements, calculation, finalConfirmation } = contract;
  const validation = validateContractForSubmission(contract);

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string>('');
  const [submissionFeedback, setSubmissionFeedback] = useState<string | null>(null);

  const verificationUrl = getVerificationUrl(contract);

  useEffect(() => {
    QRCode.toDataURL(verificationUrl, {
      width: 280,
      margin: 1,
      color: {
        dark: '#000000',
        light: '#ffffff',
      },
      errorCorrectionLevel: 'H',
    })
      .then((url) => setQrCodeDataUrl(url))
      .catch((err) => console.error('Failed to generate form QR code:', err));
  }, [verificationUrl]);

  const handleDirectWhatsApp = () => {
    if (!validation.isValid) return;
    recordContractSubmission(contract);
    setSubmissionFeedback('ውሉ ወደ አስተዳዳሪው ዋትስአፕ (0930319762) እየተላከ ነው...');
    setTimeout(() => setSubmissionFeedback(null), 4000);
  };

  const handleDirectEmail = () => {
    if (!validation.isValid) return;
    recordContractSubmission(contract);
    setSubmissionFeedback('ውሉ ወደ አስተዳዳሪው ኢሜይል (abuanes0935@gmail.com) እየተላከ ነው...');
    setTimeout(() => setSubmissionFeedback(null), 4000);
    window.location.href = getAdminMailtoUrl(contract);
  };

  const handleDirectTelegram = () => {
    if (!validation.isValid) return;
    recordContractSubmission(contract);
    setSubmissionFeedback('ውሉ ወደ ቴሌግራም ግሩፕ (t.me/+JCkdKrZ9WoljZmFk) እየተላከ ነው...');
    setTimeout(() => setSubmissionFeedback(null), 4000);
  };

  // Helper to toggle agreement on a specific section
  const handleAgreementToggle = (key: keyof SectionAgreements, value: boolean) => {
    onChange({
      ...contract,
      agreements: {
        ...agreements,
        [key]: value,
      },
    });
  };

  // Helper to render Agreement Checkbox Radio Buttons for a Section
  const renderAgreementChoice = (
    key: keyof SectionAgreements,
    sectionTitleAmharic: string
  ) => {
    const isAgreed = agreements[key];
    return (
      <div className="mt-3 pt-2.5 border-t border-gray-200 flex flex-wrap items-center justify-between gap-3 bg-[#E6F0ED] p-2.5 rounded text-xs">
        <span className="font-bold text-[#1B4D3E] flex items-center gap-1.5">
          {isAgreed ? (
            <CheckCircle className="w-4 h-4 text-[#1B4D3E] shrink-0" />
          ) : (
            <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
          )}
          {sectionTitleAmharic} - የስምምነት ውሳኔዎ፦
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleAgreementToggle(key, true)}
            className={`cursor-pointer flex items-center gap-1.5 px-3 py-1 rounded text-xs font-bold transition-all border ${
              isAgreed
                ? 'bg-[#1B4D3E] text-white border-[#1B4D3E] shadow-2xs'
                : 'bg-white text-[#2D3436] border-gray-300 hover:border-[#1B4D3E]'
            }`}
          >
            <div
              className={`w-3.5 h-3.5 rounded-2xs border flex items-center justify-center ${
                isAgreed ? 'bg-white text-[#1B4D3E]' : 'border-gray-400 bg-white'
              }`}
            >
              {isAgreed && <Check className="w-3 h-3 stroke-[3]" />}
            </div>
            እስማማለሁ
          </button>

          <button
            type="button"
            onClick={() => handleAgreementToggle(key, false)}
            className={`cursor-pointer flex items-center gap-1.5 px-3 py-1 rounded text-xs font-bold transition-all border ${
              !isAgreed
                ? 'bg-rose-600 text-white border-rose-600 shadow-2xs'
                : 'bg-white text-[#2D3436] border-gray-300 hover:border-rose-400'
            }`}
          >
            <div
              className={`w-3.5 h-3.5 rounded-2xs border flex items-center justify-center ${
                !isAgreed ? 'bg-white text-rose-600' : 'border-gray-400 bg-white'
              }`}
            >
              {!isAgreed && <XCircle className="w-3 h-3 stroke-[3]" />}
            </div>
            አልስማማም
          </button>
        </div>
      </div>
    );
  };

  const profileName = `${ustaz.fullName.trim()} ${ustaz.fatherName.trim()}`.trim();
  const hasProfileName = Boolean(ustaz.fullName.trim());
  const hasProfilePhone = Boolean(ustaz.phone.trim());
  const hasProfileStartDate = Boolean(center.startDate.trim());
  const profileFilledCount = [hasProfileName, hasProfilePhone, hasProfileStartDate].filter(Boolean).length;
  const isProfileReady = profileFilledCount === 3;

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12 font-sans">
      {/* TEACHER PROFILE SUMMARY CARD (Live Feedback) */}
      <div
        className={`rounded-xl p-4 sm:p-5 shadow-sm border-2 transition-all duration-300 ${
          isProfileReady
            ? 'bg-gradient-to-r from-[#E6F0ED] via-white to-emerald-50 border-[#1B4D3E]'
            : profileFilledCount > 0
              ? 'bg-gradient-to-r from-amber-50/70 via-white to-emerald-50/40 border-amber-400'
              : 'bg-white border-gray-300'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border-b border-gray-200/80 pb-3 mb-3.5">
          <div className="flex items-center gap-2.5">
            <div
              className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                isProfileReady
                  ? 'bg-[#1B4D3E] text-white'
                  : 'bg-[#E6F0ED] text-[#1B4D3E] border border-[#1B4D3E]/20'
              }`}
            >
              <User className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-[#1B4D3E] font-serif flex items-center gap-2">
                <span>የመምህሩ መገለጫ (Teacher Profile)</span>
                <span className="text-[10px] font-mono bg-white/90 text-[#1B4D3E] border border-[#1B4D3E]/25 px-2 py-0.5 rounded">
                  {center.contractId || '---'}
                </span>
              </h3>
              <p className="text-[11px] text-gray-500">
                ከታች ቅጹን ሲሞሉ የኡስታዙ ዋና መረጃ እዚህ ላይ በቅጽበት ይታያል
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span
              className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full border transition-all ${
                isProfileReady
                  ? 'bg-[#1B4D3E] text-white border-[#1B4D3E]'
                  : profileFilledCount > 0
                    ? 'bg-amber-100 text-amber-900 border-amber-300'
                    : 'bg-gray-100 text-gray-600 border-gray-300'
              }`}
            >
              {isProfileReady ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
                  <span>✓ መረጃው ተሟልቷል (3/3)</span>
                </>
              ) : (
                <>
                  <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                  <span>በመሞላት ላይ ({profileFilledCount}/3)</span>
                </>
              )}
            </span>
            {!isProfileReady && (
              <button
                type="button"
                onClick={() => scrollToSection('section-ustaz')}
                className="text-[11px] font-bold text-[#1B4D3E] bg-[#E6F0ED] hover:bg-[#d5e7e0] border border-[#1B4D3E]/30 px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
              >
                ሙላ ↓
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Teacher Name */}
          <div
            className={`rounded-lg p-3 border transition-all ${
              hasProfileName
                ? 'bg-white border-emerald-300 shadow-2xs'
                : 'bg-gray-50/80 border-dashed border-gray-300'
            }`}
          >
            <div className="flex items-center justify-between text-[11px] text-gray-500 font-semibold mb-1">
              <span className="flex items-center gap-1">
                <User className="w-3.5 h-3.5 text-[#1B4D3E]" />
                የኡስታዝ ስም (Name)
              </span>
              {hasProfileName && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
            </div>
            <div
              className={`text-xs sm:text-sm font-bold truncate ${
                hasProfileName ? 'text-[#1B4D3E]' : 'text-gray-400 italic font-normal'
              }`}
            >
              {hasProfileName ? profileName : 'ገና አልተሞላም...'}
            </div>
          </div>

          {/* Teacher Phone */}
          <div
            className={`rounded-lg p-3 border transition-all ${
              hasProfilePhone
                ? 'bg-white border-emerald-300 shadow-2xs'
                : 'bg-gray-50/80 border-dashed border-gray-300'
            }`}
          >
            <div className="flex items-center justify-between text-[11px] text-gray-500 font-semibold mb-1">
              <span className="flex items-center gap-1">
                <Phone className="w-3.5 h-3.5 text-[#1B4D3E]" />
                ስልክ ቁጥር (Phone)
              </span>
              {hasProfilePhone && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
            </div>
            <div
              className={`text-xs sm:text-sm font-bold font-mono truncate ${
                hasProfilePhone ? 'text-[#1B4D3E]' : 'text-gray-400 italic font-normal font-sans'
              }`}
            >
              {hasProfilePhone ? ustaz.phone : 'ገና አልተሞላም...'}
            </div>
          </div>

          {/* Start Date */}
          <div
            className={`rounded-lg p-3 border transition-all ${
              hasProfileStartDate
                ? 'bg-white border-emerald-300 shadow-2xs'
                : 'bg-gray-50/80 border-dashed border-gray-300'
            }`}
          >
            <div className="flex items-center justify-between text-[11px] text-gray-500 font-semibold mb-1">
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-[#1B4D3E]" />
                የሥራ መጀመሪያ ቀን (Start Date)
              </span>
              {hasProfileStartDate && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
            </div>
            <div
              className={`text-xs sm:text-sm font-bold font-mono truncate ${
                hasProfileStartDate ? 'text-[#1B4D3E]' : 'text-gray-400 italic font-normal font-sans'
              }`}
            >
              {hasProfileStartDate ? center.startDate : 'ገና አልተሞላም...'}
            </div>
          </div>
        </div>
      </div>

      {/* Document Top Header Details */}
      <div className="bg-white rounded-lg p-5 sm:p-6 shadow-sm border border-gray-300 space-y-4">
        <div className="text-center border-b border-gray-200 pb-4 flex flex-col items-center">
          <img
            src={alfewzLogo}
            alt="አልፈውዝ የቁርኣን ማዕከል Logo"
            className="h-16 sm:h-20 object-contain rounded-full border border-[#1B4D3E]/30 p-1 bg-white mb-2 shadow-2xs"
            referrerPolicy="no-referrer"
          />
          <div className="inline-flex items-center gap-1.5 bg-[#E6F0ED] text-[#1B4D3E] text-xs font-bold px-2.5 py-1 rounded border border-[#1B4D3E]/20 mb-2">
            <BookOpen className="w-3.5 h-3.5 text-[#1B4D3E]" />
            አልፈውዝ የቁርኣን ማዕከል (ALFEWZ QUREAN CENTER)
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[#2D3436] leading-tight font-serif">
            የኦንላይን ቁርአን እና የዲን ትምህርት ኡስታዞች የሥራ ውል እና የስምምነት ቅጽ
          </h2>
          <p className="text-xs text-gray-500 mt-1">
            እባክዎን ከታች ያሉትን ክፍሎች በጥንቃቄ ይሙሉ እና የስምምነት ምርጫዎችዎን ይምረጡ።
          </p>
        </div>

        {/* Center & Contract Meta Fields */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">
              የማዕከሉ ስም
            </label>
            <div className="relative">
              <input
                type="text"
                value={center.name}
                onChange={(e) =>
                  onChange({
                    ...contract,
                    center: { ...center, name: e.target.value },
                  })
                }
                placeholder="የማዕከሉ ስም"
                className="w-full px-2.5 py-1.5 bg-gray-50 border border-gray-300 rounded text-xs font-medium text-[#2D3436] focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-[#1B4D3E] focus:border-[#1B4D3E]"
              />
              <Building className="w-3.5 h-3.5 text-gray-400 absolute right-2.5 top-2 pointer-events-none" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">
              የውል መለያ ቁጥር
            </label>
            <input
              type="text"
              value={center.contractId}
              onChange={(e) =>
                onChange({
                  ...contract,
                  center: { ...center, contractId: e.target.value },
                })
              }
              placeholder="የውል መለያ ቁጥር"
              className="w-full px-2.5 py-1.5 bg-gray-50 border border-gray-300 rounded text-xs font-medium text-[#2D3436] font-mono focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-[#1B4D3E] focus:border-[#1B4D3E]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">
              የውል መጀመሪያ ቀን
            </label>
            <div className="relative">
              <input
                type="text"
                value={center.startDate}
                onChange={(e) =>
                  onChange({
                    ...contract,
                    center: { ...center, startDate: e.target.value },
                  })
                }
                placeholder="ቀን/ወር/ዓመት"
                className="w-full px-2.5 py-1.5 bg-gray-50 border border-gray-300 rounded text-xs font-medium text-[#2D3436] font-mono focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-[#1B4D3E] focus:border-[#1B4D3E]"
              />
              <Calendar className="w-3.5 h-3.5 text-gray-400 absolute right-2.5 top-2 pointer-events-none" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">
              የውል ጊዜ
            </label>
            <input
              type="text"
              value={center.duration}
              onChange={(e) =>
                onChange({
                  ...contract,
                  center: { ...center, duration: e.target.value },
                })
              }
              placeholder="የውል ጊዜ"
              className="w-full px-2.5 py-1.5 bg-gray-50 border border-gray-300 rounded text-xs font-medium text-[#2D3436] focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-[#1B4D3E] focus:border-[#1B4D3E]"
            />
          </div>
        </div>
      </div>

      {/* SUMMARY STATISTICS SECTION: PROJECTED MONTHLY SALARY & INCOME */}
      <SalarySummaryStats
        calculation={calculation}
        onChange={(updatedCalc) => onChange({ ...contract, calculation: updatedCalc })}
      />

      {/* SECTION 1: USTAZ INFORMATION */}
      <section id="section-ustaz" className="bg-white rounded-lg p-5 sm:p-6 shadow-sm border border-gray-300 space-y-5">
        <div className="flex items-center gap-2.5 border-b border-gray-200 pb-3">
          <div className="w-7 h-7 rounded bg-[#E6F0ED] text-[#1B4D3E] flex items-center justify-center font-bold text-xs font-mono border border-[#1B4D3E]/20">
            1
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#1B4D3E] font-serif">
              ክፍል 1፡ የኡስታዙ መረጃ (Section 1: Ustaz Profile)
            </h3>
            <p className="text-xs text-gray-500">የኡስታዙን ሙሉ አድራሻ እና የግል መረጃዎች እዚህ ይሙሉ</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">
              1. ሙሉ ስም <span className="text-rose-600">*</span>
            </label>
            <input
              type="text"
              value={ustaz.fullName}
              onChange={(e) =>
                onChange({
                  ...contract,
                  ustaz: { ...ustaz, fullName: e.target.value },
                })
              }
              placeholder="ሙሉ ስምዎ"
              className="w-full px-2.5 py-1.5 bg-gray-50 border border-gray-300 rounded text-xs font-medium text-[#2D3436] focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-[#1B4D3E] focus:border-[#1B4D3E]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">
              2. የአባት ስም <span className="text-rose-600">*</span>
            </label>
            <input
              type="text"
              value={ustaz.fatherName}
              onChange={(e) =>
                onChange({
                  ...contract,
                  ustaz: { ...ustaz, fatherName: e.target.value },
                })
              }
              placeholder="የአባት ስም"
              className="w-full px-2.5 py-1.5 bg-gray-50 border border-gray-300 rounded text-xs font-medium text-[#2D3436] focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-[#1B4D3E] focus:border-[#1B4D3E]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              3. ስልክ ቁጥር <span className="text-rose-500">*</span>
            </label>
            <input
              type="tel"
              value={ustaz.phone}
              onChange={(e) =>
                onChange({
                  ...contract,
                  ustaz: { ...ustaz, phone: e.target.value },
                })
              }
              placeholder="09... / +251..."
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-800 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              4. የመታወቂያ / ፓስፖርት ቁጥር
            </label>
            <input
              type="text"
              value={ustaz.idPassportNumber}
              onChange={(e) =>
                onChange({
                  ...contract,
                  ustaz: { ...ustaz, idPassportNumber: e.target.value },
                })
              }
              placeholder="መታወቂያ/ፓስፖርት ቁጥር"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-800 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              5. ቴሌግራም ቁጥር / Username
            </label>
            <input
              type="text"
              value={ustaz.telegramUsername}
              onChange={(e) =>
                onChange({
                  ...contract,
                  ustaz: { ...ustaz, telegramUsername: e.target.value },
                })
              }
              placeholder="@username / 09..."
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-800 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              6. ዋትስአፕ ቁጥር
            </label>
            <input
              type="tel"
              value={ustaz.whatsappNumber}
              onChange={(e) =>
                onChange({
                  ...contract,
                  ustaz: { ...ustaz, whatsappNumber: e.target.value },
                })
              }
              placeholder="+251..."
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-800 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="sm:col-span-2 lg:col-span-1">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              7. የሚኖሩበት ከተማ
            </label>
            <input
              type="text"
              value={ustaz.city}
              onChange={(e) =>
                onChange({
                  ...contract,
                  ustaz: { ...ustaz, city: e.target.value },
                })
              }
              placeholder="አዲስ አበባ / ሀዋሳ / ድሬዳዋ..."
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-800 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        </div>

        {/* Subjects Checkboxes */}
        <div className="pt-2">
          <label className="block text-xs font-semibold text-slate-800 mb-3">
            8. የሚያስተምሩት የትምህርት ዘርፍ (Teaching Subjects)
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {[
              { id: 'quranReading', label: 'ቁርአን ንባብ' },
              { id: 'tajweed', label: 'ተጅዊድ' },
              { id: 'hifz', label: 'ሒፍዝ' },
              { id: 'qaidaNoorania', label: 'ቃዒደቱ ኑራኒያ' },
              { id: 'islamicEducation', label: 'የእስልምና ትምህርት' },
            ].map((subject) => {
              const key = subject.id as keyof typeof ustaz.subjects;
              const isChecked = Boolean(ustaz.subjects[key]);
              return (
                <label
                  key={subject.id}
                  className={`flex items-center gap-2.5 p-3 rounded-xl border cursor-pointer transition-all ${
                    isChecked
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-950 font-semibold shadow-2xs'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={(e) =>
                      onChange({
                        ...contract,
                        ustaz: {
                          ...ustaz,
                          subjects: {
                            ...ustaz.subjects,
                            [key]: e.target.checked,
                          },
                        },
                      })
                    }
                    className="w-4 h-4 text-emerald-600 rounded-xs focus:ring-emerald-500 border-slate-300"
                  />
                  <span className="text-xs">{subject.label}</span>
                </label>
              );
            })}
          </div>

          <div className="mt-3">
            <label className="block text-xs text-slate-600 mb-1">ሌላ የትምህርት ዘርፍ ካለ፦</label>
            <input
              type="text"
              value={ustaz.subjects.other}
              onChange={(e) =>
                onChange({
                  ...contract,
                  ustaz: {
                    ...ustaz,
                    subjects: { ...ustaz.subjects, other: e.target.value },
                  },
                })
              }
              placeholder="ሌላ የሚያስተምሩት ትምህርት..."
              className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        </div>
      </section>

      {/* SECTION 2: PURPOSE OF CONTRACT */}
      <section className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-emerald-100 space-y-4">
        <div className="flex items-center gap-3 border-b border-emerald-100 pb-4">
          <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-sm">
            2
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900">
              ክፍል 2፡ የውሉ ዓላማ (Purpose of Contract)
            </h3>
            <p className="text-xs text-slate-500">የስምምነቱ ዋና ዓላማ እና መርህ</p>
          </div>
        </div>

        <div className="bg-emerald-50/50 border border-emerald-200/60 rounded-xl p-4 text-xs sm:text-sm text-slate-800 leading-relaxed space-y-2">
          <p>
            ይህ ውል በማዕከሉ እና በኡስታዙ መካከል የኦንላይን ትምህርት አገልግሎትን በሙያዊ፣ በሥነ-ምግባራዊ እና በተጠያቂነት ለማካሄድ የሚደረግ የጋራ ስምምነት ነው።
          </p>
          <p className="font-semibold text-emerald-900 pt-1">
            ኡስታዙ የተማሪዎችን ትምህርት፣ ጊዜ፣ መረጃ እና የማዕከሉን ስም በኃላፊነት ለመጠበቅ እስማማለሁ።
          </p>
        </div>
      </section>

      {/* SECTION 3: PRIMARY OBLIGATIONS OF USTAZ */}
      <section className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-emerald-100 space-y-4">
        <div className="flex items-center gap-3 border-b border-emerald-100 pb-4">
          <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-sm">
            3
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900">
              ክፍል 3፡ የኡስታዙ ዋና ግዴታዎች (Ustaz Obligations)
            </h3>
            <p className="text-xs text-slate-500">ኡስታዙ የሚያከብራቸው 9 ዋና ዋና የሥራ ግዴታዎች</p>
          </div>
        </div>

        <div className="space-y-2.5 text-xs sm:text-sm text-slate-700">
          {[
            '1. ተማሪዎችን በተመደበለት ሰዓት ማስተማር አለበት።',
            '2. የትምህርት ሰዓትን ማክበር አለበት።',
            '3. የZoom/Google Meet/ሌላ የትምህርት ሊንክ በተወሰነው ሰዓት ማቅረብ አለበት።',
            '4. በትምህርት ጊዜ ተማሪውን በትክክል መከታተል አለበት።',
            '5. የተማሪውን የትምህርት ሂደት በየጊዜው መመዝገብ አለበት።',
            '6. ተማሪ ካልገባ፣ ከዘገየ ወይም ችግር ካለ ለማዕከሉ ማሳወቅ አለበት።',
            '7. ያለማዕከሉ ፈቃድ ተማሪን ከማዕከሉ ውጭ በግል ማስተማር አይችልም።',
            '8. የተማሪዎችን የግል መረጃ ለሌላ ሰው መስጠት አይችልም።',
          ].map((item, idx) => (
            <div
              key={idx}
              className="flex items-start gap-2.5 p-2.5 rounded-lg bg-slate-50/70 border border-slate-100 hover:bg-emerald-50/30 transition-colors"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-600 mt-1.5 shrink-0" />
              <span>{item}</span>
            </div>
          ))}
        </div>

        {renderAgreementChoice('section3_obligations', 'ክፍል 3')}
      </section>

      {/* SECTION 4: STUDENT COUNT */}
      <section className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-emerald-100 space-y-4">
        <div className="flex items-center gap-3 border-b border-emerald-100 pb-4">
          <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-sm">
            4
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900">
              ክፍል 4፡ የተማሪ ብዛት (Student Count Standard)
            </h3>
            <p className="text-xs text-slate-500">የተማሪዎች ምደባ አደረጃጀት</p>
          </div>
        </div>

        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs sm:text-sm text-slate-800 leading-relaxed space-y-2">
          <p>ኡስታዙ በማዕከሉ የተመደበለትን የተማሪ ብዛት በተገቢው ጥራት ማስተማር ይገባዋል።</p>
          <p className="font-semibold text-emerald-900">
            በመጀመሪያ የሚመደበው የተማሪ ብዛት ከ5 ተማሪዎች በታች እንዳይሆን የሚለው የማዕከሉ የሥራ አደረጃጀት መርህ ነው። ይህ በተማሪ ምደባ እና በማዕከሉ አቅም መሠረት ሊለያይ ይችላል። ሆኖም ከ5 በታች ማስተማር አይፈቀድም።
          </p>
        </div>

        {renderAgreementChoice('section4_studentCount', 'ክፍል 4')}
      </section>

      {/* SECTION 5 & 6: SALARY SYSTEM & DEPOSIT (WITH INTERACTIVE CALCULATOR) */}
      <section className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-emerald-100 space-y-6">
        <div className="flex items-center gap-3 border-b border-emerald-100 pb-4">
          <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-sm">
            5 & 6
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900">
              ክፍል 5 እና ክፍል 6፡ የክፍያ፣ የደመወዝ እና የማስያዣ ስርዓት
            </h3>
            <p className="text-xs text-slate-500">የኡስታዝ ወርሃዊ ክፍያ፣ የትምህርት ቀናት እና የማስያዣ ደንቦች</p>
          </div>
        </div>

        <div className="space-y-4 text-xs sm:text-sm text-slate-800">
          <div className="bg-slate-50 p-4 rounded-xl space-y-2 border border-slate-200">
            <h4 className="font-bold text-emerald-950 text-sm">5.1 የኡስታዝ ወርሃዊ ክፍያ</h4>
            <p>
              አንድ ተማሪ በሳምንት 5 ቀን፣ በቀን 30 ደቂቃ ሲማር፣ የኡስታዙ ወርሃዊ የትምህርት ክፍያ 900 ብር ነው።
            </p>
            <p className="text-xs text-slate-600">
              የኡስታዙ የሚከፈለው ገንዘብ በማዕከሉ የተወሰነው የደመወዝ/የተማሪ ክፍያ ስሌት መሠረት ይሆናል።
            </p>
          </div>

          <div className="bg-slate-50 p-4 rounded-xl space-y-2 border border-slate-200">
            <h4 className="font-bold text-emerald-950 text-sm">5.2 የትምህርት ቀናት እና የስሌት መመሪያ</h4>
            <p>
              የሚከፈለው ክፍያ ተማሪው በተማረበት እና ኡስታዙ ትምህርቱን በትክክል ባከናወነበት ቀን/ሰዓት መሠረት ይመዘገባል። <span className="font-semibold text-rose-700">(እሁድ እና ጁሙአ ሲቀር)</span>
            </p>
            <div className="p-2.5 bg-emerald-100/60 rounded-lg text-emerald-950 font-bold text-xs inline-block">
              የክፍያ ስሌት፦ የተማሪ ብዛት × በአንድ ተማሪ የሚከፈለው የኡስታዝ ድርሻ = የኡስታዙ ክፍያ
            </div>
          </div>

          <div className="bg-slate-50 p-4 rounded-xl space-y-3 border border-slate-200">
            <h4 className="font-bold text-emerald-950 text-sm">ክፍል 6፡ የመጀመሪያ ወር የደመወዝ ማስያዣ እና የክፍያ ድንጋጌዎች</h4>
            <p className="text-xs text-slate-700 leading-relaxed">
              የመጀመሪያ ወር የኡስታዙ የተጣራ ደመወዝ 80% ይከፈላል።
            </p>
            <p className="text-xs text-slate-700 leading-relaxed">
              ዋስ 2000 ከፍሎ መጀመር ይችላሉ፤ ከወር ደሞዝ ይቀነሳል። ኡስታዙ ውሉን በተስማማበት መንገድ በአግባቡ አጠናቆ ከማዕከሉ ጋር ሲለያይ፣ ተገቢ የሆነው ቀሪው በውሉ መሠረት ይመለስለታል።
            </p>
            <div className="bg-emerald-50 border border-emerald-200/80 rounded-lg p-3 text-xs space-y-1.5 text-slate-800">
              <span className="font-bold text-emerald-900 block">የተማሪዎች ክፍያ እና አቆጣጠር ድንጋጌዎች፦</span>
              <ul className="list-disc list-inside space-y-1 text-slate-700">
                <li>ክፍያ የሚጀምረው ተማሪው ከጀመረበት ቀን እስከ ወሩ መጨረሻ ይሆናል።</li>
                <li>ተማሪው የተማረበት ጊዜ ከ15 ቀን በታች ከሆነ ክፍያው በቀጣይ ወር የሚከፈል ይሆናል።</li>
                <li>ተማሪ ከ4 ቀን በላይ ከጠፋ / ካልተማረ ክፍያ አይታሰብም።</li>
              </ul>
            </div>
            <p className="text-xs text-slate-600 font-medium">
              ከዚህ ውል ጋር የሚጣረስ ማስያዣ/ቅናሽ አይፈጸምም።
            </p>
          </div>
        </div>

        {/* Interactive Salary Widget */}
        <SalaryCalculatorWidget
          calculation={calculation}
          onChange={(updatedCalc) => onChange({ ...contract, calculation: updatedCalc })}
        />

        <div className="space-y-2">
          {renderAgreementChoice('section5_salarySystem', 'ክፍል 5 - የደመወዝ ስርዓት')}
          {renderAgreementChoice('section6_salaryDeposit', 'ክፍል 6 - የደመወዝ ማስያዣ')}
        </div>
      </section>

      {/* SECTION 7: PUNCTUALITY & DELAYS */}
      <section className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-emerald-100 space-y-4">
        <div className="flex items-center gap-3 border-b border-emerald-100 pb-4">
          <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-sm">
            7
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900">
              ክፍል 7፡ የሰዓት አክብሮት እና መዘግየት (Punctuality & Delays)
            </h3>
            <p className="text-xs text-slate-500">የሰዓት አጠቃቀም መመሪያ እና የመዘግየት መዝገብ</p>
          </div>
        </div>

        <div className="text-xs sm:text-sm text-slate-800 space-y-2 leading-relaxed">
          <p>ኡስታዙ በተመደበለት ሰዓት بالمስመር /በኦንላይን ተዘጋጅቶ መገኘት አለበት።</p>
          <p>ያለበቂ ምክንያት መዘግየት ወይም ትምህርት ማሳለፍ የሥራ ግዴታን እንደመጣስ ይቆጠራል።</p>
          <p>
            የመዘግየት ማስተካከያ/ቅጣት ካለ፣ በማዕከሉ የጽሑፍ መመሪያ እና በሚፈቀደው የህግ ማዕቀፍ መሠረት ብቻ ይፈጸማል።
          </p>
        </div>

        {renderAgreementChoice('section7_punctuality', 'ክፍል 7')}
      </section>

      {/* SECTION 8: ABSENCE */}
      <section className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-emerald-100 space-y-4">
        <div className="flex items-center gap-3 border-b border-emerald-100 pb-4">
          <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-sm">
            8
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900">
              ክፍል 8፡ የትምህርት መቅረት (Absence Guidelines)
            </h3>
            <p className="text-xs text-slate-500">የመቅረት እና ቅድመ-ማሳወቅ ደንብ</p>
          </div>
        </div>

        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs sm:text-sm text-slate-800 leading-relaxed space-y-2">
          <p>ኡስታዙ ትምህርት መስጠት ካልቻለ፣ ከተመደበው ጊዜ በፊት ለማዕከሉ ማሳወቅ አለበት።</p>
          <p className="font-semibold text-rose-800">
            ያለፈቃድ ትምህርት መቅረት በተደጋጋሚ ከተፈጸመ የሥራ ስነ-ሥርዓት እርምጃ ይወሰዳል።
          </p>
        </div>

        {renderAgreementChoice('section8_absence', 'ክፍል 8')}
      </section>

      {/* SECTION 9: STUDENT PROTECTION & ETHICS */}
      <section className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-emerald-100 space-y-4">
        <div className="flex items-center gap-3 border-b border-emerald-100 pb-4">
          <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-sm">
            9
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900">
              ክፍል 9፡ የተማሪ ጥበቃ እና ሥነ-ምግባር (Student Protection)
            </h3>
            <p className="text-xs text-slate-500">የተማሪዎች ደህንነት እና ሙያዊ ስነ-ምግባር</p>
          </div>
        </div>

        <div className="space-y-2 text-xs sm:text-sm text-slate-800">
          <p className="font-semibold text-slate-900">ኡስታዙ በተማሪ ላይ፦</p>
          <ul className="list-disc list-inside space-y-1.5 text-slate-700 pl-2">
            <li>አግባብ ያልሆነ የግል ግንኙነት አይመሠርትም።</li>
            <li>የተማሪን ፎቶ፣ ቪዲዮ፣ ስልክ ቁጥር ወይም ሌላ የግል መረጃ ያለፈቃድ አያሰራጭም።</li>
            <li>ከተማሪው ወይም ከወላጅ/አሳዳጊው ጋር የገንዘብ ግንኙነት የማዕከሉን ፈቃድ ሳያገኝ ማድረግ አይፈቀድም።</li>
          </ul>
        </div>

        {renderAgreementChoice('section9_ethics', 'ክፍል 9')}
      </section>

      {/* SECTION 10: CENTER OBLIGATIONS */}
      <section className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-emerald-100 space-y-4">
        <div className="flex items-center gap-3 border-b border-emerald-100 pb-4">
          <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-sm">
            10
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900">
              ክፍል 10፡ የማዕከሉ የሥራ ግዴታዎች (Center Obligations)
            </h3>
            <p className="text-xs text-slate-500">ማዕከሉ የሚያከናውናቸው 5 ዋና ግዴታዎች</p>
          </div>
        </div>

        <div className="space-y-2 text-xs sm:text-sm text-slate-700">
          {[
            '1. ለኡስታዙ የተማሪ ምደባ ያደርጋል።',
            '2. የትምህርት ሰዓትና የሥራ መርሃ-ግብር ያሳውቃል።',
            '3. በውሉ መሠረት የኡስታዙን ክፍያ ይፈጽማል።',
            '4. የተማሪዎችን መረጃ በተገቢው ሁኔታ ይጠብቃል።',
            '5. የሥራ ችግሮችን ከኡስታዙ ጋር በውይይት ለመፍታት ይሞክራል።',
          ].map((item, idx) => (
            <div key={idx} className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
              {item}
            </div>
          ))}
        </div>

        {renderAgreementChoice('section10_centerObligations', 'ክፍል 10')}
      </section>

      {/* SECTION 11: CONFIDENTIALITY */}
      <section className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-emerald-100 space-y-4">
        <div className="flex items-center gap-3 border-b border-emerald-100 pb-4">
          <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-sm">
            11
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900">
              ክፍል 11፡ ሚስጥራዊነት (Confidentiality)
            </h3>
            <p className="text-xs text-slate-500">የመረጃ ደህንነት እና ሚስጥር የመጠበቅ ግዴታ</p>
          </div>
        </div>

        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs sm:text-sm text-slate-800 leading-relaxed space-y-2">
          <p>
            ኡስታዙ በሥራው ምክንያት ያገኘውን የተማሪ፣ የወላጅ፣ የማዕከል እና የሥራ መረጃ ለሶስተኛ ወገን ያለፈቃድ አያስተላልፍም።
          </p>
          <p className="font-medium text-emerald-900">
            ይህ ግዴታ የሥራ ውሉ ከተጠናቀቀ በኋላም በሚመለከተው የህግ ወሰን ውስጥ ይቀጥላል።
          </p>
          <p className="text-xs text-slate-500 pt-2 border-t border-slate-200">
            * ይህ ድንጋጌ በሚመለከተው የህግ ወሰን ውስጥ ብቻ ይተገበራል።
          </p>
        </div>

        {renderAgreementChoice('section11_confidentiality', 'ክፍል 11')}
      </section>

      {/* SECTION 13: GUARANTOR INFORMATION */}
      <section id="section-guarantor" className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border-2 border-amber-300 space-y-6">
        <div className="flex items-center justify-between border-b border-amber-200 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-amber-500 text-emerald-950 flex items-center justify-center font-bold text-sm">
              13
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base sm:text-lg font-bold text-slate-900">
                  ክፍል 13፡ የብር ዋስ / ዋስትና መረጃ (Guarantor Information)
                </h3>
                <span className="text-[11px] font-bold bg-rose-100 text-rose-800 border border-rose-300 px-2 py-0.5 rounded-full">
                  * ሁሉም የዋስ መረጃ የግድ መሞላት አለበት
                </span>
              </div>
              <p className="text-xs text-slate-500">የዋስ ሙሉ መረጃ እና የዋስ ፊርማ ካልተሟላ ሰብሚት ማድረግ አይቻልም</p>
            </div>
          </div>
        </div>

        <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          <span>
            <strong>ማሳሰቢያ፦</strong> የዋስ ሙሉ ስም፣ ስልክ ቁጥር፣ መታወቂያ ቁጥር፣ አድራሻ፣ ግንኙነት እና የዋስ ዲጂታል ፊርማ <strong>በሙሉ የግድ መሞላት አለባቸው</strong>። ካልተሟላ ውሉ ሰብሚት አይሆንም!
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-800 mb-1">
              1. የዋስ ሙሉ ስም <span className="text-rose-600">* (የግድ)</span>
            </label>
            <input
              type="text"
              required
              value={guarantor.fullName}
              onChange={(e) =>
                onChange({
                  ...contract,
                  guarantor: { ...guarantor, fullName: e.target.value },
                })
              }
              placeholder="የዋስ ሙሉ ስም ያስገቡ..."
              className={`w-full px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-800 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-emerald-500 ${
                !guarantor.fullName.trim()
                  ? 'bg-rose-50/70 border-2 border-rose-300 placeholder:text-rose-400'
                  : 'bg-slate-50 border border-slate-200'
              }`}
            />
            {!guarantor.fullName.trim() && (
              <span className="text-[10px] text-rose-600 font-semibold mt-1 block">
                የዋስ ሙሉ ስም አልተሞላም!
              </span>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-800 mb-1">
              2. የዋስ ስልክ ቁጥር <span className="text-rose-600">* (የግድ)</span>
            </label>
            <input
              type="tel"
              required
              value={guarantor.phone}
              onChange={(e) =>
                onChange({
                  ...contract,
                  guarantor: { ...guarantor, phone: e.target.value },
                })
              }
              placeholder="09... / +251..."
              className={`w-full px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-800 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-emerald-500 ${
                !guarantor.phone.trim()
                  ? 'bg-rose-50/70 border-2 border-rose-300 placeholder:text-rose-400'
                  : 'bg-slate-50 border border-slate-200'
              }`}
            />
            {!guarantor.phone.trim() && (
              <span className="text-[10px] text-rose-600 font-semibold mt-1 block">
                የዋስ ስልክ ቁጥር አልተሞላም!
              </span>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-800 mb-1">
              3. የዋስ መታወቂያ ቁጥር <span className="text-rose-600">* (የግድ)</span>
            </label>
            <input
              type="text"
              required
              value={guarantor.idNumber}
              onChange={(e) =>
                onChange({
                  ...contract,
                  guarantor: { ...guarantor, idNumber: e.target.value },
                })
              }
              placeholder="መታወቂያ ቁጥር ያስገቡ..."
              className={`w-full px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-800 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-emerald-500 ${
                !guarantor.idNumber.trim()
                  ? 'bg-rose-50/70 border-2 border-rose-300 placeholder:text-rose-400'
                  : 'bg-slate-50 border border-slate-200'
              }`}
            />
            {!guarantor.idNumber.trim() && (
              <span className="text-[10px] text-rose-600 font-semibold mt-1 block">
                የዋስ መታወቂያ ቁጥር አልተሞላም!
              </span>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-800 mb-1">
              4. የዋስ አድራሻ <span className="text-rose-600">* (የግድ)</span>
            </label>
            <input
              type="text"
              required
              value={guarantor.address}
              onChange={(e) =>
                onChange({
                  ...contract,
                  guarantor: { ...guarantor, address: e.target.value },
                })
              }
              placeholder="ከተማ/ክፍለ ከተማ/ወረዳ"
              className={`w-full px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-800 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-emerald-500 ${
                !guarantor.address.trim()
                  ? 'bg-rose-50/70 border-2 border-rose-300 placeholder:text-rose-400'
                  : 'bg-slate-50 border border-slate-200'
              }`}
            />
            {!guarantor.address.trim() && (
              <span className="text-[10px] text-rose-600 font-semibold mt-1 block">
                የዋስ አድራሻ አልተሞላም!
              </span>
            )}
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-slate-800 mb-1">
              5. ከኡስታዙ ጋር ያለው ግንኙነት <span className="text-rose-600">* (የግድ)</span>
            </label>
            <input
              type="text"
              required
              value={guarantor.relationship}
              onChange={(e) =>
                onChange({
                  ...contract,
                  guarantor: { ...guarantor, relationship: e.target.value },
                })
              }
              placeholder="ለምሳሌ፦ አባት / ወንድም / ዘመድ / ጓደኛ"
              className={`w-full px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-800 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-emerald-500 ${
                !guarantor.relationship.trim()
                  ? 'bg-rose-50/70 border-2 border-rose-300 placeholder:text-rose-400'
                  : 'bg-slate-50 border border-slate-200'
              }`}
            />
            {!guarantor.relationship.trim() && (
              <span className="text-[10px] text-rose-600 font-semibold mt-1 block">
                ከኡስታዙ ጋር ያለው ግንኙነት አልተሞላም!
              </span>
            )}
          </div>
        </div>

        {/* Guarantor Statement & Checkbox */}
        <div className="bg-emerald-50/60 border border-emerald-200 rounded-xl p-4 space-y-3">
          <h4 className="text-xs font-bold text-emerald-950 uppercase">የዋስ ማረጋገጫ ቃል</h4>
          <p className="text-xs sm:text-sm text-slate-800 leading-relaxed italic">
            "እኔ ከላይ ስሜ የተጠቀሰው ዋስ፣ ኡስታዝ <span className="font-bold text-emerald-900 underline">{ustaz.fullName || '______'}</span> ከማዕከሉ ጋር በሚያደርገው የሥራ ውል ላይ የሚጠየቀውን የዋስትና ሚና ተረድቼ የግል መረጃዬን በፈቃዴ አቅርቤአለሁ። የዋስትና ኃላፊነቴ በሚመለከተው ሕግ እና በዚህ ውል የተወሰነውን ወሰን ብቻ ይከተላል።"
          </p>

          <div className="flex items-center gap-3 pt-2 border-t border-emerald-200/60">
            <label
              onClick={() =>
                onChange({
                  ...contract,
                  guarantor: { ...guarantor, agreed: true },
                })
              }
              className={`cursor-pointer flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all select-none border ${
                guarantor.agreed
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-white text-slate-700 border-slate-200'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-sm border flex items-center justify-center transition-colors ${
                  guarantor.agreed ? 'bg-white border-white text-emerald-700' : 'border-slate-400 bg-white'
                }`}
              >
                {guarantor.agreed && <Check className="w-3.5 h-3.5 stroke-[3]" />}
              </div>
              እስማማለሁ / አረጋግጣለሁ
            </label>

            <label
              onClick={() =>
                onChange({
                  ...contract,
                  guarantor: { ...guarantor, agreed: false },
                })
              }
              className={`cursor-pointer flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all select-none border ${
                !guarantor.agreed
                  ? 'bg-rose-600 text-white border-rose-600'
                  : 'bg-white text-slate-700 border-slate-200'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-sm border flex items-center justify-center transition-colors ${
                  !guarantor.agreed ? 'bg-white border-white text-rose-700' : 'border-slate-400 bg-white'
                }`}
              >
                {!guarantor.agreed && <XCircle className="w-3.5 h-3.5 stroke-[3]" />}
              </div>
              አልስማማም
            </label>
          </div>
          {!guarantor.agreed && (
            <p className="text-[11px] font-bold text-rose-600">
              * የዋስ ማረጋገጫ ቃል ስምምነት «እስማማለሁ» መመረጥ አለበት!
            </p>
          )}
        </div>

        {/* Guarantor Signature Pad */}
        <div className={!guarantor.digitalSignature ? 'ring-2 ring-rose-300 rounded-xl p-1' : ''}>
          <SignaturePad
            label="የዋስ ዲጂታል ፊርማ * (የግድ)"
            value={guarantor.digitalSignature}
            onChange={(sig) =>
              onChange({
                ...contract,
                guarantor: { ...guarantor, digitalSignature: sig },
              })
            }
          />
          {!guarantor.digitalSignature && (
            <p className="text-[11px] font-bold text-rose-600 mt-1.5 px-1">
              * የዋስ ዲጂታል ፊርማ የግድ መፈረም አለበት!
            </p>
          )}
        </div>
      </section>

      {/* SECTION 14 & 15: TERMINATION & DISPUTE RESOLUTION */}
      <section id="section-termination-penalty" className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-emerald-100 space-y-6">
        <div className="flex items-center gap-3 border-b border-emerald-100 pb-4">
          <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-sm">
            14 & 15
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900">
              ክፍል 14 እና ክፍል 15፡ የውል ማቋረጥ እና የችግር አፈታት
            </h3>
            <p className="text-xs text-slate-500">ውል የሚቋረጥባቸው ምክንያቶች እና አለመግባባቶች አፈታት</p>
          </div>
        </div>

        <div className="space-y-4 text-xs sm:text-sm text-slate-800">
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
            <h4 className="font-bold text-emerald-950 text-sm">ክፍል 14፡ ውሉ ሊቋረጥ የሚችልባቸው ምክንያቶች</h4>
            <ol className="list-decimal list-inside space-y-1.5 text-slate-700">
              <li>በሁለቱም ወገኖች የጋራ ስምምነት፤</li>
              <li>ከባድ የሥራ ጥፋት ሲፈጸም፤</li>
              <li>ተደጋጋሚ የሥራ መቅረት/መዘግየት ሲከሰት፤</li>
              <li>ተማሪ ደህንነት ወይም የማዕከሉ ስም ላይ ከባድ ጉዳት የሚያደርስ ተግባር ሲፈጸም፤</li>
              <li>ሌላ የህግ የማቋረጫ ምክንያት ሲኖር፤</li>
              <li>የኢንተርኔት/ኔቶርክ መቆራረጥ ካለ</li>
            </ol>
            <p className="text-xs text-slate-500 pt-1">
              በሚመለከተው ህግ እና የውሉ ሂደት መሠረት ሊቋረጥ ይችላል።
            </p>
            <div className="mt-3 p-3.5 bg-rose-50 border-2 border-rose-300 rounded-xl text-xs sm:text-sm text-rose-950 space-y-1">
              <div className="font-bold text-rose-800 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>የ3 ወር ቆይታ እና የ1,000 ብር ቅጣት ድንጋጌ (ግዴታ)፦</span>
              </div>
              <p className="leading-relaxed font-semibold">
                ማንኛውም ኡስታዝ የሥራ ውሉን ከጀመረበት ቀን አንስቶ <strong>3 ወር ሳይሞላው</strong> እና በቦታው <strong>ብቁ ኡስታዝ ሳይተካ</strong> ከሥራ የሚወጣ ከሆነ <strong>1,000 ብር (አንድ ሺህ ብር)</strong> እንደሚቀጣ አውቆና ተስማምቶ መፈረም አለበት።
              </p>
            </div>
          </div>

          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
            <h4 className="font-bold text-emerald-950 text-sm">ክፍል 15፡ የችግር አፈታት</h4>
            <p>
              በኡስታዙ እና በማዕከሉ መካከል የሚፈጠር አለመግባባት በመጀመሪያ በውይይት እና በውስጣዊ የማስታረቅ ሂደት ለመፍታት ይሞከራል።
            </p>
          </div>
        </div>
      </section>

      {/* SECTION 16: USTAZ DIGITAL SIGNATURE & CONFIRMATION */}
      <section id="section-ustaz-signature" className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-emerald-100 space-y-6">
        <div className="flex items-center gap-3 border-b border-emerald-100 pb-4">
          <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-sm">
            16
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900">
              ክፍል 16፡ የኡስታዙ ዲጂታል ፊርማ እና ማረጋገጫ (Ustaz Signature)
            </h3>
            <p className="text-xs text-slate-500">የኡስታዙ ማረጋገጫ ቃል እና የፊርማ ቦታ</p>
          </div>
        </div>

        <div className="bg-emerald-50/50 border border-emerald-200 rounded-xl p-4 text-xs sm:text-sm text-slate-800 leading-relaxed space-y-2">
          <p>
            እኔ ከታች ስሜ የተጠቀሰው ኡስታዝ፣ በዚህ ውል ውስጥ የተዘረዘሩትን የሥራ ግዴታዎች፣ የክፍያ ስርዓት፣ የሰዓት መመሪያዎች፣ የተማሪ ጥበቃ፣ የዋስትና እና የውል ማቋረጥ ድንጋጌዎችን በጥንቃቄ አንብቤ ተረድቻለሁ።
          </p>
          <p className="font-semibold text-emerald-900">
            የሰጠሁት መረጃ እውነተኛ መሆኑን እና ይህን ውል በፈቃዴ መቀበሌን አረጋግጣለሁ።
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              የኡስታዙ ሙሉ ስም <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={finalConfirmation.ustazFullName || ustaz.fullName}
              onChange={(e) =>
                onChange({
                  ...contract,
                  finalConfirmation: {
                    ...finalConfirmation,
                    ustazFullName: e.target.value,
                  },
                })
              }
              placeholder="ሙሉ ስምዎ"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-800 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              የተፈረመበት ቀን <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={finalConfirmation.signatureDate}
              onChange={(e) =>
                onChange({
                  ...contract,
                  finalConfirmation: {
                    ...finalConfirmation,
                    signatureDate: e.target.value,
                  },
                })
              }
              placeholder="ቀን/ወር/ዓመት"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-800 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        </div>

        <div className={!finalConfirmation.digitalSignature ? 'ring-2 ring-rose-300 rounded-xl p-1' : ''}>
          <SignaturePad
            label="የኡስታዙ ዲጂታል ፊርማ * (የግድ)"
            value={finalConfirmation.digitalSignature}
            onChange={(sig) =>
              onChange({
                ...contract,
                finalConfirmation: {
                  ...finalConfirmation,
                  digitalSignature: sig,
                },
              })
            }
          />
          {!finalConfirmation.digitalSignature && (
            <p className="text-[11px] font-bold text-rose-600 mt-1.5 px-1">
              * የኡስታዙ ዲጂታል ፊርማ የግድ መፈረም አለበት! (ካልፈረሙ ሰብሚት ማለት አይችሉም)
            </p>
          )}
        </div>
      </section>

      {/* SECTION 17: CENTER REPRESENTATIVE CONFIRMATION */}
      <section className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-emerald-100 space-y-6">
        <div className="flex items-center gap-3 border-b border-emerald-100 pb-4">
          <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-sm">
            17
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900">
              ክፍል 17፡ የማዕከሉ ማረጋገጫ እና ማህተም (Center Confirmation)
            </h3>
            <p className="text-xs text-slate-500">የማዕከሉ ተወካይ ማረጋገጫ እና ህጋዊ ፊርማ</p>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-slate-800 italic bg-slate-50 p-3 rounded-xl border border-slate-200">
          "እኔ ከታች ስሜ የተጠቀሰው የማዕከሉ ተወካይ፣ የኡስታዙን መረጃ እና የውል ስምምነቱን ተቀብዬ ይህን ውል በማዕከሉ ስም አረጋግጣለሁ።"
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              የተወካዩ ሙሉ ስም
            </label>
            <input
              type="text"
              value={center.representativeName}
              onChange={(e) =>
                onChange({
                  ...contract,
                  center: { ...center, representativeName: e.target.value },
                })
              }
              placeholder="የተወካዩ ሙሉ ስም"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-800 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              የሥራ ድርሻ
            </label>
            <input
              type="text"
              value={center.representativeRole}
              onChange={(e) =>
                onChange({
                  ...contract,
                  center: { ...center, representativeRole: e.target.value },
                })
              }
              placeholder="ለምሳሌ፦ የማዕከሉ ዳይሬክተር"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-800 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              የተረጋገጠበት ቀን
            </label>
            <input
              type="text"
              value={center.confirmationDate}
              onChange={(e) =>
                onChange({
                  ...contract,
                  center: { ...center, confirmationDate: e.target.value },
                })
              }
              placeholder="ቀን/ወር/ዓመት"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-800 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-3.5 bg-[#E6F0ED]/60 border border-[#1B4D3E]/20 rounded-xl">
          <div className="flex items-center gap-3">
            <img
              src={alfewzStampSeal}
              alt="አልፈውዝ የቁርኣን ማዕከል ማህተም"
              className="w-14 h-14 object-contain rounded-full border border-[#1B4D3E]/30 bg-white p-0.5 shadow-xs shrink-0"
              referrerPolicy="no-referrer"
            />
            <div>
              <p className="text-xs font-bold text-[#1B4D3E]">የማዕከሉ ይፋዊ ማህተም እና ግንኙነት (Telegram & WhatsApp)</p>
              <p className="text-[11px] text-gray-700 font-medium mt-0.5">
                አልፈውዝ የቁርኣን ማዕከል • 📞 0930319762 / 0967808285
              </p>
              <div className="flex flex-wrap items-center gap-3 mt-1 text-[11px]">
                <a
                  href="https://t.me/+JCkdKrZ9WoljZmFk"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-bold text-[#0088cc] hover:underline"
                >
                  ✈️ ቴሌግራም ግሩፕ፦ t.me/+JCkdKrZ9WoljZmFk
                </a>
                <a
                  href="https://wa.me/251930319762"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-bold text-[#25D366] hover:underline"
                >
                  💬 WhatsApp፦ 0930319762
                </a>
              </div>
            </div>
          </div>
          <span className="text-[11px] font-bold text-[#1B4D3E] bg-[#E6F0ED] px-2.5 py-1 rounded border border-[#1B4D3E]/30 shrink-0">
            ✓ ይፋዊ ማህተም ተያይዟል
          </span>
        </div>

        <SignaturePad
          label="የማዕከሉ ተወካይ ፊርማ (Center Representative Signature)"
          value={center.digitalSignature}
          onChange={(sig) =>
            onChange({
              ...contract,
              center: { ...center, digitalSignature: sig },
            })
          }
        />
      </section>

      {/* FINAL CHECKBOXES & ACCEPTANCE BLOCK */}
      <section id="section-final-confirm" className="bg-gradient-to-br from-emerald-900 to-teal-950 text-white rounded-2xl p-6 sm:p-8 shadow-xl border border-emerald-700 space-y-6">
        <div className="flex items-center gap-3 border-b border-emerald-800 pb-4">
          <div className="p-2 bg-emerald-500/20 rounded-xl border border-emerald-500/30">
            <CheckCircle className="w-5 h-5 text-emerald-300" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-bold text-emerald-100">
              የመጨረሻ ማረጋገጫ (Final Agreement Confirmation)
            </h3>
            <p className="text-xs text-emerald-300/80">
              ውሉን ሰብሚት ለማድረግ 4ቱን ነጥቦች፣ የዋስ ሙሉ መረጃ እና ሁለቱንም ፊርማዎች ያረጋግጡ
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {/* Mandatory 3-month / replacement / 1,000 ETB penalty confirmation */}
          <label
            onClick={() =>
              onChange({
                ...contract,
                finalConfirmation: {
                  ...finalConfirmation,
                  threeMonthPenaltyAccepted: !finalConfirmation.threeMonthPenaltyAccepted,
                },
              })
            }
            className={`flex items-start gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${
              finalConfirmation.threeMonthPenaltyAccepted
                ? 'bg-amber-400/20 border-amber-400 text-white font-bold shadow-md'
                : 'bg-rose-950/70 border-rose-400 text-rose-100 hover:bg-rose-900/60'
            }`}
          >
            <div
              className={`w-5 h-5 mt-0.5 rounded-md border flex items-center justify-center transition-colors shrink-0 ${
                finalConfirmation.threeMonthPenaltyAccepted
                  ? 'bg-amber-400 border-amber-400 text-emerald-950 font-bold'
                  : 'border-rose-300 bg-rose-950/90'
              }`}
            >
              {finalConfirmation.threeMonthPenaltyAccepted && <Check className="w-4 h-4 stroke-[3]" />}
            </div>
            <div className="space-y-1">
              <span className="text-xs sm:text-sm block leading-relaxed">
                3 ወር ሳይሞላኝ እና በቦታዬ ሌላ ኡስታዝ ሳልተካ ከሥራ ብወጣ <strong>1,000 ብር (አንድ ሺህ ብር)</strong> እንደምቀጣ አውቄ ተስማምቼ ፈርሜያለሁ።
              </span>
              {!finalConfirmation.threeMonthPenaltyAccepted && (
                <span className="text-[11px] text-amber-300 font-bold block">
                  * የግድ ይህንን ሳጥን መምረጥ አለብዎት (ያለዚህ ሰብሚት አይቻልም)
                </span>
              )}
            </div>
          </label>

          {[
            {
              key: 'readAndUnderstood',
              label: 'የውሉን ሁሉንም ነጥቦች አንብቤ ተረድቻለሁ።',
            },
            {
              key: 'informationCorrect',
              label: 'የሰጠሁት መረጃ ትክክለኛ ነው።',
            },
            {
              key: 'voluntarilyAccepted',
              label: 'በፈቃዴ ይህን የሥራ ውል ተቀብያለሁ።',
            },
          ].map((item) => {
            const fieldKey = item.key as keyof typeof finalConfirmation;
            const isChecked = Boolean(finalConfirmation[fieldKey]);
            return (
              <label
                key={item.key}
                onClick={() =>
                  onChange({
                    ...contract,
                    finalConfirmation: {
                      ...finalConfirmation,
                      [fieldKey]: !isChecked,
                    },
                  })
                }
                className={`flex items-center gap-3 p-3.5 rounded-xl border cursor-pointer transition-all ${
                  isChecked
                    ? 'bg-emerald-800/80 border-emerald-500 text-emerald-50 font-semibold'
                    : 'bg-emerald-950/60 border-emerald-800/80 text-emerald-200 hover:bg-emerald-900/60'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors shrink-0 ${
                    isChecked
                      ? 'bg-emerald-400 border-emerald-400 text-emerald-950 font-bold'
                      : 'border-emerald-600 bg-emerald-950/80'
                  }`}
                >
                  {isChecked && <Check className="w-4 h-4 stroke-[3]" />}
                </div>
                <span className="text-xs sm:text-sm">{item.label}</span>
              </label>
            );
          })}
        </div>

        {/* Missing Items Blocker Panel when not ready to submit */}
        {!validation.isValid && (
          <div className="bg-rose-950/80 border-2 border-rose-400/80 rounded-xl p-4 space-y-2.5">
            <div className="flex items-center gap-2 text-amber-300 font-bold text-xs sm:text-sm">
              <Lock className="w-4 h-4 shrink-0" />
              <span>ሰብሚት (Submit) ለማድረግ እነዚህ የግዴታ መረጃዎች መሟላት አለባቸው ({validation.missingItems.length} ቀርተዋል)፦</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {validation.missingItems.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => scrollToSection(item.sectionId)}
                  className="text-[11px] font-semibold bg-rose-900/90 hover:bg-rose-800 text-rose-100 border border-rose-400/50 px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                  title="ወደ ጎደለው ክፍል ሂድ"
                >
                  ✕ {item.label} →
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Action Buttons: Submit Completed Contract as PDF to Telegram Group & Preview Document */}
        <div className="pt-3 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-emerald-800">
          <div className="text-xs text-emerald-200">
            {validation.isValid ? (
              <span className="text-emerald-300 font-bold">
                ✓ ሁሉም መረጃዎች፣ ዋስ እና ፊርማዎች ተሟልተዋል! አሁን «ሰብሚት» ሲሉ PDF ሆኖ ወደ ቴሌግራም ግሩፕ ይላካል።
              </span>
            ) : (
              <span>
                * የዋስ መረጃ በሙሉ፣ የ3 ወር 1,000 ብር ቅጣት ስምምነት እና ፊርማ ካልተሟላ ሰብሚት አይከፈትም።
              </span>
            )}
          </div>
          <div className="flex flex-col sm:flex-row items-center gap-2.5 w-full sm:w-auto shrink-0">
            <button
              type="button"
              onClick={onSwitchToDocumentView}
              className="w-full sm:w-auto px-4 py-2.5 bg-white/15 hover:bg-white/25 text-white font-bold text-xs rounded-xl transition-all flex items-center justify-center gap-2 border border-white/20 cursor-pointer"
            >
              <FileText className="w-4 h-4" />
              የውል ሰነድ ዕይታ (Preview)
            </button>

            {(onSaveContract || onSubmitContract) && (
              <button
                type="button"
                disabled={!validation.isValid || isPdfGenerating}
                onClick={onSaveContract || onSubmitContract}
                className={`w-full sm:w-auto px-6 py-3 font-bold text-sm rounded-xl transition-all flex items-center justify-center gap-2 ${
                  validation.isValid && !isPdfGenerating
                    ? 'bg-amber-400 hover:bg-amber-300 text-emerald-950 shadow-lg shadow-amber-400/25 cursor-pointer'
                    : 'bg-gray-600/70 text-gray-300 border border-gray-500 cursor-not-allowed opacity-75'
                }`}
                title={
                  validation.isValid
                    ? 'ውሉን PDF አድርጎ ወደ ቴሌግራም ግሩፕ ይልካል'
                    : 'ሁሉም የዋስ መረጃ እና ፊርማዎች ሳይሟሉ ሰብሚት አይቻልም'
                }
              >
                {validation.isValid ? (
                  <Send className="w-4 h-4 text-emerald-950" />
                ) : (
                  <Lock className="w-4 h-4 text-gray-300" />
                )}
                <span>
                  {isPdfGenerating
                    ? 'PDF እየተዘጋጀ ነው...'
                    : validation.isValid
                      ? 'ሰብሚት አድርግ (PDF ወደ ቴሌግራም ግሩፕ)'
                      : 'ሰብሚት ተቆልፏል (መረጃ/ፊርማ ይሙሉ)'}
                </span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* SECTION 18: DIRECT SUBMISSION TO ADMIN & LIVE VERIFICATION QR */}
      <section className="bg-gradient-to-br from-emerald-950 via-[#1B4D3E] to-slate-900 text-white rounded-2xl p-5 sm:p-7 shadow-xl border-2 border-amber-400 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-emerald-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-400 text-emerald-950 flex items-center justify-center font-bold text-lg shadow-md shrink-0">
              18
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white font-serif flex items-center gap-2">
                <span>የተሞላውን ውል በቀጥታ ለአስተዳዳሪው ማስረከቢያ</span>
                <span className="text-[10px] bg-amber-400 text-emerald-950 font-bold px-2 py-0.5 rounded-full">
                  ቀጥታ መላኪያ
                </span>
              </h2>
              <p className="text-xs text-emerald-200">
                ሁሉንም የዋስ መረጃዎች እና ፊርማዎች ሲጨርሱ ሰብሚት ሲሉ PDF ሆኖ ወደ ቴሌግራም ግሩፑ ይላካል።
              </p>
            </div>
          </div>

          <div className="bg-emerald-900/90 border border-emerald-600 rounded-xl px-3.5 py-2 text-xs shrink-0 text-emerald-100 flex items-center gap-2 shadow-inner">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
            <div>
              <div className="text-[10px] text-amber-300 font-bold uppercase">ይፋዊ ተቀባይ አድሚን</div>
              <div className="font-mono font-bold text-white text-xs">
                ኢሜይል፦ {ADMIN_EMAIL} | ስልክ፦ {ADMIN_PHONE_DISPLAY}
              </div>
            </div>
          </div>
        </div>

        {/* 1-Click Direct Submission Buttons (Gated by strict validation) */}
        <div className="space-y-3">
          <label className="text-xs font-bold text-amber-300 block">
            {validation.isValid
              ? 'ሁሉም መረጃዎች ተሟልተዋል — ከታች ባሉት አማራጮች PDF ወደ ቴሌግራም ግሩፕ ይላኩ፦'
              : '⚠️ የዋስ መረጃ በሙሉ፣ ፊርማዎች እና የ3 ወር 1,000 ብር ቅጣት ስምምነት ሳይሟሉ መላክ አይቻልም፦'}
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {/* Direct WhatsApp Link/Button */}
            {validation.isValid ? (
              <a
                href={getAdminWhatsAppUrl(contract)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleDirectWhatsApp}
                className="flex items-center justify-between p-3.5 rounded-xl font-bold text-xs sm:text-sm transition-all border bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg cursor-pointer border-emerald-400/40"
              >
                <div className="flex items-center gap-2.5 text-left">
                  <div className="w-9 h-9 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
                    <MessageSquare className="w-5 h-5" />
                  </div>
                  <div>
                    <div>በዋትስአፕ በቀጥታ ላክ</div>
                    <div className="text-[10px] opacity-80 font-normal">ወደ {ADMIN_PHONE_DISPLAY}</div>
                  </div>
                </div>
                <span className="text-xs bg-white/15 px-2.5 py-1 rounded-md shrink-0">ላክ →</span>
              </a>
            ) : (
              <button
                type="button"
                disabled
                className="flex items-center justify-between p-3.5 rounded-xl font-bold text-xs sm:text-sm transition-all border bg-slate-800/70 text-slate-400 border-slate-700 cursor-not-allowed opacity-70"
              >
                <div className="flex items-center gap-2.5 text-left">
                  <div className="w-9 h-9 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
                    <MessageSquare className="w-5 h-5" />
                  </div>
                  <div>
                    <div>በዋትስአፕ በቀጥታ ላክ</div>
                    <div className="text-[10px] opacity-80 font-normal">ወደ {ADMIN_PHONE_DISPLAY}</div>
                  </div>
                </div>
                <span className="text-xs bg-white/15 px-2.5 py-1 rounded-md shrink-0">🔒</span>
              </button>
            )}

            {/* Direct Email Button */}
            <button
              type="button"
              disabled={!validation.isValid}
              onClick={handleDirectEmail}
              className={`flex items-center justify-between p-3.5 rounded-xl font-bold text-xs sm:text-sm transition-all border ${
                validation.isValid
                  ? 'bg-amber-400 hover:bg-amber-300 text-emerald-950 shadow-lg cursor-pointer border-amber-300'
                  : 'bg-slate-800/70 text-slate-400 border-slate-700 cursor-not-allowed opacity-70'
              }`}
            >
              <div className="flex items-center gap-2.5 text-left">
                <div className="w-9 h-9 rounded-lg bg-black/15 flex items-center justify-center shrink-0">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <div>በኢሜይል በቀጥታ አስረክብ</div>
                  <div className="text-[10px] opacity-80 font-normal truncate max-w-[140px]">{ADMIN_EMAIL}</div>
                </div>
              </div>
              <span className="text-xs bg-black/10 px-2.5 py-1 rounded-md shrink-0">
                {validation.isValid ? 'ላክ →' : '🔒'}
              </span>
            </button>

            {/* Direct Telegram Link/Button */}
            {validation.isValid ? (
              <a
                href={getAdminTelegramUrl(contract)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleDirectTelegram}
                className="flex items-center justify-between p-3.5 rounded-xl font-bold text-xs sm:text-sm transition-all border bg-[#0088cc] hover:bg-[#0077b5] text-white shadow-lg cursor-pointer border-sky-400/40"
              >
                <div className="flex items-center gap-2.5 text-left">
                  <div className="w-9 h-9 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
                    <Send className="w-5 h-5" />
                  </div>
                  <div>
                    <div>በቴሌግራም ግሩፕ አስረክብ</div>
                    <div className="text-[10px] opacity-80 font-normal truncate max-w-[170px]">t.me/+JCkdKrZ9WoljZmFk</div>
                  </div>
                </div>
                <span className="text-xs bg-white/15 px-2.5 py-1 rounded-md shrink-0">ላክ →</span>
              </a>
            ) : (
              <button
                type="button"
                disabled
                className="flex items-center justify-between p-3.5 rounded-xl font-bold text-xs sm:text-sm transition-all border bg-slate-800/70 text-slate-400 border-slate-700 cursor-not-allowed opacity-70"
              >
                <div className="flex items-center gap-2.5 text-left">
                  <div className="w-9 h-9 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
                    <Send className="w-5 h-5" />
                  </div>
                  <div>
                    <div>በቴሌግራም ግሩፕ አስረክብ</div>
                    <div className="text-[10px] opacity-80 font-normal truncate max-w-[170px]">t.me/+JCkdKrZ9WoljZmFk</div>
                  </div>
                </div>
                <span className="text-xs bg-white/15 px-2.5 py-1 rounded-md shrink-0">🔒</span>
              </button>
            )}

            {/* Primary Save PDF & Send to Telegram Button */}
            {onSaveContract && (
              <button
                type="button"
                disabled={!validation.isValid || isPdfGenerating}
                onClick={onSaveContract}
                className={`flex items-center justify-between p-3.5 rounded-xl font-bold text-xs sm:text-sm transition-all border sm:col-span-2 lg:col-span-3 ${
                  validation.isValid && !isPdfGenerating
                    ? 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-lg cursor-pointer border-emerald-300'
                    : 'bg-slate-800/80 text-slate-400 border-slate-700 cursor-not-allowed opacity-75'
                }`}
              >
                <div className="flex items-center gap-2.5 text-left">
                  <div className="w-9 h-9 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
                    {validation.isValid ? (
                      <Save className="w-5 h-5 text-amber-300" />
                    ) : (
                      <Lock className="w-5 h-5 text-slate-400" />
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span>
                        {isPdfGenerating
                          ? 'ፒዲኤፍ (PDF) እየተዘጋጀ ነው...'
                          : 'ሰብሚት አድርግ — PDF ሆኖ ወደ ቴሌግራም ግሩፑ ይላክ'}
                      </span>
                      {validation.isValid && (
                        <span className="bg-amber-400 text-emerald-950 text-[10px] font-black px-2 py-0.5 rounded-full">
                          ዝግጁ ነው
                        </span>
                      )}
                    </div>
                    <div className="text-[10px] opacity-85 font-normal">
                      {validation.isValid
                        ? 'ውሉን አስቀምጦ PDF አዘጋጅቶ በቀጥታ ወደ ቴሌግራም ግሩፕ (t.me/+JCkdKrZ9WoljZmFk) ይልካል'
                        : `ከላይ የቀሩትን (${validation.missingItems.length}) ነጥቦች እና ፊርማዎች ሳይሞሉ ሰብሚት ማድረግ አይቻልም`}
                    </div>
                  </div>
                </div>
                <span
                  className={`text-xs font-bold px-3 py-1.5 rounded-lg shrink-0 ${
                    validation.isValid
                      ? 'bg-amber-400 text-emerald-950 shadow-sm'
                      : 'bg-slate-700 text-slate-400'
                  }`}
                >
                  {validation.isValid ? 'ሰብሚት ላክ 🚀' : '🔒 ተቆልፏል'}
                </span>
              </button>
            )}
          </div>

          {submissionFeedback && (
            <div className="p-3 bg-emerald-400 text-emerald-950 font-bold text-xs rounded-xl shadow-md flex items-center gap-2 animate-in fade-in duration-200">
              <Check className="w-4 h-4 stroke-[3]" />
              <span>✓ {submissionFeedback}</span>
            </div>
          )}
        </div>

        {/* Live Authentication QR Code Panel */}
        <div className="bg-white text-slate-900 rounded-xl p-4 sm:p-5 shadow-lg border border-gray-200 flex flex-col md:flex-row items-center gap-5">
          <div className="flex flex-col items-center justify-center shrink-0 text-center">
            <a
              href={verificationUrl}
              target="_blank"
              rel="noopener noreferrer"
              title="በስልክዎ ካሜራ ይቃኙ ወይም እዚህ ጠቅ አድርገው ይክፈቱ"
              className="w-32 h-32 sm:w-36 sm:h-36 p-2 bg-white rounded-xl border-2 border-[#1B4D3E] shadow-sm hover:scale-105 transition-transform flex items-center justify-center relative cursor-pointer group"
            >
              {qrCodeDataUrl ? (
                <img
                  src={qrCodeDataUrl}
                  alt="የውል ማረጋገጫ QR ኮድ"
                  className="w-full h-full object-contain"
                />
              ) : (
                <div className="text-xs text-gray-400">QR በመጫን ላይ...</div>
              )}
            </a>
            <span className="text-[10px] font-bold text-[#1B4D3E] uppercase tracking-wider font-mono mt-1.5 flex items-center gap-1">
              <QrCode className="w-3.5 h-3.5 text-[#1B4D3E]" />
              Scan / Click to Verify
            </span>
          </div>

          <div className="space-y-2 text-center md:text-left flex-1">
            <div className="flex items-center justify-center md:justify-start gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
              <h3 className="font-bold text-sm sm:text-base text-[#1B4D3E] font-serif">
                የውሉ ይፋዊ ማረጋገጫ QR ኮድ (Official Verification QR Code)
              </h3>
            </div>
            <p className="text-xs text-gray-600 leading-relaxed">
              ይህ QR ኮድ የተፈጠረው በቀጥታ ከዚህ ውል መረጃ ጋር ነው። <strong>በማንኛውም ስልክ ካሜራ (iPhone ወይም Android)</strong> ወይም በQR Scanner በመቃኘት የውሉን ትክክለኛነት፣ የተፈረመበትን ቀን እና የኡስታዙን ስም በቅጽበት ማረጋገጥ ይቻላል።
            </p>
            <div className="pt-1 flex flex-wrap items-center justify-center md:justify-start gap-2">
              <a
                href={verificationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#E6F0ED] hover:bg-[#d5e7e0] text-[#1B4D3E] font-bold text-xs rounded-lg transition-colors border border-[#1B4D3E]/30"
              >
                <span>የማረጋገጫ ገጹን በብሮውዘር ፈትሽ (Test QR Link)</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <span className="text-[10px] text-gray-500 font-mono">
                የውል ቁጥር፦ {center.contractId}
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
