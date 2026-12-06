import React, { useState, useEffect } from 'react';
import {
  X,
  Inbox,
  Trash2,
  Eye,
  FileDown,
  Calendar,
  Phone,
  User,
  CheckCircle2,
  ExternalLink,
  MessageSquare,
  Mail,
  RefreshCw,
} from 'lucide-react';
import { ContractData } from '../types';
import {
  SubmittedContractRecord,
  getSubmittedContracts,
  deleteSubmittedContract,
  ADMIN_EMAIL,
  ADMIN_PHONE_DISPLAY,
  getAdminMailtoUrl,
  getAdminWhatsAppUrl,
} from '../utils/contractSubmission';

interface AdminInboxModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectContract: (contract: ContractData) => void;
}

export const AdminInboxModal: React.FC<AdminInboxModalProps> = ({
  isOpen,
  onClose,
  onSelectContract,
}) => {
  const [submissions, setSubmissions] = useState<SubmittedContractRecord[]>([]);

  const reloadSubmissions = () => {
    const list = getSubmittedContracts();
    setSubmissions(list);
  };

  useEffect(() => {
    if (isOpen) {
      reloadSubmissions();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm('ይህን የተረከቡትን ውል ከመዝገብ ማጥፋት ይፈልጋሉ?')) {
      deleteSubmittedContract(id);
      reloadSubmissions();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-2xl w-full p-5 sm:p-6 shadow-2xl border border-gray-300 space-y-4 font-sans relative my-6 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#E6F0ED] text-[#1B4D3E]">
              <Inbox className="w-5 h-5 text-[#1B4D3E]" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1B4D3E] font-serif">
                የተረከቧቸው ውሎች መዝገብ (Admin Submissions Inbox)
              </h3>
              <p className="text-xs text-gray-500">
                በኡስታዞች ተሞልተው በቀጥታ የተረከቧቸው የሥራ ውሎች ({submissions.length})
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={reloadSubmissions}
              title="አድስ (Refresh)"
              className="p-1.5 text-gray-400 hover:text-[#1B4D3E] hover:bg-gray-100 rounded-lg transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Admin Contact Banner */}
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-800">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>
              ይፋዊ ተቀባይ አድሚን፦ <strong>{ADMIN_EMAIL}</strong> | <strong>{ADMIN_PHONE_DISPLAY}</strong>
            </span>
          </div>
          <span className="text-[10px] bg-white px-2 py-0.5 rounded border border-emerald-300 font-mono text-[#1B4D3E] font-bold">
            አልፈውዝ ማዕከል
          </span>
        </div>

        {/* Submissions List */}
        <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
          {submissions.length === 0 ? (
            <div className="text-center py-10 px-4 bg-gray-50 rounded-xl border border-dashed border-gray-300 space-y-2">
              <Inbox className="w-10 h-10 text-gray-400 mx-auto stroke-1" />
              <p className="text-xs font-bold text-gray-600">እስካሁን ምንም የተረከቡት ውል የለም</p>
              <p className="text-[11px] text-gray-500 max-w-sm mx-auto">
                ኡስታዞች ቅጹን ሞልተው «ውሉን ለአስተዳዳሪው አስረክብ» ሲሉ ወይም በዋትስአፕ/ኢሜይል ሲልኩ እዚህ መዝገብ ላይ ይመዘገባል።
              </p>
            </div>
          ) : (
            submissions.map((sub) => {
              const formattedDate = new Date(sub.submittedAt).toLocaleString('am-ET', {
                dateStyle: 'medium',
                timeStyle: 'short',
              });

              return (
                <div
                  key={sub.id}
                  onClick={() => {
                    onSelectContract(sub.contractData);
                    onClose();
                  }}
                  className="group p-3.5 bg-white border border-gray-200 hover:border-[#1B4D3E] rounded-xl transition-all hover:shadow-md cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-xs sm:text-sm text-[#1B4D3E]">
                        {sub.ustazName}
                      </span>
                      <span className="text-[10px] bg-[#E6F0ED] text-[#1B4D3E] font-mono px-2 py-0.5 rounded border border-[#1B4D3E]/20">
                        {sub.contractId}
                      </span>
                      <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-1.5 py-0.5 rounded">
                        ✓ የተረከበ
                      </span>
                    </div>

                    <div className="flex items-center gap-3 text-[11px] text-gray-600 flex-wrap">
                      <span className="flex items-center gap-1">
                        <Phone className="w-3 h-3 text-gray-400" />
                        {sub.phone || 'ስልክ የለም'}
                      </span>
                      <span>•</span>
                      <span>{sub.studentCount} ተማሪዎች</span>
                      <span>•</span>
                      <span className="font-bold text-[#1B4D3E]">
                        {sub.grossSalary.toLocaleString()} ብር/ወር
                      </span>
                      <span>•</span>
                      <span className="text-gray-400 font-mono text-[10px]">{formattedDate}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        window.open(getAdminWhatsAppUrl(sub.contractData), '_blank');
                      }}
                      title="በዋትስአፕ መልዕክት ክፈት"
                      className="p-2 text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg text-xs"
                    >
                      <MessageSquare className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        window.location.href = getAdminMailtoUrl(sub.contractData);
                      }}
                      title="በኢሜይል ክፈት"
                      className="p-2 text-[#1B4D3E] bg-[#E6F0ED] hover:bg-[#d6e8e2] rounded-lg text-xs"
                    >
                      <Mail className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => handleDelete(sub.id, e)}
                      title="አጥፋ"
                      className="p-2 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg text-xs transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="pt-2 border-t border-gray-200 flex items-center justify-between text-xs text-gray-500">
          <span>* ማንኛውንም ውል በመጫን ሙሉውን ሰነድ መመልከት እና ፒዲኤፍ ማውረድ ይችላሉ።</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-lg font-bold transition-colors"
          >
            ዝጋ
          </button>
        </div>
      </div>
    </div>
  );
};
