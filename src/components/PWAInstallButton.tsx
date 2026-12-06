import React, { useState } from 'react';
import { Download, Smartphone, CheckCircle2, X, Share2, PlusSquare, Monitor } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import alfewzLogo from '../assets/images/alfewz_logo_1786540686384.jpg';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  // If already installed as standalone PWA
  if (isInstalled) {
    return (
      <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-emerald-800 bg-emerald-50 rounded-lg border border-emerald-200">
        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
        <span className="text-[11px]">አፕሊኬሽኑ ተጭኗል</span>
      </div>
    );
  }

  const handleInstallClick = async () => {
    if (isInstallable) {
      const outcome = await install();
      if (!outcome) {
        setShowGuide(true);
      }
    } else {
      setShowGuide(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleInstallClick}
        title="አፕሊኬሽኑን በስልክዎ ወይም በኮምፒውተርዎ ላይ ይጫኑ (Install App)"
        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-bold bg-[#1B4D3E] hover:bg-[#153e32] text-amber-300 shadow-sm border border-amber-400/40 transition-all hover:scale-102 cursor-pointer"
      >
        <Download className="w-3.5 h-3.5 text-amber-300 animate-bounce" />
        <span>አፕሊኬሽኑን ጫን (Install)</span>
      </button>

      {/* Installation Guide Modal (for iOS or browsers without native prompt) */}
      {showGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-md w-full p-5 sm:p-6 shadow-2xl border border-gray-200 space-y-4 font-sans relative my-6 animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-gray-200 pb-3">
              <div className="flex items-center gap-3">
                <img
                  src={alfewzLogo}
                  alt="አልፈውዝ"
                  className="w-10 h-10 rounded-xl object-cover border border-[#1B4D3E]/30 shadow-xs"
                />
                <div>
                  <h3 className="text-base font-bold text-[#1B4D3E] font-serif">
                    አፕሊኬሽኑን በስልክዎ ላይ ይጫኑ
                  </h3>
                  <p className="text-xs text-gray-500">
                    Alfewz Contract App Installation Guide
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Direct action if installable */}
            {isInstallable && (
              <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-center space-y-2">
                <p className="text-xs font-medium text-emerald-900">
                  አፕሊኬሽኑን በቀጥታ በስልክዎ/ኮምፒውተርዎ ላይ ለመጫን ዝግጁ ነው፦
                </p>
                <button
                  type="button"
                  onClick={async () => {
                    await install();
                    setShowGuide(false);
                  }}
                  className="w-full py-2.5 px-4 bg-[#1B4D3E] hover:bg-[#153e32] text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-md"
                >
                  <Download className="w-4 h-4 text-amber-300" />
                  <span>አሁን ጫን (Install Now)</span>
                </button>
              </div>
            )}

            {/* Step-by-step instructions based on device */}
            <div className="space-y-3 text-xs text-gray-700">
              {isIOS ? (
                /* iOS Safari instructions */
                <div className="space-y-2.5 bg-gray-50 p-3.5 rounded-xl border border-gray-200">
                  <div className="font-bold text-[#1B4D3E] flex items-center gap-1.5 text-sm">
                    <Smartphone className="w-4 h-4 text-[#1B4D3E]" />
                    <span>በ iPhone ወይም iPad ላይ ለመጫን፦</span>
                  </div>
                  <ol className="list-decimal list-inside space-y-2 text-gray-600 leading-relaxed">
                    <li>
                      በ Safari ብሮውዘር ታችኛው ክፍል የሚገኘውን <strong>«Share»</strong> (
                      <Share2 className="w-3.5 h-3.5 inline text-blue-600 mx-0.5" />) ምልክት ይጫኑ።
                    </li>
                    <li>
                      ወደ ታች ዝቅ ብለው <strong>«Add to Home Screen»</strong> (
                      <PlusSquare className="w-3.5 h-3.5 inline text-gray-800 mx-0.5" /> «ወደ ስክሪን
                      አክል») የሚለውን ይምረጡ።
                    </li>
                    <li>
                      ከላይ በስተቀኝ <strong>«Add»</strong> («አክል») የሚለውን ሲጫኑ አፑ ልክ እንደ ሌላ አፕሊኬሽን
                      በስልክዎ ስክሪን ላይ ይቀመጣል!
                    </li>
                  </ol>
                </div>
              ) : (
                /* Android / Chrome / PC instructions */
                <div className="space-y-2.5 bg-gray-50 p-3.5 rounded-xl border border-gray-200">
                  <div className="font-bold text-[#1B4D3E] flex items-center gap-1.5 text-sm">
                    <Smartphone className="w-4 h-4 text-[#1B4D3E]" />
                    <span>በ Android ስልክ ወይም Chrome ብሮውዘር ላይ፦</span>
                  </div>
                  <ol className="list-decimal list-inside space-y-2 text-gray-600 leading-relaxed">
                    <li>
                      በብሮውዘሩ የላይኛው ቀኝ ጥግ የሚገኙትን <strong>ሶስት ነጥቦች (⋮)</strong> ይጫኑ።
                    </li>
                    <li>
                      <strong>«Install app»</strong> ወይም <strong>«Add to Home screen»</strong> («አፑን
                      ጫን» / «ወደ ዋና ገጽ አክል») የሚለውን ይምረጡ።
                    </li>
                    <li>
                      <strong>«Install»</strong> የሚለውን ያረጋግጡ። አፕሊኬሽኑ በስልክዎ ላይ ተጭኖ ያለ ኢንተርኔትም
                      ይሰራል።
                    </li>
                  </ol>

                  <div className="pt-2 border-t border-gray-200 text-[11px] text-gray-500 flex items-center gap-1.5">
                    <Monitor className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                    <span>በኮምፒውተር ከሆነም በአድራሻ አሞሌው (URL bar) በስተቀኝ የኮምፒውተር ወይም የመጫኛ ምልክቱን ይጫኑ።</span>
                  </div>
                </div>
              )}

              {/* Benefits Banner */}
              <div className="bg-[#E6F0ED] p-3 rounded-xl border border-[#1B4D3E]/20 text-[11px] text-[#1B4D3E] space-y-1">
                <div className="font-bold">የአፕሊኬሽኑ ጥቅሞች፦</div>
                <ul className="list-disc list-inside space-y-0.5 text-slate-700">
                  <li>ኢንተርኔት በማይኖርበት ጊዜም ውሎችን መሙላትና ማስቀመጥ ይቻላል</li>
                  <li>በሙሉ ስክሪን ልክ እንደ ተፈጥሯዊ አፕሊኬሽን (Full Screen) ይሰራል</li>
                  <li>በአንድ ጠቅታ ከስልክዎ መክፈት ያስችላል</li>
                </ul>
              </div>
            </div>

            {/* Footer */}
            <div className="pt-2 border-t border-gray-200 flex justify-end">
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-xl font-bold text-xs transition-colors"
              >
                ተረድቻለሁ (ዝጋ)
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
