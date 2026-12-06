import React from 'react';
import { Calculator, ShieldCheck, Clock, Users, DollarSign, AlertCircle } from 'lucide-react';
import { CalculationDetails } from '../types';

interface SalaryCalculatorWidgetProps {
  calculation: CalculationDetails;
  onChange: (updated: CalculationDetails) => void;
}

export const SalaryCalculatorWidget: React.FC<SalaryCalculatorWidgetProps> = ({
  calculation,
  onChange,
}) => {
  const { studentCount, ratePerStudent, hasGuarantor } = calculation;

  const grossSalary = studentCount * ratePerStudent;
  const netFirstMonthRate = 0.8; // 80%
  const netFirstMonthBase = grossSalary * netFirstMonthRate;
  const totalGuaranteeAmount = 2000;
  const monthlyGuaranteeDeduction = hasGuarantor ? 0 : 1000;
  const monthsToFulfillGuarantee = hasGuarantor ? 0 : Math.ceil(totalGuaranteeAmount / monthlyGuaranteeDeduction);

  return (
    <div className="bg-[#1B4D3E] text-white rounded-xl p-4 sm:p-5 shadow-md border border-[#1B4D3E] space-y-5">
      <div className="flex items-center justify-between border-b border-white/20 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-white/10 rounded border border-white/20">
            <Calculator className="w-5 h-5 text-emerald-300" />
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-bold text-white">
              የደመወዝ እና የማስያዣ ስሌት ረዳት (Salary & Deposit Calculator)
            </h3>
            <p className="text-[11px] text-emerald-200/90 font-mono">
              ክፍል 5 እና ክፍል 6 የክፍያ ድንጋጌዎች በይነተገናኝ ማብራሪያ
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {/* Student Count Input */}
        <div className="bg-white/10 border border-white/20 rounded p-3 space-y-1.5">
          <label className="text-xs font-semibold text-emerald-100 flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5 text-emerald-300" />
            የተማሪዎች ብዛት (ከ5 ተማሪ ያላነሰ)
          </label>
          <div className="flex items-center gap-2">
            <input
              type="number"
              min={5}
              max={50}
              value={studentCount}
              onChange={(e) =>
                onChange({
                  ...calculation,
                  studentCount: Math.max(5, parseInt(e.target.value) || 5),
                })
              }
              className="w-full bg-white text-[#2D3436] font-bold text-base text-center px-2 py-1 rounded border border-gray-300 focus:outline-hidden focus:ring-2 focus:ring-[#1B4D3E]"
            />
            <span className="text-xs text-emerald-200 font-bold whitespace-nowrap">ተማሪዎች</span>
          </div>
          <p className="text-[10px] text-emerald-300">
            * በውሉ ክፍል 4 መሠረት ከ5 ተማሪዎች በታች ማስተማር አይፈቀድም።
          </p>
        </div>

        {/* Rate per student */}
        <div className="bg-white/10 border border-white/20 rounded p-3 space-y-1.5">
          <label className="text-xs font-semibold text-emerald-100 flex items-center gap-1.5">
            <DollarSign className="w-3.5 h-3.5 text-emerald-300" />
            በአንድ ተማሪ ወርሃዊ ድርሻ
          </label>
          <div className="bg-white/20 border border-white/30 rounded px-3 py-1.5 text-base font-black text-amber-300 text-center font-mono">
            {ratePerStudent} ብር
          </div>
          <p className="text-[10px] text-emerald-300">
            በሳምንት 5 ቀን፣ በቀን 30 ደቂቃ ትምህርት
          </p>
        </div>

        {/* Guarantor Presence Status */}
        <div className="bg-white/10 border border-white/20 rounded p-3 space-y-1.5">
          <label className="text-xs font-semibold text-emerald-100 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
            የዋስ / ማስያዣ አማራጭ (ክፍል 6)
          </label>
          <div className="grid grid-cols-2 gap-1.5 pt-0.5">
            <button
              type="button"
              onClick={() => onChange({ ...calculation, hasGuarantor: true })}
              className={`px-2 py-1.5 rounded text-xs font-bold transition-all border ${
                hasGuarantor
                  ? 'bg-emerald-400 text-[#1B4D3E] border-white font-black'
                  : 'bg-white/10 text-white border-white/20 hover:bg-white/20'
              }`}
            >
              2000 ከፍሎ መጀመር
            </button>
            <button
              type="button"
              onClick={() => onChange({ ...calculation, hasGuarantor: false })}
              className={`px-2 py-1.5 rounded text-xs font-bold transition-all border ${
                !hasGuarantor
                  ? 'bg-amber-400 text-[#2D3436] border-white font-black'
                  : 'bg-white/10 text-white border-white/20 hover:bg-white/20'
              }`}
            >
              ከወር ደሞዝ ይቀነሳል
            </button>
          </div>
        </div>
      </div>

      {/* Calculated Outcomes Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <div className="bg-white/10 border border-white/20 rounded p-3 text-center">
          <span className="text-[10px] text-emerald-200 uppercase font-bold tracking-wider">ሙሉ ወርሃዊ ደመወዝ</span>
          <div className="text-xl font-black text-amber-300 font-mono my-0.5">
            {grossSalary.toLocaleString()} <span className="text-xs font-normal text-amber-200">ብር</span>
          </div>
          <span className="text-[10px] text-emerald-300">{studentCount} ተማሪ × {ratePerStudent} ብር</span>
        </div>

        <div className="bg-white/10 border border-white/20 rounded p-3 text-center">
          <span className="text-[10px] text-emerald-200 uppercase font-bold tracking-wider">የመጀመሪያ ወር የተጣራ (80%)</span>
          <div className="text-xl font-black text-emerald-200 font-mono my-0.5">
            {netFirstMonthBase.toLocaleString()} <span className="text-xs font-normal text-emerald-300">ብር</span>
          </div>
          <span className="text-[10px] text-emerald-300">ከመጀመሪያ ወር ደመወዝ 80% የሚከፈል</span>
        </div>

        <div className="bg-white/10 border border-amber-400/40 rounded p-3 text-center">
          <span className="text-[10px] text-amber-300 uppercase font-bold tracking-wider">
            {hasGuarantor ? 'የዋስ ቅድመ ክፍያ' : 'የወር ማስያዣ ቅናሽ'}
          </span>
          <div className="text-xl font-black text-amber-400 font-mono my-0.5">
            {hasGuarantor ? (
              <>2,000 <span className="text-xs font-normal text-amber-300">ብር</span></>
            ) : (
              <>{monthlyGuaranteeDeduction} <span className="text-xs font-normal text-amber-300">ብር / ወር</span></>
            )}
          </div>
          <span className="text-[10px] text-amber-200">
            {hasGuarantor
              ? '2,000 ብር ተከፍሎ ይጀመራል (ከደሞዝ አይቀነስም)'
              : `2000 ብር እስኪሞላ ለ ${monthsToFulfillGuarantee} ወራት ከደሞዝ ይቀነሳል`}
          </span>
        </div>
      </div>

      {/* Late Penalty Table Notice */}
      <div className="bg-white/10 rounded border border-white/20 p-3 space-y-2">
        <div className="flex items-center gap-2 text-amber-300 text-xs font-bold">
          <Clock className="w-4 h-4 text-amber-400" />
          ክፍል 7፦ የመዘግየት ቅጣት ማሳወቂያ ሰንጠረዥ (Late Arrival Penalties Table)
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[11px] border-collapse bg-white/5 rounded">
            <thead>
              <tr className="border-b border-white/20 text-emerald-200 text-[10px] uppercase font-mono">
                <th className="py-1 px-2.5 font-bold">የመዘግየት ጊዜ</th>
                <th className="py-1 px-2.5 font-bold">የሚቀናነስ የገንዘብ መጠን / እርምጃ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10 text-white font-mono">
              <tr className="hover:bg-white/5">
                <td className="py-1 px-2.5">ከ 3 - 5 ደቂቃ</td>
                <td className="py-1 px-2.5 font-bold text-amber-300">2.61 ብር</td>
              </tr>
              <tr className="hover:bg-white/5">
                <td className="py-1 px-2.5">ከ 5 - 10 ደቂቃ</td>
                <td className="py-1 px-2.5 font-bold text-amber-300">5.22 ብር</td>
              </tr>
              <tr className="hover:bg-white/5">
                <td className="py-1 px-2.5">ከ 10 - 15 ደቂቃ</td>
                <td className="py-1 px-2.5 font-bold text-amber-300">10.44 ብር</td>
              </tr>
              <tr className="hover:bg-white/5">
                <td className="py-1 px-2.5">ከ 15 ደቂቃ በላይ</td>
                <td className="py-1 px-2.5 font-bold text-rose-300">በማዕከሉ የዲሲፕሊን መመሪያ መሠረት</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div className="flex items-start gap-1.5 text-[10px] text-emerald-200 bg-black/20 p-2 rounded">
          <AlertCircle className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
          <span>
            ማስታወሻ፦ ዋስ 2000 ከፍሎ መጀመር ይችላሉ፤ ከወር ደሞዝ ይቀነሳል። ኡስታዙ ውሉን በተስማማበት መንገድ በአግባቡ አጠናቆ ከማዕከሉ ሲለያይ የተያዘው ማስያዣ በውሉ መሠረት ሙሉ በሙሉ ይመለስለታል።
          </span>
        </div>
      </div>
    </div>
  );
};
