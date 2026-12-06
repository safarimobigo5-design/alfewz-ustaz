import React, { useState, useEffect, useMemo } from 'react';
import { ContractData } from '../types';
import { Check, X, ShieldCheck, QrCode, ExternalLink, Send, Lock } from 'lucide-react';
import QRCode from 'qrcode';
import alfewzLogo from '../assets/images/alfewz_logo_1786540686384.jpg';
import alfewzStampSeal from '../assets/images/alfewz_stamp_seal_1786541181448.jpg';
import { getVerificationUrl, validateContractForSubmission } from '../utils/contractSubmission';

interface ContractDocumentViewProps {
  contract: ContractData;
  onSubmitContract?: () => void;
}

export const ContractDocumentView: React.FC<ContractDocumentViewProps> = ({ contract, onSubmitContract }) => {
  const { center, ustaz, guarantor, agreements, calculation, finalConfirmation } = contract;
  const validation = validateContractForSubmission(contract);

  // Selected subjects list
  const selectedSubjectsList = [
    ustaz.subjects.quranReading && 'ቁርአን ንባብ',
    ustaz.subjects.tajweed && 'ተጅዊድ',
    ustaz.subjects.hifz && 'ሒፍዝ',
    ustaz.subjects.qaidaNoorania && 'ቃዒደቱ ኑራኒያ',
    ustaz.subjects.islamicEducation && 'የእስልምና ትምህርት',
    ustaz.subjects.other && `ሌላ፦ ${ustaz.subjects.other}`,
  ].filter(Boolean);

  const grossSalary = calculation.studentCount * calculation.ratePerStudent;
  const firstMonthSalary80 = grossSalary * 0.8;

  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string>('');

  const verificationUrl = useMemo(() => {
    return getVerificationUrl(contract);
  }, [contract]);

  useEffect(() => {
    let isMounted = true;
    QRCode.toDataURL(verificationUrl, {
      width: 280,
      margin: 1,
      color: {
        dark: '#000000', // Pure black for 100% optical readability across all phone cameras
        light: '#ffffff', // Pure white
      },
      errorCorrectionLevel: 'H', // High error tolerance (30%)
    })
      .then((url) => {
        if (isMounted) setQrCodeDataUrl(url);
      })
      .catch((err) => {
        console.error('Failed to generate verification QR code:', err);
      });

    return () => {
      isMounted = false;
    };
  }, [verificationUrl]);

  const renderCheckBadge = (isAgreed: boolean) => {
    return isAgreed ? (
      <span className="inline-flex items-center gap-1 text-[#1B4D3E] bg-[#E6F0ED] border border-[#1B4D3E]/30 font-bold text-xs px-2.5 py-0.5 rounded">
        <Check className="w-3.5 h-3.5 text-[#1B4D3E] stroke-[3]" />
        ☑ እስማማለሁ (Agreed)
      </span>
    ) : (
      <span className="inline-flex items-center gap-1 text-rose-800 bg-rose-50 border border-rose-300 font-bold text-xs px-2.5 py-0.5 rounded">
        <X className="w-3.5 h-3.5 text-rose-700 stroke-[3]" />
        ☐ አልስማማም (Disagreed)
      </span>
    );
  };

  return (
    <div className="max-w-4xl mx-auto my-4 sm:my-6">
      {/* Container styled like a real paper sheet with high density */}
      <div
        id="printable-contract-document"
        className="bg-white text-[#2D3436] rounded-lg shadow-md border border-gray-300 p-6 sm:p-10 space-y-6 font-serif leading-relaxed print:shadow-none print:border-none print:p-0 print:m-0"
      >
        {/* Official Letterhead Header */}
        <div className="border-b-2 border-[#1B4D3E] pb-4 text-center space-y-2 relative">
          <div className="flex items-center justify-between font-mono text-xs text-gray-600 mb-1">
            <span>የውል መለያ ቁጥር፦ <strong className="text-[#1B4D3E]">{center.contractId || '—'}</strong></span>
            <span>ቀን፦ <strong className="text-[#1B4D3E]">{center.startDate || '—'}</strong></span>
          </div>

          {/* Logo & Bismillah */}
          <div className="flex flex-col items-center justify-center space-y-1">
            <img
              src={alfewzLogo}
              alt="አልፈውዝ የቁርኣን ማዕከል - ALFEWZ QUREAN CENTER Logo"
              className="h-20 sm:h-24 object-contain rounded-full border-2 border-[#1B4D3E]/30 p-1 bg-white shadow-xs"
              crossOrigin="anonymous"
              loading="eager"
            />
            <div className="inline-block border-b border-[#1B4D3E] pb-0.5 mt-1">
              <span className="text-xs font-sans uppercase tracking-widest text-[#1B4D3E] font-bold">
                ቢስሚላሂር ረሕማኒር ረሒም (ቢስሚላህ)
              </span>
            </div>
          </div>

          <h1 className="text-xl sm:text-2xl font-black text-[#1B4D3E] tracking-tight font-serif pt-1">
            {center.name || 'አልፈውዝ የቁርኣን ማዕከል (ALFEWZ QUREAN CENTER)'}
          </h1>
          <h2 className="text-sm sm:text-base font-bold text-[#2D3436]">
            የኦንላይን ቁርአን እና የዲን ትምህርት ኡስታዞች የሥራ ውል እና የስምምነት ቅጽ
          </h2>

          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs font-medium text-[#1B4D3E] pt-1">
            <span className="inline-flex items-center gap-1 font-bold">
              📞 ስልክ/ዋትሳፕ፦ <a href="https://wa.me/251930319762" target="_blank" rel="noopener noreferrer" className="hover:underline font-mono text-[#0088cc]">0930319762</a> / <a href="tel:0967808285" className="hover:underline font-mono">0967808285</a>
            </span>
            <span>•</span>
            <span className="inline-flex items-center gap-1 font-bold">
              ✈️ ቴሌግራም፦ <a href="https://t.me/+251930319762" target="_blank" rel="noopener noreferrer" className="hover:underline font-mono text-[#0088cc]">0930319762</a>
            </span>
            <span>•</span>
            <span className="inline-flex items-center gap-1 font-bold">
              📢 ቴሌግራም ግሩፕ፦ <a href={center.telegramChannel || 'https://t.me/+JCkdKrZ9WoljZmFk'} target="_blank" rel="noopener noreferrer" className="text-[#0088cc] hover:underline font-mono font-bold">t.me/+JCkdKrZ9WoljZmFk</a>
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 text-xs font-sans bg-[#E6F0ED] p-2.5 rounded border border-[#1B4D3E]/20 text-left">
            <div>
              <span className="text-gray-500 block text-[10px]">የማዕከሉ ስም፦</span>
              <span className="font-bold text-[#1B4D3E]">{center.name || '—'}</span>
            </div>
            <div>
              <span className="text-gray-500 block text-[10px]">የውል መለያ ቁጥር፦</span>
              <span className="font-bold text-[#1B4D3E] font-mono">{center.contractId || '—'}</span>
            </div>
            <div>
              <span className="text-gray-500 block text-[10px]">የውል መጀመሪያ ቀን፦</span>
              <span className="font-bold text-[#1B4D3E] font-mono">{center.startDate || '—'}</span>
            </div>
            <div>
              <span className="text-gray-500 block text-[10px]">የውል ጊዜ፦</span>
              <span className="font-bold text-[#1B4D3E]">{center.duration || '—'}</span>
            </div>
          </div>
        </div>

        {/* SECTION 1: USTAZ INFO */}
        <section className="space-y-3 font-sans border-l-4 border-[#1B4D3E] pl-3 py-1 bg-gray-50/50">
          <h3 className="text-sm font-bold text-[#1B4D3E] border-b border-gray-200 pb-1 font-serif">
            ክፍል 1፡ የኡስታዙ መረጃ
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-xs">
            <div>
              <span className="text-gray-500">1. ሙሉ ስም፦</span>{' '}
              <span className="font-bold border-b border-gray-300 px-2 font-mono text-[#1B4D3E] min-w-[120px] inline-block">{ustaz.fullName || '—'}</span>
            </div>
            <div>
              <span className="text-gray-500">2. የአባት ስም፦</span>{' '}
              <span className="font-bold border-b border-gray-300 px-2 font-mono text-[#1B4D3E] min-w-[120px] inline-block">{ustaz.fatherName || '—'}</span>
            </div>
            <div>
              <span className="text-gray-500">3. ስልክ ቁጥር፦</span>{' '}
              <span className="font-bold border-b border-gray-300 px-2 font-mono text-[#1B4D3E] min-w-[120px] inline-block">{ustaz.phone || '—'}</span>
            </div>
            <div>
              <span className="text-gray-500">4. የመታወቂያ / ፓስፖርት ቁጥር፦</span>{' '}
              <span className="font-bold border-b border-gray-300 px-2 font-mono text-[#1B4D3E] min-w-[120px] inline-block">{ustaz.idPassportNumber || '—'}</span>
            </div>
            <div>
              <span className="text-gray-500">5. ቴሌግራም ቁጥር / Username፦</span>{' '}
              <span className="font-bold border-b border-gray-300 px-2 font-mono text-[#1B4D3E] min-w-[120px] inline-block">{ustaz.telegramUsername || '—'}</span>
            </div>
            <div>
              <span className="text-gray-500">6. ዋትስአፕ ቁጥር፦</span>{' '}
              <span className="font-bold border-b border-gray-300 px-2 font-mono text-[#1B4D3E] min-w-[120px] inline-block">{ustaz.whatsappNumber || '—'}</span>
            </div>
            <div className="sm:col-span-2">
              <span className="text-gray-500">7. የሚኖሩበት ከተማ፦</span>{' '}
              <span className="font-bold border-b border-gray-300 px-2 font-mono text-[#1B4D3E] min-w-[120px] inline-block">{ustaz.city || '—'}</span>
            </div>
          </div>

          <div className="pt-2 text-xs">
            <span className="text-gray-600 font-bold">8. የሚያስተምሩት የትምህርት ዘርፍ፦</span>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-1.5">
              {[
                { key: 'quranReading', label: 'ቁርአን ንባብ' },
                { key: 'tajweed', label: 'ተጅዊድ' },
                { key: 'hifz', label: 'ሒፍዝ' },
                { key: 'qaidaNoorania', label: 'ቃዒደቱ ኑራኒያ' },
                { key: 'islamicEducation', label: 'የእስልምና ትምህርት' },
              ].map((subj) => {
                const isChecked = Boolean(ustaz.subjects[subj.key as keyof typeof ustaz.subjects]);
                return (
                  <div key={subj.key} className="flex items-center gap-1.5">
                    <span className={`w-3.5 h-3.5 rounded-2xs border flex items-center justify-center text-[10px] ${isChecked ? 'bg-[#1B4D3E] text-white font-bold' : 'border-gray-400'}`}>
                      {isChecked ? '✓' : ''}
                    </span>
                    <span className={isChecked ? 'font-bold text-[#2D3436]' : 'text-gray-600'}>
                      {subj.label}
                    </span>
                  </div>
                );
              })}
            </div>
            {ustaz.subjects.other && (
              <p className="mt-1 text-xs text-[#2D3436]">
                <span className="text-gray-500">ሌላ፦</span> <strong className="underline">{ustaz.subjects.other}</strong>
              </p>
            )}
          </div>
        </section>

        {/* SECTION 2: PURPOSE */}
        <section className="space-y-1.5 font-sans border-l-4 border-[#1B4D3E] pl-3 py-1 bg-gray-50/50 rounded-r">
          <h3 className="text-sm font-bold text-[#1B4D3E] border-b border-gray-200 pb-1 font-serif">
            ክፍል 2፡ የውሉ ዓላማ
          </h3>
          <p className="text-xs text-[#2D3436] leading-relaxed">
            ይህ ውል በማዕከሉ እና በኡስታዙ መካከል የኦንላይን ትምህርት አገልግሎትን በሙያዊ፣ በሥነ-ምግባራዊ እና በተጠያቂነት ለማካሄድ የሚደረግ የጋራ ስምምነት ነው።
          </p>
          <p className="text-xs font-bold text-[#1B4D3E]">
            ኡስታዙ የተማሪዎችን ትምህርት፣ ጊዜ፣ መረጃ እና የማዕከሉን ስም በኃላፊነት ለመጠበቅ እስማማለሁ።
          </p>
        </section>

        {/* SECTION 3: OBLIGATIONS */}
        <section className="space-y-2 font-sans border-l-4 border-[#1B4D3E] pl-3 py-1 bg-gray-50/50 rounded-r">
          <div className="flex items-center justify-between border-b border-gray-200 pb-1">
            <h3 className="text-sm font-bold text-[#1B4D3E] font-serif">
              ክፍል 3፡ የኡስታዙ ዋና ግዴታዎች
            </h3>
            {renderCheckBadge(agreements.section3_obligations)}
          </div>
          <ol className="list-decimal list-inside text-xs text-[#2D3436] space-y-1 pl-1">
            <li>ተማሪዎችን በተመደበለት ሰዓት ማስተማር አለበት።</li>
            <li>የትምህርት ሰዓትን ማክበር አለበት።</li>
            <li>የZoom/Google Meet/ሌላ የትምህርት ሊንክ በተወሰነው ሰዓት ማቅረብ አለበት።</li>
            <li>በትምህርት ጊዜ ተማሪውን በትክክል መከታተል አለበት።</li>
            <li>የተማሪውን የትምህርት ሂደት በየጊዜው መመዝገብ አለበት።</li>
            <li>ተማሪ ካልገባ፣ ከዘገየ ወይም ችግር ካለ ለማዕከሉ ማሳወቅ አለበት።</li>
            <li>ያለማዕከሉ ፈቃድ ተማሪን ከማዕከሉ ውጭ በግል ማስተማር አይችልም።</li>
            <li>የተማሪዎችን የግል መረጃ ለሌላ ሰው መስጠት አይችልም።</li>
          </ol>
        </section>

        {/* SECTION 4: STUDENT COUNT */}
        <section className="space-y-1.5 font-sans border-l-4 border-[#1B4D3E] pl-3 py-1 bg-gray-50/50 rounded-r">
          <div className="flex items-center justify-between border-b border-gray-200 pb-1">
            <h3 className="text-sm font-bold text-[#1B4D3E] font-serif">
              ክፍል 4፡ የተማሪ ብዛት
            </h3>
            {renderCheckBadge(agreements.section4_studentCount)}
          </div>
          <p className="text-xs text-[#2D3436]">
            ኡስታዙ በማዕከሉ የተመደበለትን የተማሪ ብዛት በተገቢው ጥራት ማስተማር ይገባዋል።
          </p>
          <p className="text-xs text-[#2D3436]">
            በመጀመሪያ የሚመደበው የተማሪ ብዛት ከ5 ተማሪዎች በታች እንዳይሆን የሚለው የማዕከሉ የሥራ አደረጃጀት መርህ ነው። ይህ በተማሪ ምደባ እና በማዕከሉ አቅም መሠረት ሊለያይ ይችላል።ሆኖም ከ5 በታች ማስተማር አይፈቀድም።
          </p>
        </section>

        {/* SECTION 5: SALARY & PAYMENT */}
        <section className="space-y-2 font-sans border-l-4 border-[#1B4D3E] pl-3 py-1 bg-gray-50/50 rounded-r">
          <div className="flex items-center justify-between border-b border-gray-200 pb-1">
            <h3 className="text-sm font-bold text-[#1B4D3E] font-serif">
              ክፍል 5፡ የክፍያ እና የደመወዝ ስርዓት
            </h3>
            {renderCheckBadge(agreements.section5_salarySystem)}
          </div>
          <div className="text-xs text-[#2D3436] space-y-1.5">
            <p className="font-bold text-[#1B4D3E]">5.1 የኡስታዝ ወርሃዊ ክፍያ</p>
            <p>
              አንድ ተማሪ በሳምንት 5 ቀን፣ በቀን 30 ደቂቃ ሲማር፣ የኡስታዙ ወርሃዊ የትምህርት ክፍያ 900 ብር ነው።
            </p>
            <p>
              የኡስታዙ የሚከፈለው ገንዘብ በማዕከሉ የተወሰነው የደመወዝ/የተማሪ ክፍያ ስሌት መሠረት ይሆናል።
            </p>
            <p className="font-bold text-[#1B4D3E] pt-0.5">5.2 የትምህርት ቀናት</p>
            <p>
              የሚከፈለው ክፍያ ተማሪው በተማረበት እና ኡስታዙ ትምህርቱን በትክክል ባከናወነበት ቀን/ሰዓት መሠረት ይመዘገባል። <strong>እሁድ እና ጁሙአ ሲቀር</strong>
            </p>
            <div className="bg-[#E6F0ED] p-2 rounded border border-[#1B4D3E]/30 text-xs font-bold text-[#1B4D3E] inline-block font-mono">
              የክፍያ ስሌት፦ የተማሪ ብዛት ({calculation.studentCount}) × በአንድ ተማሪ የሚከፈለው የኡስታዝ ድርሻ ({calculation.ratePerStudent} ብር) = የኡስታዙ ክፍያ ({grossSalary.toLocaleString()} ብር)
            </div>
          </div>
        </section>

        {/* SECTION 6: SALARY DEPOSIT & PAYMENT RULES */}
        <section className="space-y-2 font-sans border-l-4 border-[#1B4D3E] pl-3 py-1 bg-gray-50/50 rounded-r">
          <div className="flex items-center justify-between border-b border-gray-200 pb-1">
            <h3 className="text-sm font-bold text-[#1B4D3E] font-serif">
              ክፍል 6፡ የመጀመሪያ ወር የደመወዝ ማስያዣ እና የክፍያ ድንጋጌዎች
            </h3>
            {renderCheckBadge(agreements.section6_salaryDeposit)}
          </div>
          <p className="text-xs text-[#2D3436]">
            የመጀመሪያ ወር የኡስታዙ የተጣራ ደመወዝ 80% ({firstMonthSalary80.toLocaleString()} ብር) ይከፈላል።
          </p>
          <p className="text-xs text-[#2D3436]">
            ዋስ 2000 ከፍሎ መጀመር ይችላሉ፤ ከወር ደሞዝ ይቀነሳል። ኡስታዙ ውሉን በተስማማበት መንገድ በአግባቡ አጠናቆ ከማዕከሉ ጋር ሲለያይ፣ ተገቢ የሆነው ቀሪው በውሉ መሠረት ይመለስለታል።
          </p>
          <div className="bg-emerald-50/80 border border-emerald-200/80 rounded p-2 text-xs space-y-1 text-[#2D3436]">
            <p className="font-bold text-[#1B4D3E]">የተማሪዎች ክፍያ እና አቆጣጠር ድንጋጌዎች፦</p>
            <ul className="list-disc list-inside space-y-0.5 text-xs text-[#2D3436]">
              <li>ክፍያ የሚጀምረው ተማሪው ከጀመረበት ቀን እስከ ወሩ መጨረሻ ይሆናል።</li>
              <li>ተማሪው የተማረበት ጊዜ ከ15 ቀን በታች ከሆነ ክፍያው በቀጣይ ወር የሚከፈል ይሆናል።</li>
              <li>ተማሪ ከ4 ቀን በላይ ከጠፋ / ካልተማረ ክፍያ አይታሰብም።</li>
            </ul>
          </div>
          <p className="text-xs font-bold text-[#1B4D3E]">
            ከዚህ ውል ጋር የሚጣረስ ማስያዣ/ቅናሽ አይፈጸምም።
          </p>
        </section>

        {/* SECTION 7: PUNCTUALITY & PENALTY TABLE */}
        <section className="space-y-2 font-sans border-l-4 border-[#1B4D3E] pl-3 py-1 bg-gray-50/50 rounded-r">
          <div className="flex items-center justify-between border-b border-gray-200 pb-1">
            <h3 className="text-sm font-bold text-[#1B4D3E] font-serif">
              ክፍል 7፡ የሰዓት አክብሮት እና መዘግየት
            </h3>
            {renderCheckBadge(agreements.section7_punctuality)}
          </div>
          <p className="text-xs text-[#2D3436]">
            ኡስታዙ በተመደበለት ሰዓት በመስመር /በኦንላይን ተዘጋጅቶ መገኘት አለበት።
          </p>
          <p className="text-xs text-[#2D3436]">
            ያለበቂ ምክንያት መዘግየት ወይም ትምህርት ማሳለፍ የሥራ ግዴታን እንደመጣስ ይቆጠራል።
          </p>

          <div className="pt-1">
            <p className="text-xs font-bold text-[#1B4D3E] mb-1 font-mono">የመዘግየት መዝገብ (Penalty Table)፦</p>
            <table className="w-full text-xs border border-gray-300 text-left border-collapse">
              <thead>
                <tr className="bg-gray-100 border-b border-gray-300 text-[#1B4D3E] font-mono">
                  <th className="py-1 px-2.5 border-r border-gray-300 font-bold">የመዘግየት ጊዜ</th>
                  <th className="py-1 px-2.5 font-bold">የተፈቀደው እርምጃ / ቅናሽ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 font-mono">
                <tr>
                  <td className="py-1 px-2.5 border-r border-gray-300">ከ 3 - 5 ደቂቃ</td>
                  <td className="py-1 px-2.5 font-bold text-[#1B4D3E]">2.61 ብር</td>
                </tr>
                <tr>
                  <td className="py-1 px-2.5 border-r border-gray-300">ከ 5 - 10 ደቂቃ</td>
                  <td className="py-1 px-2.5 font-bold text-[#1B4D3E]">5.22 ብር</td>
                </tr>
                <tr>
                  <td className="py-1 px-2.5 border-r border-gray-300">10 - 15 ደቂቃ</td>
                  <td className="py-1 px-2.5 font-bold text-[#1B4D3E]">10.44 ብር</td>
                </tr>
                <tr>
                  <td className="py-1 px-2.5 border-r border-gray-300">15 ደቂቃ በላይ</td>
                  <td className="py-1 px-2.5 font-bold text-rose-700">በማዕከሉ የዲሲፕሊን መመሪያ መሠረት</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* SECTION 8: ABSENCE */}
        <section className="space-y-1.5 font-sans border-l-4 border-[#1B4D3E] pl-3 py-1 bg-gray-50/50 rounded-r">
          <div className="flex items-center justify-between border-b border-gray-200 pb-1">
            <h3 className="text-sm font-bold text-[#1B4D3E] font-serif">
              ክፍል 8፡ የትምህርት መቅረት
            </h3>
            {renderCheckBadge(agreements.section8_absence)}
          </div>
          <p className="text-xs text-[#2D3436]">
            ኡስታዙ ትምህርት መስጠት ካልቻለ፣ ከተመደበው ጊዜ በፊት ለማዕከሉ ማሳወቅ አለበት።
          </p>
          <p className="text-xs text-[#2D3436]">
            ያለፈቃድ ትምህርት መቅረት በተደጋጋሚ ከተፈጸመ የሥራ ስነ-ሥርዓት እርምጃ ይወሰዳል።
          </p>
        </section>

        {/* SECTION 9: ETHICS */}
        <section className="space-y-1.5 font-sans border-l-4 border-[#1B4D3E] pl-3 py-1 bg-gray-50/50 rounded-r">
          <div className="flex items-center justify-between border-b border-gray-200 pb-1">
            <h3 className="text-sm font-bold text-[#1B4D3E] font-serif">
              ክፍል 9፡ የተማሪ ጥበቃ እና ሥነ-ምግባር
            </h3>
            {renderCheckBadge(agreements.section9_ethics)}
          </div>
          <p className="text-xs font-bold text-[#1B4D3E]">ኡስታዙ በተማሪ ላይ፦</p>
          <ul className="list-disc list-inside text-xs text-[#2D3436] space-y-1 pl-1">
            <li>አግባብ ያልሆነ የግል ግንኙነት አይመሠርትም።</li>
            <li>የተማሪን ፎቶ፣ ቪዲዮ፣ ስልክ ቁጥር ወይም ሌላ የግል መረጃ ያለፈቃድ አያሰራጭም።</li>
            <li>ከተማሪው ወይም ከወላጅ/አሳዳጊው ጋር የገንዘብ ግንኙነት የማዕከሉን ፈቃድ ሳያገኝ ማድረግ አይፈቀድም።</li>
          </ul>
        </section>

        {/* SECTION 10: CENTER OBLIGATIONS */}
        <section className="space-y-1.5 font-sans border-l-4 border-[#1B4D3E] pl-3 py-1 bg-gray-50/50 rounded-r">
          <div className="flex items-center justify-between border-b border-gray-200 pb-1">
            <h3 className="text-sm font-bold text-[#1B4D3E] font-serif">
              ክፍል 10፡ የማዕከሉ የሥራ ግዴታዎች
            </h3>
            {renderCheckBadge(agreements.section10_centerObligations)}
          </div>
          <p className="text-xs font-bold text-[#1B4D3E]">ማዕከሉ፦</p>
          <ol className="list-decimal list-inside text-xs text-[#2D3436] space-y-1 pl-1">
            <li>ለኡስታዙ የተማሪ ምደባ ያደርጋል።</li>
            <li>የትምህርት ሰዓትና የሥራ መርሃ-ግብር ያሳውቃል።</li>
            <li>በውሉ መሠረት የኡስታዙን ክፍያ ይፈጽማል።</li>
            <li>የተማሪዎችን መረጃ በተገቢው ሁኔታ ይጠብቃል።</li>
            <li>የሥራ ችግሮችን ከኡስታዙ ጋር በውይይት ለመፍታት ይሞክራል።</li>
          </ol>
        </section>

        {/* SECTION 11: CONFIDENTIALITY */}
        <section className="space-y-1.5 font-sans border-l-4 border-[#1B4D3E] pl-3 py-1 bg-gray-50/50 rounded-r">
          <div className="flex items-center justify-between border-b border-gray-200 pb-1">
            <h3 className="text-sm font-bold text-[#1B4D3E] font-serif">
              ክፍል 11፡ ሚስጥራዊነት
            </h3>
            {renderCheckBadge(agreements.section11_confidentiality)}
          </div>
          <p className="text-xs text-[#2D3436]">
            ኡስታዙ በሥራው ምክንያት ያገኘውን የተማሪ፣ የወላጅ፣ የማዕከል እና የሥራ መረጃ ለሶስተኛ ወገን ያለፈቃድ አያስተላልፍም።
          </p>
          <p className="text-xs text-[#2D3436]">
            ይህ ግዴታ የሥራ ውሉ ከተጠናቀቀ በኋላም በሚመለከተው የህግ ወሰን ውስጥ ይቀጥላል።
          </p>
        </section>

        {/* SECTION 13: GUARANTOR INFO */}
        <section className="space-y-2 font-sans border-l-4 border-amber-500 pl-3 py-1 bg-amber-50/30 rounded-r">
          <div className="flex items-center justify-between border-b border-gray-200 pb-1">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-[#1B4D3E] font-serif">
                ክፍል 13፡ የብር ዋስ / ዋስትና መረጃ
              </h3>
              <span className="text-[10px] font-bold bg-amber-200 text-amber-900 px-1.5 py-0.5 rounded border border-amber-300">
                የግዴታ ዋስ
              </span>
            </div>
            {renderCheckBadge(guarantor.agreed)}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-xs">
            <div>
              <span className="text-gray-500">የዋስ ሙሉ ስም፦</span>{' '}
              <span className="font-bold border-b border-gray-300 px-2 font-mono text-[#1B4D3E] min-w-[120px] inline-block">{guarantor.fullName || '—'}</span>
            </div>
            <div>
              <span className="text-gray-500">የዋስ ስልክ ቁጥር፦</span>{' '}
              <span className="font-bold border-b border-gray-300 px-2 font-mono text-[#1B4D3E] min-w-[120px] inline-block">{guarantor.phone || '—'}</span>
            </div>
            <div>
              <span className="text-gray-500">የዋስ መታወቂያ ቁጥር፦</span>{' '}
              <span className="font-bold border-b border-gray-300 px-2 font-mono text-[#1B4D3E] min-w-[120px] inline-block">{guarantor.idNumber || '—'}</span>
            </div>
            <div>
              <span className="text-gray-500">የዋስ አድራሻ፦</span>{' '}
              <span className="font-bold border-b border-gray-300 px-2 font-mono text-[#1B4D3E] min-w-[120px] inline-block">{guarantor.address || '—'}</span>
            </div>
            <div className="sm:col-span-2">
              <span className="text-gray-500">ከኡስታዙ ጋር ያለው ግንኙነት፦</span>{' '}
              <span className="font-bold border-b border-gray-300 px-2 font-mono text-[#1B4D3E] min-w-[120px] inline-block">{guarantor.relationship || '—'}</span>
            </div>
          </div>

          <div className="bg-[#E6F0ED] p-2.5 rounded border border-[#1B4D3E]/20 text-xs italic space-y-1">
            <p className="font-bold text-[#1B4D3E] not-italic">የዋስ ማረጋገጫ</p>
            <p className="text-[#2D3436]">
              እኔ ከላይ ስሜ የተጠቀሰው ዋስ፣ ኡስታዝ <strong className="not-italic text-[#1B4D3E] underline font-mono">{ustaz.fullName || '—'}</strong> ከማዕከሉ ጋር በሚያደርገው የሥራ ውል ላይ የሚጠየቀውን የዋስትና ሚና ተረድቼ የግል መረጃዬን በፈቃዴ አቅርቤአለሁ።
            </p>
          </div>
        </section>

        {/* SECTION 14 & 15: TERMINATION & DISPUTES */}
        <section className="space-y-2 font-sans border-l-4 border-[#1B4D3E] pl-3 py-1 bg-gray-50/50 rounded-r">
          <h3 className="text-sm font-bold text-[#1B4D3E] border-b border-gray-200 pb-1 font-serif">
            ክፍል 14፡ የውል ማቋረጥ
          </h3>
          <p className="text-xs text-[#2D3436]">ውሉ ሊቋረጥ የሚችለው፦</p>
          <ol className="list-decimal list-inside text-xs text-[#2D3436] space-y-1 pl-1">
            <li>በሁለቱም ወገኖች የጋራ ስምምነት፤</li>
            <li>ከባድ የሥራ ጥፋት ሲፈጸም፤</li>
            <li>ተደጋጋሚ የሥራ መቅረት/መዘግየት ሲከሰት፤</li>
            <li>ተማሪ ደህንነት ወይም የማዕከሉ ስም ላይ ከባድ ጉዳት የሚያደርስ ተግባር ሲፈጸም፤</li>
            <li>ሌላ የህግ የማቋረጫ ምክንያት ሲኖር፤</li>
            <li>የኢንተርኔት/ኔቶርክ መቆራረጥ ካለ</li>
          </ol>

          <div className="mt-2 p-2.5 bg-rose-50 border border-rose-300 rounded text-xs text-rose-950 font-semibold">
            <strong className="text-rose-800 block mb-0.5">የ3 ወር ቆይታ እና የ1,000 ብር ቅጣት ድንጋጌ (ግዴታ)፦</strong>
            ማንኛውም ኡስታዝ የሥራ ውሉን ከጀመረበት ቀን አንስቶ <strong>3 ወር ሳይሞላው</strong> እና በቦታው <strong>ብቁ ኡስታዝ ሳይተካ</strong> ከሥራ የሚወጣ ከሆነ <strong>1,000 ብር (አንድ ሺህ ብር)</strong> እንደሚቀጣ አውቆና ተስማምቶ መፈረም አለበት።
          </div>

          <h3 className="text-sm font-bold text-[#1B4D3E] border-b border-gray-200 pb-1 font-serif pt-2">
            ክፍል 15፡ የችግር አፈታት
          </h3>
          <p className="text-xs text-[#2D3436]">
            በኡስታዙ እና በማዕከሉ መካከል የሚፈጠር አለመግባባት በመጀመሪያ በውይይት እና በውስጣዊ የማስታረቅ ሂደት ለመፍታት ይሞከራል።
          </p>
        </section>

        {/* SECTION 16 & SIGNATURES BLOCK */}
        <section className="space-y-3 font-sans border-t-2 border-[#1B4D3E] pt-4">
          <h3 className="text-sm font-bold text-[#1B4D3E] border-b border-gray-200 pb-1 font-serif">
            ክፍል 16፡ የዲጂታል ፊርማ እና ማረጋገጫ
          </h3>
          <p className="text-xs text-[#2D3436] leading-relaxed">
            እኔ ከታች ስሜ የተጠቀሰው ኡስታዝ፣ በዚህ ውል ውስጥ የተዘረዘሩትን የሥራ ግዴታዎች፣ የክፍያ ስርዓት፣ የሰዓት መመሪያዎች፣ የተማሪ ጥበቃ፣ የዋስትና እና የውል ማቋረጥ ድንጋጌዎችን በጥንቃቄ አንብቤ ተረድቻለሁ።
          </p>

          {/* SIGNATURE BOXES GRID */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            {/* Ustaz Signature */}
            <div className="border border-gray-300 rounded p-2.5 text-center bg-gray-50 flex flex-col justify-between">
              <div>
                <p className="text-[10px] font-bold text-[#1B4D3E] uppercase tracking-wide">የኡስታዙ ማረጋገጫ</p>
                <p className="text-xs font-bold text-[#2D3436] mt-0.5">
                  {finalConfirmation.ustazFullName || ustaz.fullName || '—'}
                </p>
              </div>
              <div className="my-2 min-h-[60px] flex items-center justify-center border-b border-gray-300 pb-1">
                {finalConfirmation.digitalSignature ? (
                  <img
                    src={finalConfirmation.digitalSignature}
                    alt="Ustaz Signature"
                    className="max-h-14 object-contain"
                  />
                ) : (
                  <span className="text-[10px] text-gray-400 italic">ፊርማ አልተቀመጠም</span>
                )}
              </div>
              <div className="text-[10px] text-gray-500 font-mono">
                ቀን፦ <strong className="text-[#2D3436]">{finalConfirmation.signatureDate || '—'}</strong>
              </div>
            </div>

            {/* Guarantor Signature */}
            <div className="border border-gray-300 rounded p-2.5 text-center bg-gray-50 flex flex-col justify-between">
              <div>
                <p className="text-[10px] font-bold text-[#1B4D3E] uppercase tracking-wide">የዋስ ማረጋገጫ</p>
                <p className="text-xs font-bold text-[#2D3436] mt-0.5">
                  {guarantor.fullName || '—'}
                </p>
              </div>
              <div className="my-2 min-h-[60px] flex items-center justify-center border-b border-gray-300 pb-1">
                {guarantor.digitalSignature ? (
                  <img
                    src={guarantor.digitalSignature}
                    alt="Guarantor Signature"
                    className="max-h-14 object-contain"
                  />
                ) : (
                  <span className="text-[10px] text-gray-400 italic">ፊርማ አልተቀመጠም</span>
                )}
              </div>
              <div className="text-[10px] text-gray-500 font-mono">
                ቀን፦ <strong className="text-[#2D3436]">{guarantor.signatureDate || '—'}</strong>
              </div>
            </div>

            {/* Center Representative Signature & Seal */}
            <div className="border border-gray-300 rounded p-2.5 text-center bg-gray-50 flex flex-col justify-between relative overflow-hidden">
              <div>
                <p className="text-[10px] font-bold text-[#1B4D3E] uppercase tracking-wide">የማዕከሉ ማረጋገጫ እና ማህተም</p>
                <p className="text-xs font-bold text-[#2D3436] mt-0.5">
                  {center.representativeName || '—'}
                </p>
                <p className="text-[9px] text-gray-500">
                  {center.representativeRole || 'የማዕከሉ ተወካይ'}
                </p>
              </div>
              <div className="my-2 min-h-[64px] flex items-center justify-center border-b border-gray-300 pb-1 relative">
                {center.digitalSignature && (
                  <img
                    src={center.digitalSignature}
                    alt="Center Signature"
                    className="max-h-12 object-contain relative z-10"
                  />
                )}
                <img
                  src={alfewzStampSeal}
                  alt="የአልፈውዝ የቁርኣን ማዕከል ይፋዊ ማህተም"
                  className="w-20 h-20 object-contain absolute opacity-90 rotate-[-10deg] pointer-events-none z-0 mix-blend-multiply"
                  crossOrigin="anonymous"
                  loading="eager"
                />
              </div>
              <div className="text-[10px] text-gray-500 font-mono">
                ቀን፦ <strong className="text-[#2D3436]">{center.confirmationDate || '—'}</strong>
              </div>
            </div>
          </div>
        </section>

        {/* FINAL CONFIRMATION TICK BOXES */}
        <section className="bg-[#1B4D3E] text-white rounded-lg p-4 font-sans space-y-2 text-xs shadow-sm">
          <p className="font-bold text-amber-300 text-xs uppercase tracking-wider border-b border-white/20 pb-1">
            የመጨረሻ ማረጋገጫ ድንጋጌዎች
          </p>
          <div className="space-y-1 pt-0.5 font-mono">
            <div className="flex items-center gap-2">
              <span className={`w-3.5 h-3.5 rounded-2xs border flex items-center justify-center text-[9px] shrink-0 ${finalConfirmation.threeMonthPenaltyAccepted ? 'bg-amber-400 text-[#1B4D3E] font-black' : 'border-white/50 bg-white/10'}`}>
                {finalConfirmation.threeMonthPenaltyAccepted ? '✓' : ''}
              </span>
              <span className={finalConfirmation.threeMonthPenaltyAccepted ? 'font-bold text-amber-300' : 'text-gray-300'}>
                3 ወር ሳይሞላኝ እና ኡስታዝ ሳልተካ ከሥራ ብወጣ 1,000 ብር እንደምቀጣ አውቄ ተስማምቼ ፈርሜያለሁ።
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className={`w-3.5 h-3.5 rounded-2xs border flex items-center justify-center text-[9px] shrink-0 ${finalConfirmation.readAndUnderstood ? 'bg-amber-400 text-[#1B4D3E] font-black' : 'border-white/50 bg-white/10'}`}>
                {finalConfirmation.readAndUnderstood ? '✓' : ''}
              </span>
              <span className={finalConfirmation.readAndUnderstood ? 'font-bold text-white' : 'text-gray-300'}>
                የውሉን ሁሉንም ነጥቦች አንብቤ ተረድቻለሁ።
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className={`w-3.5 h-3.5 rounded-2xs border flex items-center justify-center text-[9px] shrink-0 ${finalConfirmation.informationCorrect ? 'bg-amber-400 text-[#1B4D3E] font-black' : 'border-white/50 bg-white/10'}`}>
                {finalConfirmation.informationCorrect ? '✓' : ''}
              </span>
              <span className={finalConfirmation.informationCorrect ? 'font-bold text-white' : 'text-gray-300'}>
                የሰጠሁት መረጃ ትክክለኛ ነው።
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className={`w-3.5 h-3.5 rounded-2xs border flex items-center justify-center text-[9px] shrink-0 ${finalConfirmation.voluntarilyAccepted ? 'bg-amber-400 text-[#1B4D3E] font-black' : 'border-white/50 bg-white/10'}`}>
                {finalConfirmation.voluntarilyAccepted ? '✓' : ''}
              </span>
              <span className={finalConfirmation.voluntarilyAccepted ? 'font-bold text-white' : 'text-gray-300'}>
                በፈቃዴ ይህን የሥራ ውል ተቀብያለሁ።
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-white/20 text-[11px] font-mono">
            <span>የኡስታዙ ስም፦ <strong className="text-amber-300">{finalConfirmation.ustazFullName || ustaz.fullName || '______'}</strong></span>
            <span>ቀን፦ <strong className="text-amber-300">{finalConfirmation.signatureDate || '______'}</strong></span>
          </div>
        </section>

        {/* SECTION 17: AUTHENTICATION QR CODE & SYSTEM VERIFICATION FOOTER */}
        <section className="border-t-2 border-[#1B4D3E] pt-4 mt-4 bg-gradient-to-r from-emerald-50/70 via-gray-50 to-emerald-50/70 rounded-xl p-4 border border-emerald-200/80 shadow-xs font-sans">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            {/* Left Details */}
            <div className="space-y-2 flex-1 text-left">
              <div className="flex items-center gap-2">
                <span className="p-1.5 rounded-lg bg-[#1B4D3E] text-white">
                  <ShieldCheck className="w-5 h-5" />
                </span>
                <div>
                  <h4 className="text-xs sm:text-sm font-bold text-[#1B4D3E] font-serif">
                    ይፋዊ የውል ማረጋገጫ (Official Contract Authentication)
                  </h4>
                  <p className="text-[10px] text-gray-500 font-mono tracking-wide">
                    ALFEWZ QURAN CENTER DIGITAL VERIFICATION
                  </p>
                </div>
              </div>

              <p className="text-[11px] text-[#2D3436] leading-relaxed">
                ይህ ውል በአልፈውዝ የቁርኣን ማዕከል ኦንላይን ሲስተም የተዘጋጀ እና የተመዘገበ ህጋዊ ሰነድ ነው። ከጎን የሚታየውን QR ኮድ በሞባይል ስልክ ካሜራ በመቃኘት (Scan) የውሉን ትክክለኛነት፣ የውል ቁጥር እና ዝርዝር መረጃ በማዕከሉ ይፋዊ ሲስተም ላይ በቀጥታ ማረጋገጥ ይችላሉ።
              </p>

              <div className="flex flex-wrap items-center gap-2 pt-1 font-mono text-[10px]">
                <span className="bg-white border border-emerald-300/80 px-2 py-0.5 rounded-md text-gray-800 shadow-2xs">
                  የውል ቁጥር፦ <strong className="text-[#1B4D3E]">{center.contractId || '______'}</strong>
                </span>
                <span className="bg-emerald-100/80 border border-emerald-300 px-2 py-0.5 rounded-md text-emerald-900 font-bold shadow-2xs">
                  ✓ በዲጂታል ሲስተም የተረጋገጠ (Verified)
                </span>
                <span className="bg-white border border-gray-300 px-2 py-0.5 rounded-md text-gray-700 shadow-2xs">
                  የተረጋገጠበት ቀን፦ <strong className="text-[#1B4D3E]">{center.startDate || finalConfirmation.signatureDate || '______'}</strong>
                </span>
              </div>

              <div className="pt-0.5 text-[9px] text-gray-500 truncate max-w-md font-mono flex items-center gap-1">
                <span>የማረጋገጫ ሊንክ፦</span>
                <a
                  href={verificationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#0088cc] underline hover:text-[#1B4D3E] inline-flex items-center gap-0.5 truncate"
                >
                  <span className="truncate">{verificationUrl}</span>
                  <ExternalLink className="w-2.5 h-2.5 shrink-0 ml-0.5" />
                </a>
              </div>
            </div>

            {/* Right QR Code */}
            <div className="flex flex-col items-center justify-center shrink-0 bg-white p-3 rounded-xl border-2 border-[#1B4D3E] shadow-sm text-center">
              <a
                href={verificationUrl}
                target="_blank"
                rel="noopener noreferrer"
                title="በስልክዎ ካሜራ ይቃኙ ወይም እዚህ ተጭነው ይክፈቱ"
                className="w-24 h-24 sm:w-28 sm:h-28 flex items-center justify-center relative bg-white group cursor-pointer"
              >
                {qrCodeDataUrl ? (
                  <img
                    src={qrCodeDataUrl}
                    alt="የውል ማረጋገጫ QR ኮድ (Contract Verification QR Code)"
                    className="w-full h-full object-contain group-hover:scale-105 transition-transform"
                  />
                ) : (
                  <div className="w-full h-full bg-gray-100 flex items-center justify-center text-[10px] text-gray-400">
                    QR በመጫን ላይ...
                  </div>
                )}
              </a>
              <span className="text-[9px] font-bold text-[#1B4D3E] uppercase tracking-wider font-mono mt-1.5 flex items-center gap-1">
                <QrCode className="w-3 h-3 text-[#1B4D3E]" />
                Scan / Click to Verify
              </span>
              <span className="text-[8px] text-gray-600 font-sans">
                የውል ትክክለኛነት ማረጋገጫ
              </span>
            </div>
          </div>
        </section>
      </div>

      {/* Submit Completed Contract Action Bar (Hidden during Print) */}
      {onSubmitContract && (
        <div className="p-4 sm:p-5 bg-gradient-to-r from-emerald-950 via-[#1B4D3E] to-emerald-900 text-white rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl print:hidden border-2 border-amber-400">
          <div className="space-y-1 text-center sm:text-left">
            <div className="font-bold text-sm sm:text-base text-amber-300 flex items-center justify-center sm:justify-start gap-2">
              <ShieldCheck className="w-5 h-5 text-amber-300" />
              <span>የተሞላውን ውል ለአስተዳዳሪው ማስረከብ ይፈልጋሉ?</span>
            </div>
            <p className="text-xs text-emerald-100/90">
              {validation.isValid
                ? 'ሁሉም መረጃዎች ተሟልተዋል — ውሉን በቀጥታ በPDF ወደ ማዕከሉ ቴሌግራም ግሩፕ (t.me/+JCkdKrZ9WoljZmFk) ይላኩ።'
                : `ለመላክ ገና (${validation.missingItems.length}) የዋስ መረጃዎች / ፊርማ / የ3 ወር ቅጣት ስምምነት ቀርተዋል።`}
            </p>
          </div>
          <button
            type="button"
            disabled={!validation.isValid}
            onClick={onSubmitContract}
            className={`w-full sm:w-auto px-6 py-3 font-bold text-sm rounded-xl transition-all shrink-0 flex items-center justify-center gap-2 ${
              validation.isValid
                ? 'bg-amber-400 hover:bg-amber-300 text-emerald-950 shadow-lg cursor-pointer'
                : 'bg-gray-600/70 text-gray-300 border border-gray-500 cursor-not-allowed opacity-75'
            }`}
          >
            {validation.isValid ? (
              <Send className="w-4 h-4 text-emerald-950" />
            ) : (
              <Lock className="w-4 h-4 text-gray-300" />
            )}
            <span>
              {validation.isValid
                ? 'ሰብሚት አድርግ (PDF ወደ ቴሌግራም ግሩፕ)'
                : 'ሰብሚት ተቆልፏል (መረጃ/ፊርማ ይሙሉ)'}
            </span>
          </button>
        </div>
      )}
    </div>
  );
};
