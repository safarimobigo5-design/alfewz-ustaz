import React from 'react';
import {
  TrendingUp,
  DollarSign,
  Users,
  Calendar,
  Calculator,
  ShieldCheck,
  CheckCircle,
  Sparkles,
  ArrowUpRight,
  Info,
} from 'lucide-react';
import { CalculationDetails } from '../types';

interface SalarySummaryStatsProps {
  calculation: CalculationDetails;
  onChange: (updated: CalculationDetails) => void;
}

export const SalarySummaryStats: React.FC<SalarySummaryStatsProps> = ({
  calculation,
  onChange,
}) => {
  const studentCount = Math.max(5, calculation.studentCount || 5);
  const ratePerStudent = calculation.ratePerStudent || 900;
  const hasGuarantor = calculation.hasGuarantor;

  // Key Financial Calculations
  const grossMonthlySalary = studentCount * ratePerStudent;
  const firstMonthNet80 = grossMonthlySalary * 0.8;
  const sixMonthsProjection = grossMonthlySalary * 6;
  const annualProjection = grossMonthlySalary * 12;

  // Approximate metrics based on 22 teaching days per month (excluding Fridays & Sundays)
  const estimatedDaysPerMonth = 22;
  const estimatedDailyRate = Math.round(grossMonthlySalary / estimatedDaysPerMonth);
  const ratePerSessionPerStudent = (ratePerStudent / estimatedDaysPerMonth).toFixed(1);

  // Guarantee deduction projection
  const guaranteeDeductionFirstMonth = hasGuarantor ? 0 : 1000;
  const estimatedFirstMonthTakeHome = firstMonthNet80 - guaranteeDeductionFirstMonth;

  // Quick preset counts
  const presetCounts = [5, 8, 10, 12, 15, 20];

  const handleStudentChange = (newCount: number) => {
    const validCount = Math.max(5, Math.min(50, newCount));
    onChange({
      ...calculation,
      studentCount: validCount,
    });
  };

  return (
    <section className="bg-gradient-to-br from-emerald-950 via-[#1B4D3E] to-emerald-900 text-white rounded-2xl p-5 sm:p-7 shadow-lg border-2 border-emerald-600/40 space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-emerald-700/60 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-amber-400 text-emerald-950 shadow-md">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base sm:text-lg font-bold text-white font-serif">
                የታሳቢ ደመወዝ እና የገቢ ስታቲስቲክስ ማጠቃለያ
              </h3>
              <span className="hidden sm:inline-flex items-center gap-1 bg-amber-400/20 text-amber-300 border border-amber-400/40 text-[10px] font-bold px-2 py-0.5 rounded-full font-mono">
                <Sparkles className="w-3 h-3" /> Live Calculator
              </span>
            </div>
            <p className="text-xs text-emerald-200/90 font-sans">
              በተማሪዎች ብዛት መሠረት የሚጠበቅ ወርሃዊ እና ዓመታዊ የኡስታዙ ገቢ ስሌት (Projected Income Dashboard)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 self-start sm:self-auto bg-black/20 px-3 py-1.5 rounded-lg border border-emerald-500/30 text-xs font-mono text-emerald-200">
          <DollarSign className="w-3.5 h-3.5 text-amber-300" />
          <span>በአንድ ተማሪ ተመን፦</span>
          <strong className="text-amber-300 font-bold">{ratePerStudent} ብር / ወር</strong>
        </div>
      </div>

      {/* Interactive Controls: Student Count Selector & Presets */}
      <div className="bg-white/10 rounded-xl p-4 border border-white/15 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <label className="text-xs font-bold text-emerald-100 flex items-center gap-2">
              <Users className="w-4 h-4 text-emerald-300" />
              የተማሪዎች ብዛት ይምረጡ ወይም ያስገቡ (Student Count):
            </label>
            <p className="text-[11px] text-emerald-300/80 mt-0.5">
              * በውሉ ክፍል 4 መሠረት ዝቅተኛው የተማሪ ብዛት 5 ነው።
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Stepper buttons */}
            <div className="flex items-center bg-white/10 rounded-lg p-1 border border-white/20">
              <button
                type="button"
                onClick={() => handleStudentChange(studentCount - 1)}
                disabled={studentCount <= 5}
                className="w-8 h-8 rounded bg-white/15 hover:bg-white/30 disabled:opacity-30 disabled:cursor-not-allowed font-bold text-base flex items-center justify-center transition-colors"
                title="1 ተማሪ ቀንስ"
              >
                -
              </button>
              <span className="w-12 text-center font-black text-lg text-amber-300 font-mono">
                {studentCount}
              </span>
              <button
                type="button"
                onClick={() => handleStudentChange(studentCount + 1)}
                disabled={studentCount >= 50}
                className="w-8 h-8 rounded bg-white/15 hover:bg-white/30 disabled:opacity-30 disabled:cursor-not-allowed font-bold text-base flex items-center justify-center transition-colors"
                title="1 ተማሪ ጨምር"
              >
                +
              </button>
            </div>

            <span className="text-xs font-bold text-emerald-200">ተማሪዎች</span>
          </div>
        </div>

        {/* Range Slider */}
        <div className="pt-1">
          <input
            type="range"
            min={5}
            max={35}
            step={1}
            value={studentCount}
            onChange={(e) => handleStudentChange(parseInt(e.target.value) || 5)}
            className="w-full accent-amber-400 cursor-pointer h-2 bg-white/20 rounded-lg"
          />
          <div className="flex justify-between text-[10px] text-emerald-300/80 font-mono pt-1">
            <span>5 ተማሪዎች (ዝቅተኛ)</span>
            <span>15 ተማሪዎች</span>
            <span>25 ተማሪዎች</span>
            <span>35 ተማሪዎች</span>
          </div>
        </div>

        {/* Quick Presets */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-white/10">
          <span className="text-[11px] text-emerald-200 font-semibold mr-1">ፈጣን ምርጫዎች፦</span>
          {presetCounts.map((count) => (
            <button
              key={count}
              type="button"
              onClick={() => handleStudentChange(count)}
              className={`px-2.5 py-1 rounded-md text-xs font-bold font-mono transition-all border ${
                studentCount === count
                  ? 'bg-amber-400 text-emerald-950 border-amber-300 shadow-xs'
                  : 'bg-white/10 text-white border-white/20 hover:bg-white/20'
              }`}
            >
              {count} ተማሪዎች
            </button>
          ))}
        </div>
      </div>

      {/* 4 Core Summary Statistics Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Card 1: Gross Monthly Salary */}
        <div className="bg-gradient-to-b from-amber-500/20 to-amber-500/5 rounded-xl p-4 border-2 border-amber-400/50 shadow-md relative overflow-hidden">
          <div className="flex items-center justify-between text-amber-300 mb-1">
            <span className="text-[10px] font-bold uppercase tracking-wider">ወርሃዊ ጠቅላላ ደመወዝ</span>
            <ArrowUpRight className="w-4 h-4" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-amber-300 font-mono tracking-tight my-1">
            {grossMonthlySalary.toLocaleString()} <span className="text-xs font-medium text-amber-200">ብር</span>
          </div>
          <p className="text-[11px] text-emerald-200 font-mono">
            {studentCount} ተማሪ × {ratePerStudent} ብር
          </p>
          <span className="inline-block mt-2 text-[9px] bg-amber-400/20 text-amber-200 px-2 py-0.5 rounded font-bold">
            ወርሃዊ መደበኛ ክፍያ
          </span>
        </div>

        {/* Card 2: First Month Net (80%) */}
        <div className="bg-white/10 rounded-xl p-4 border border-white/20 shadow-md">
          <div className="flex items-center justify-between text-emerald-200 mb-1">
            <span className="text-[10px] font-bold uppercase tracking-wider">የመጀመሪያ ወር የተጣራ (80%)</span>
            <Calculator className="w-4 h-4 text-emerald-300" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-white font-mono tracking-tight my-1">
            {firstMonthNet80.toLocaleString()} <span className="text-xs font-medium text-emerald-200">ብር</span>
          </div>
          <p className="text-[11px] text-emerald-200 font-mono">
            ከጠቅላላ ደመወዝ 80% የሚከፈል
          </p>
          <span className="inline-block mt-2 text-[9px] bg-emerald-400/20 text-emerald-200 px-2 py-0.5 rounded font-bold">
            በውሉ ክፍል 6 መሠረት
          </span>
        </div>

        {/* Card 3: 6-Month Projected Income */}
        <div className="bg-white/10 rounded-xl p-4 border border-white/20 shadow-md">
          <div className="flex items-center justify-between text-emerald-200 mb-1">
            <span className="text-[10px] font-bold uppercase tracking-wider">የ6 ወራት የታሳቢ ገቢ</span>
            <Calendar className="w-4 h-4 text-emerald-300" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-emerald-200 font-mono tracking-tight my-1">
            {sixMonthsProjection.toLocaleString()} <span className="text-xs font-medium text-emerald-300">ብር</span>
          </div>
          <p className="text-[11px] text-emerald-200 font-mono">
            የግማሽ ዓመት አጠቃላይ ገቢ
          </p>
          <span className="inline-block mt-2 text-[9px] bg-white/10 text-emerald-100 px-2 py-0.5 rounded font-bold">
            6 ወራት × {grossMonthlySalary.toLocaleString()} ብር
          </span>
        </div>

        {/* Card 4: Annual Projected Income (12 Months) */}
        <div className="bg-white/10 rounded-xl p-4 border border-white/20 shadow-md">
          <div className="flex items-center justify-between text-emerald-200 mb-1">
            <span className="text-[10px] font-bold uppercase tracking-wider">የዓመት የታሳቢ ገቢ (12 ወር)</span>
            <Sparkles className="w-4 h-4 text-amber-300" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-amber-300 font-mono tracking-tight my-1">
            {annualProjection.toLocaleString()} <span className="text-xs font-medium text-amber-200">ብር</span>
          </div>
          <p className="text-[11px] text-emerald-200 font-mono">
            የሙሉ ዓመት አጠቃላይ ገቢ
          </p>
          <span className="inline-block mt-2 text-[9px] bg-amber-400/20 text-amber-200 px-2 py-0.5 rounded font-bold">
            12 ወራት × {grossMonthlySalary.toLocaleString()} ብር
          </span>
        </div>
      </div>

      {/* Auxiliary Insights: Daily & Session Breakdown + Guarantor Impact */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
        {/* Daily & Session Rate Breakdown */}
        <div className="bg-black/25 rounded-xl p-3.5 border border-white/15 space-y-2 text-xs">
          <div className="flex items-center gap-2 font-bold text-amber-300">
            <Info className="w-4 h-4" />
            <span>የትምህርት ሰዓት እና የቀን ድርሻ ስሌት (Breakdown)</span>
          </div>
          <ul className="space-y-1.5 text-emerald-100/90 text-[11px]">
            <li className="flex items-center justify-between border-b border-white/10 pb-1">
              <span>በአማካይ የቀን ገቢ (በወር 22 ቀናት)፦</span>
              <strong className="text-white font-mono">{estimatedDailyRate.toLocaleString()} ብር / ቀን</strong>
            </li>
            <li className="flex items-center justify-between border-b border-white/10 pb-1">
              <span>በአንድ ተማሪ የአንድ ክፍለ ጊዜ ድርሻ (30 ደቂቃ)፦</span>
              <strong className="text-white font-mono">~{ratePerSessionPerStudent} ብር / ክፍለ ጊዜ</strong>
            </li>
            <li className="flex items-center justify-between">
              <span>የትምህርት ሳምንት ቀናት፦</span>
              <strong className="text-amber-200">በሳምንት 5 ቀን (እሁድ እና ጁሙአ በስተቀር)</strong>
            </li>
          </ul>
        </div>

        {/* Guarantor Status Impact */}
        <div className="bg-black/25 rounded-xl p-3.5 border border-white/15 space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-bold text-emerald-200">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>የዋስትና / ማስያዣ ተጽዕኖ (ክፍል 6)</span>
            </div>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
              hasGuarantor ? 'bg-emerald-400 text-emerald-950' : 'bg-amber-400 text-slate-900'
            }`}>
              {hasGuarantor ? '2000 ከፍሎ የሚጀምር' : 'ከደሞዝ የሚቀነስ'}
            </span>
          </div>

          <div className="space-y-1 text-[11px] text-emerald-100/90">
            {hasGuarantor ? (
              <p>
                ✓ <strong className="text-white">ዋስ 2000 ብር ከፍሎ ስለሚጀምር</strong>፣ ከመጀመሪያው ወር ጀምሮ ሙሉ ወርሃዊ ደመወዝዎ ({grossMonthlySalary.toLocaleString()} ብር) ያለምንም ወርሃዊ ቅናሽ ይከፈልዎታል።
              </p>
            ) : (
              <p>
                • <strong className="text-amber-200">ከደመወዝ እንዲቀነስ ስለተመረጠ</strong>፣ በመጀመሪያው ወር 1,000 ብር ተቀንሶ የተጣራ <strong>{estimatedFirstMonthTakeHome.toLocaleString()} ብር</strong> ይከፈልዎታል (2000 ብር እስኪሞላ ለ2 ወራት)።
              </p>
            )}
            <p className="text-[10px] text-emerald-300/80 pt-1 border-t border-white/10">
              * ውሉ በአግባቡ ሲጠናቀቅ የተያዘው ማስያዣ በሙሉ ለኡስታዙ ተመላሽ ይደረጋል።
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
