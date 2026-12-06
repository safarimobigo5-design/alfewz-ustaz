import React, { useState, useEffect } from 'react';
import {
  X,
  Mail,
  Send,
  MessageSquare,
  Download,
  Copy,
  Check,
  CheckCircle2,
  AlertTriangle,
  FileCheck,
  ShieldCheck,
  ExternalLink,
  QrCode,
  Lock,
} from 'lucide-react';
import QRCode from 'qrcode';
import { ContractData } from '../types';
import {
  ADMIN_EMAIL,
  ADMIN_PHONE_DISPLAY,
  ADMIN_TELEGRAM_GROUP,
  formatFullContractSubmissionText,
  getAdminMailtoUrl,
  getAdminWhatsAppUrl,
  getAdminTelegramUrl,
  getVerificationUrl,
  recordContractSubmission,
  validateContractForSubmission,
} from '../utils/contractSubmission';

interface ContractSubmitModalProps {
  isOpen: boolean;
  onClose: () => void;
  contract: ContractData;
  onDownloadPDF: () => void;
  isPdfGenerating: boolean;
  onSystemSubmit?: () => void;
}

export const ContractSubmitModal: React.FC<ContractSubmitModalProps> = ({
  isOpen,
  onClose,
  contract,
  onDownloadPDF,
  isPdfGenerating,
  onSystemSubmit,
}) => {
  const [copied, setCopied] = useState(false);
  const [submittedStatus, setSubmittedStatus] = useState<string | null>(null);
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string>('');

  const verificationUrl = getVerificationUrl(contract);

  useEffect(() => {
    if (isOpen) {
      QRCode.toDataURL(verificationUrl, {
        width: 240,
        margin: 1,
        color: {
          dark: '#000000',
          light: '#ffffff',
        },
        errorCorrectionLevel: 'H',
      })
        .then((url) => setQrCodeDataUrl(url))
        .catch((err) => console.error('Failed to generate submit modal QR code:', err));
    }
  }, [isOpen, verificationUrl]);

  if (!isOpen) return null;

  const { ustaz, guarantor, finalConfirmation } = contract;
  const validation = validateContractForSubmission(contract);

  const isUstazNameFilled = Boolean(ustaz.fullName.trim() && ustaz.fatherName.trim());
  const isUstazPhoneFilled = Boolean(ustaz.phone.trim());
  const isGuarantorFilled = validation.isGuarantorComplete;
  const isUstazSigned = Boolean(finalConfirmation.digitalSignature);
  const isGuarantorSigned = Boolean(guarantor.digitalSignature);
  const isPenaltyAccepted = validation.isPenaltyAccepted;
  const isConfirmed = Boolean(
    finalConfirmation.readAndUnderstood &&
      finalConfirmation.informationCorrect &&
      finalConfirmation.voluntarilyAccepted &&
      finalConfirmation.threeMonthPenaltyAccepted
  );

  const fullText = formatFullContractSubmissionText(contract);

  const handleCopy = () => {
    recordContractSubmission(contract);
    navigator.clipboard.writeText(fullText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleSendEmail = () => {
    if (!validation.isValid) return;
    recordContractSubmission(contract);
    setSubmittedStatus('በኢሜይል ተልኳል!');
    const url = getAdminMailtoUrl(contract);
    window.location.href = url;
  };

  const handleSendWhatsApp = () => {
    if (!validation.isValid) return;
    recordContractSubmission(contract);
    setSubmittedStatus('በዋትስአፕ ተልኳል!');
  };

  const handleSendTelegram = () => {
    if (!validation.isValid) return;
    recordContractSubmission(contract);
    if (navigator.clipboard) {
      navigator.clipboard.writeText(fullText).catch(() => {});
    }
    setSubmittedStatus('ፒዲኤፍ እየወረደ ወደ ቴሌግራም ግሩፕ እየተላከ ነው...');
    // Trigger PDF download automatically so user has the physical PDF ready
    try {
      onDownloadPDF();
    } catch (err) {
      console.warn('Auto PDF trigger failed in modal:', err);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-xl w-full p-5 sm:p-6 shadow-2xl border border-gray-300 space-y-4 font-sans relative my-6 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-100 text-[#1B4D3E]">
              <FileCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1B4D3E] font-serif">
                የተሞላውን ውል ለአስተዳዳሪው አስረክብ (Submit Contract)
              </h3>
              <p className="text-xs text-gray-500">
                የሞሉትን ውል በቀጥታ ወደ ማዕከሉ አስተዳዳሪ ይላኩ
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Admin Recipient Destination Banner */}
        <div className="bg-gradient-to-r from-emerald-50 via-teal-50 to-emerald-50 border-2 border-emerald-200 rounded-xl p-3.5 space-y-1.5 text-xs text-slate-800">
          <div className="flex items-center justify-between font-bold text-[#1B4D3E]">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-700" />
              ተቀባይ / አስተዳዳሪ (Destination Admin):
            </span>
            <span className="text-[10px] bg-emerald-700 text-white px-2 py-0.5 rounded font-mono">
              ይፋዊ ተቀባይ
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 font-mono text-[11px]">
            <div className="flex items-center gap-1.5 bg-white p-2 rounded border border-emerald-100 shadow-2xs">
              <Mail className="w-3.5 h-3.5 text-rose-600 shrink-0" />
              <span className="truncate">
                ኢሜይል፦ <strong>{ADMIN_EMAIL}</strong>
              </span>
            </div>
            <div className="flex items-center gap-1.5 bg-white p-2 rounded border border-emerald-100 shadow-2xs">
              <MessageSquare className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>
                ዋትስአፕ / ስልክ፦ <strong>{ADMIN_PHONE_DISPLAY}</strong>
              </span>
            </div>
          </div>
        </div>

        {/* Readiness Checklist */}
        <div className="bg-gray-50 border border-gray-200 rounded-xl p-3 space-y-2 text-xs">
          <span className="font-bold text-gray-700 block">የውሉ ዝግጁነት ሁኔታ፦</span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
            <div className="flex items-center gap-1.5">
              {isUstazNameFilled && isUstazPhoneFilled ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
              )}
              <span>የኡስታዙ መረጃ፦ <strong>{ustaz.fullName || 'አልተሞላም'}</strong></span>
            </div>

            <div className="flex items-center gap-1.5">
              {isGuarantorFilled ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              )}
              <span>የዋስ መረጃ በሙሉ (ግዴታ)፦ <strong className={!isGuarantorFilled ? 'text-rose-600' : ''}>{isGuarantorFilled ? `${guarantor.fullName} ✓` : 'ያልተሟላ!'}</strong></span>
            </div>

            <div className="flex items-center gap-1.5">
              {isGuarantorSigned ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              )}
              <span>የዋስ ፊርማ፦ <strong className={!isGuarantorSigned ? 'text-rose-600' : ''}>{isGuarantorSigned ? 'ተፈርሟል' : 'አልተፈረመም!'}</strong></span>
            </div>

            <div className="flex items-center gap-1.5">
              {isUstazSigned ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              )}
              <span>የኡስታዝ ፊርማ፦ <strong className={!isUstazSigned ? 'text-rose-600' : ''}>{isUstazSigned ? 'ተፈርሟል' : 'አልተፈረመም!'}</strong></span>
            </div>

            <div className="flex items-center gap-1.5 sm:col-span-2">
              {isPenaltyAccepted && isConfirmed ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              )}
              <span>የ3 ወር እና 1,000 ብር ቅጣት ማረጋገጫ፦ <strong className={!isPenaltyAccepted ? 'text-rose-600' : ''}>{isPenaltyAccepted ? 'ተረጋግጧል' : 'አልተረጋገጠም!'}</strong></span>
            </div>
          </div>

          {!validation.isValid && (
            <div className="p-2.5 bg-rose-50 border-2 border-rose-300 rounded-lg text-rose-800 text-[11px] space-y-1.5 mt-2">
              <div className="font-bold flex items-center gap-1.5">
                <Lock className="w-4 h-4 text-rose-600 shrink-0" />
                <span>ሰብሚት ማድረግ ተቆልፏል! የቀሩት ነጥቦች ({validation.missingItems.length})፦</span>
              </div>
              <ul className="list-disc list-inside space-y-0.5 font-semibold text-rose-700">
                {validation.missingItems.map((item) => (
                  <li key={item.key}>{item.label}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Quick Send Options (Strictly locked until validation.isValid) */}
        {validation.isValid ? (
          <div className="space-y-2.5">
            <label className="text-xs font-bold text-gray-700 block">
              የማስረከቢያ መንገዶች (Send Directly as PDF):
            </label>

            {/* Primary System PDF Submit Action */}
            {onSystemSubmit && (
              <button
                type="button"
                disabled={isPdfGenerating}
                onClick={() => {
                  onClose();
                  onSystemSubmit();
                }}
                className="w-full flex items-center justify-between p-3.5 bg-gradient-to-r from-[#1B4D3E] to-emerald-700 hover:from-[#143b2f] hover:to-emerald-600 text-white rounded-xl font-bold text-xs sm:text-sm transition-all shadow-md cursor-pointer disabled:opacity-60"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center shrink-0">
                    <Send className="w-5 h-5 text-amber-300" />
                  </div>
                  <div className="text-left">
                    <div>
                      {isPdfGenerating
                        ? 'ፒዲኤፍ እየተዘጋጀ እና እየተላከ ነው...'
                        : 'ሰብሚት አድርግ — ሲስተሙ PDF ወደ ቴሌግራም ይላክ'}
                    </div>
                    <div className="text-[10px] text-emerald-100 font-normal">
                      ውሉን አስቀምጦ PDF በሲስተሙ በቀጥታ ወደ ቴሌግራም ግሩፕ ይልካል
                    </div>
                  </div>
                </div>
                <span className="text-xs bg-amber-400 text-emerald-950 font-black px-2.5 py-1 rounded-md shrink-0">
                  ሰብሚት ላክ
                </span>
              </button>
            )}

            {/* Option 1: Direct Telegram Group + PDF Download */}
            <a
              href={ADMIN_TELEGRAM_GROUP}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleSendTelegram}
              className="w-full flex items-center justify-between p-3 bg-[#0088cc] hover:bg-[#0077b5] text-white rounded-xl font-bold text-xs sm:text-sm transition-all shadow-md group cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center">
                  <Send className="w-5 h-5 text-white" />
                </div>
                <div className="text-left">
                  <div>በቴሌግራም ግሩፕ አስረክብ + PDF አውርድ</div>
                  <div className="text-[10px] text-sky-100 font-normal">
                    PDF አውርዶ በቀጥታ ወደ t.me/+JCkdKrZ9WoljZmFk ይከፍታል
                  </div>
                </div>
              </div>
              <span className="text-xs bg-white/20 group-hover:bg-white/30 px-2.5 py-1 rounded-md transition-colors">
                ላክ →
              </span>
            </a>

            {/* Option 2: Share Summary via Telegram Share */}
            <a
              href={getAdminTelegramUrl(contract)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleSendTelegram}
              className="w-full flex items-center justify-between p-2.5 bg-sky-50 hover:bg-sky-100 text-sky-900 border border-sky-200 rounded-xl font-bold text-xs transition-colors"
            >
              <div className="flex items-center gap-2">
                <Send className="w-4 h-4 text-[#0088cc] shrink-0" />
                <span>የውሉን ማጠቃለያ በቴሌግራም አጋራ (Telegram Share)</span>
              </div>
              <ExternalLink className="w-3.5 h-3.5 text-[#0088cc] shrink-0" />
            </a>

            {/* Option 3: WhatsApp */}
            <a
              href={getAdminWhatsAppUrl(contract)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleSendWhatsApp}
              className="w-full flex items-center justify-between p-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs sm:text-sm transition-all shadow-md group cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center">
                  <MessageSquare className="w-5 h-5 text-white" />
                </div>
                <div className="text-left">
                  <div>በዋትስአፕ በቀጥታ ላክ (WhatsApp Send)</div>
                  <div className="text-[10px] text-emerald-100 font-normal">
                    ወደ አስተዳዳሪው ስልክ ({ADMIN_PHONE_DISPLAY}) ወዲያውኑ ይላካል
                  </div>
                </div>
              </div>
              <span className="text-xs bg-white/20 group-hover:bg-white/30 px-2.5 py-1 rounded-md transition-colors">
                ላክ →
              </span>
            </a>

            {/* Option 4: Email */}
            <button
              type="button"
              onClick={handleSendEmail}
              className="w-full flex items-center justify-between p-3 bg-[#1B4D3E] hover:bg-[#12362b] text-white rounded-xl font-bold text-xs sm:text-sm transition-all shadow-md group cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center">
                  <Mail className="w-5 h-5 text-amber-300" />
                </div>
                <div className="text-left">
                  <div>በኢሜይል በቀጥታ አስረክብ (Email Send)</div>
                  <div className="text-[10px] text-emerald-200 font-normal">
                    ወደ {ADMIN_EMAIL} ሙሉውን መረጃ ይልካል
                  </div>
                </div>
              </div>
              <span className="text-xs bg-white/20 group-hover:bg-white/30 px-2.5 py-1 rounded-md transition-colors">
                ላክ →
              </span>
            </button>
          </div>
        ) : (
          <div className="p-4 bg-gray-100 border border-gray-300 rounded-xl text-center space-y-2">
            <Lock className="w-6 h-6 text-gray-500 mx-auto" />
            <p className="text-xs font-bold text-gray-700">
              ሁሉም የዋስ መረጃዎች፣ ፊርማዎች እና የ3 ወር 1,000 ብር ቅጣት ስምምነት ሳይሟሉ ሰብሚት ማድረግ አይቻልም።
            </p>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-[#1B4D3E] hover:bg-[#143b2f] text-white rounded-lg text-xs font-bold transition-colors cursor-pointer"
            >
              ተመልሰው ቅጹን ይሙሉ
            </button>
          </div>
        )}

        {/* Live Authentication QR Code Card */}
        <div className="bg-gray-50 border-2 border-[#1B4D3E]/20 rounded-xl p-3 flex flex-col sm:flex-row items-center gap-3">
          <div className="w-24 h-24 sm:w-28 sm:h-28 bg-white p-1 rounded-lg border border-gray-300 shadow-2xs shrink-0 flex items-center justify-center">
            {qrCodeDataUrl ? (
              <img
                src={qrCodeDataUrl}
                alt="የውል ማረጋገጫ QR ኮድ"
                className="w-full h-full object-contain"
              />
            ) : (
              <div className="text-[10px] text-gray-400">QR በመጫን ላይ...</div>
            )}
          </div>
          <div className="space-y-1.5 text-center sm:text-left flex-1">
            <div className="flex items-center justify-center sm:justify-start gap-1.5 text-xs font-bold text-[#1B4D3E]">
              <QrCode className="w-4 h-4 text-[#1B4D3E]" />
              <span>ይፋዊ የማረጋገጫ QR ኮድ (Verification QR)</span>
            </div>
            <p className="text-[11px] text-gray-600 leading-relaxed">
              አስተዳዳሪው ወይም ኡስታዙ በማንኛውም ስልክ ካሜራ ይህንን QR ኮድ በመቃኘት ውሉን በቅጽበት ማረጋገጥ እና መመልከት ይችላሉ።
            </p>
            <a
              href={verificationUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0088cc] hover:underline"
            >
              <span>የማረጋገጫ ሊንኩን በብሮውዘር ፈትሽ (Test Link)</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>

        {/* Download PDF & Copy Summary Secondary Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 border-t border-gray-200">
          <button
            type="button"
            onClick={onDownloadPDF}
            disabled={isPdfGenerating}
            className="flex items-center justify-center gap-2 p-2.5 bg-gray-100 hover:bg-gray-200 text-slate-800 rounded-xl font-bold text-xs transition-colors border border-gray-300 cursor-pointer disabled:opacity-50"
          >
            <Download className="w-4 h-4 text-[#1B4D3E]" />
            <span>{isPdfGenerating ? 'ፒዲኤፍ በመዘጋጀት ላይ...' : 'የተፈረመውን ፒዲኤፍ አውርድ'}</span>
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="flex items-center justify-center gap-2 p-2.5 bg-gray-100 hover:bg-gray-200 text-slate-800 rounded-xl font-bold text-xs transition-colors border border-gray-300 cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4 text-gray-600" />}
            <span>{copied ? 'ጽሑፉ ተኮፒ ተደርጓል!' : 'ሙሉውን ጽሑፍ ኮፒ አድርግ'}</span>
          </button>
        </div>

        {submittedStatus && (
          <div className="p-2.5 bg-emerald-100 text-emerald-900 border border-emerald-300 rounded-xl text-xs font-bold text-center animate-in fade-in duration-200">
            ✓ {submittedStatus} አስተዳዳሪው ፈትሾ ምላሽ ይሰጥዎታል።
          </div>
        )}
      </div>
    </div>
  );
};
