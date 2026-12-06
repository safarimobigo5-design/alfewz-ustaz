import React, { useState } from 'react';
import { X, Copy, Check, Send, Share2 } from 'lucide-react';
import { ContractData } from '../types';
import { formatContractTelegramSummary, sendToTelegram } from '../utils/telegramShare';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  contract: ContractData;
  onSubmitToAdmin?: () => void;
}

export const ShareModal: React.FC<ShareModalProps> = ({ isOpen, onClose, contract, onSubmitToAdmin }) => {
  const [copiedText, setCopiedText] = useState(false);

  if (!isOpen) return null;

  const formattedSummary = formatContractTelegramSummary(contract);

  const handleCopyText = () => {
    navigator.clipboard.writeText(formattedSummary);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2500);
  };

  const handleShareTelegram = () => {
    sendToTelegram(contract);
  };

  const handleShareWhatsApp = () => {
    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(formattedSummary)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="bg-white rounded-lg max-w-lg w-full p-5 shadow-xl border border-gray-300 space-y-4 font-sans">
        <div className="flex items-center justify-between border-b border-gray-200 pb-2.5">
          <div className="flex items-center gap-2 text-[#1B4D3E] font-bold text-sm">
            <Share2 className="w-4 h-4 text-[#1B4D3E]" />
            የውል ማጠቃለያ አጋራ (Share Summary)
          </div>
          <button
            onClick={onClose}
            className="p-1 text-gray-400 hover:text-gray-700 rounded transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-3">
          <p className="text-xs text-gray-600">
            ከታች ያለውን የውል ማጠቃለያ በቴሌግራም፣ በዋትስአፕ ወይም በጽሑፍ መልዕክት መላክ ይችላሉ፦
          </p>

          <div className="relative bg-gray-50 border border-gray-300 rounded p-3 text-xs font-mono text-[#2D3436] whitespace-pre-wrap max-h-48 overflow-y-auto">
            {formattedSummary}
          </div>

          {/* Official Channel & Contact Direct Banner */}
          <div className="space-y-2">
            <div className="p-3 bg-[#E6F0ED] border-2 border-[#0088cc]/40 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-3 shadow-xs">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-[#0088cc] flex items-center justify-center text-white shrink-0 shadow-xs">
                  <Send className="w-5 h-5 ml-0.5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#1B4D3E]">የማዕከሉ ይፋዊ ቴሌግራም ግሩፕ</p>
                  <p className="text-[11px] text-gray-700 font-mono">https://t.me/+JCkdKrZ9WoljZmFk</p>
                </div>
              </div>
              <a
                href="https://t.me/+JCkdKrZ9WoljZmFk"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto text-center px-4 py-2 bg-[#0088cc] hover:bg-[#0077b5] text-white rounded-lg text-xs font-bold shrink-0 shadow-xs transition-colors flex items-center justify-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                <span>ወደ ቴሌግራም ግሩፑ ሂድ (Open Group)</span>
              </a>
            </div>

            <div className="p-2.5 bg-emerald-50 border border-emerald-300 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2">
                <span className="text-lg">💬</span>
                <div>
                  <p className="font-bold text-emerald-900">የማዕከሉ ቴሌግራም እና ዋትሳፕ ስልክ</p>
                  <p className="font-mono text-emerald-800 font-bold">0930319762</p>
                </div>
              </div>
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <a
                  href="https://t.me/+251930319762"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 sm:flex-initial text-center px-3 py-1.5 bg-[#0088cc] hover:bg-[#0077b5] text-white font-bold rounded text-[11px] transition-colors"
                >
                  ✈️ ቴሌግራም 0930319762
                </a>
                <a
                  href="https://wa.me/251930319762"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 sm:flex-initial text-center px-3 py-1.5 bg-[#25D366] hover:bg-[#20bd5a] text-white font-bold rounded text-[11px] transition-colors"
                >
                  💬 WhatsApp 0930319762
                </a>
              </div>
            </div>
          </div>

          {onSubmitToAdmin && (
            <div className="p-3 bg-gradient-to-r from-emerald-900 to-[#1B4D3E] text-white rounded-xl flex items-center justify-between gap-2 shadow-xs">
              <div className="text-xs">
                <span className="font-bold text-amber-300 block">ውሉን በቀጥታ ለአስተዳዳሪው ማስረከብ ይፈልጋሉ?</span>
                <span className="text-[10px] text-emerald-200">ወደ abuanes0935@gmail.com ወይም 0930319762 ይላኩ</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onSubmitToAdmin();
                }}
                className="px-3 py-1.5 bg-amber-400 hover:bg-amber-300 text-emerald-950 rounded-lg text-xs font-bold transition-all shadow-xs shrink-0 cursor-pointer"
              >
                አስረክብ (Submit) →
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
            <button
              type="button"
              onClick={handleCopyText}
              className="flex items-center justify-center gap-1.5 px-3 py-2 bg-[#2D3436] hover:bg-black text-white rounded text-xs font-bold transition-all shadow-xs"
            >
              {copiedText ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedText ? 'ተኮፒ አድርጓል' : 'ፅሁፉን ኮፒ አድርግ'}</span>
            </button>

            <button
              type="button"
              onClick={handleShareTelegram}
              className="flex items-center justify-center gap-1.5 px-3 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded text-xs font-bold transition-all shadow-xs"
              title="የውሉን መረጃ በቴሌግራም ቻት ለሰው/ለግሩፕ አጋራ"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>ለሰው/ለግሩፕ ላክ</span>
            </button>

            <button
              type="button"
              onClick={handleShareWhatsApp}
              className="flex items-center justify-center gap-1.5 px-3 py-2 bg-[#1B4D3E] hover:bg-[#12362b] text-white rounded text-xs font-bold transition-all shadow-xs"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>በዋትስአፕ</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
