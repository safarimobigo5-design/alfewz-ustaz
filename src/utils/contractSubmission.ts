import { ContractData } from '../types';

export const ADMIN_EMAIL = 'abuanes0935@gmail.com';
export const ADMIN_PHONE_WHATSAPP = '251930319762';
export const ADMIN_PHONE_DISPLAY = '0930319762';
export const ADMIN_TELEGRAM_CHANNEL = 'https://t.me/+JCkdKrZ9WoljZmFk';
export const ADMIN_TELEGRAM_GROUP = 'https://t.me/+JCkdKrZ9WoljZmFk';
export const ADMIN_TELEGRAM_USER = 'https://t.me/+251930319762';
export const PUBLIC_APP_URL = 'https://ais-pre-pvhuhozj2atg2swqn6w5lo-667766514054.europe-west2.run.app';

export interface SubmittedContractRecord {
  id: string;
  contractId: string;
  ustazName: string;
  phone: string;
  submittedAt: string;
  studentCount: number;
  grossSalary: number;
  contractData: ContractData;
}

const SUBMISSIONS_STORAGE_KEY = 'alfewz_contract_submissions_v1';

export interface MissingSubmissionItem {
  key: string;
  label: string;
  sectionId: string;
}

export interface SubmissionValidationResult {
  isValid: boolean;
  totalChecks: number;
  passedChecks: number;
  missingItems: MissingSubmissionItem[];
  isGuarantorComplete: boolean;
  isSignaturesComplete: boolean;
  isPenaltyAccepted: boolean;
}

/**
 * Strictly validates that all mandatory Ustaz info, ALL Guarantor details,
 * both digital signatures, and the 3-month 1,000 ETB replacement penalty acknowledgment
 * are completed before allowing final submission.
 */
export function validateContractForSubmission(contract: ContractData): SubmissionValidationResult {
  const { ustaz, guarantor, agreements, finalConfirmation } = contract;

  const checks: { key: string; label: string; sectionId: string; ok: boolean }[] = [
    // Ustaz info
    { key: 'ustaz_fullName', label: 'የኡስታዙ ሙሉ ስም', sectionId: 'section-ustaz', ok: Boolean(ustaz.fullName.trim()) },
    { key: 'ustaz_fatherName', label: 'የኡስታዙ የአባት ስም', sectionId: 'section-ustaz', ok: Boolean(ustaz.fatherName.trim()) },
    { key: 'ustaz_phone', label: 'የኡስታዙ ስልክ ቁጥር', sectionId: 'section-ustaz', ok: Boolean(ustaz.phone.trim()) },

    // ALL Guarantor info (mandatory)
    { key: 'guarantor_fullName', label: 'የዋስ ሙሉ ስም', sectionId: 'section-guarantor', ok: Boolean(guarantor.fullName.trim()) },
    { key: 'guarantor_phone', label: 'የዋስ ስልክ ቁጥር', sectionId: 'section-guarantor', ok: Boolean(guarantor.phone.trim()) },
    { key: 'guarantor_idNumber', label: 'የዋስ መታወቂያ ቁጥር', sectionId: 'section-guarantor', ok: Boolean(guarantor.idNumber.trim()) },
    { key: 'guarantor_address', label: 'የዋስ አድራሻ', sectionId: 'section-guarantor', ok: Boolean(guarantor.address.trim()) },
    { key: 'guarantor_relationship', label: 'ከኡስታዙ ጋር ያለው ግንኙነት', sectionId: 'section-guarantor', ok: Boolean(guarantor.relationship.trim()) },
    { key: 'guarantor_agreed', label: 'የዋስ ማረጋገጫ ቃል ስምምነት (እስማማለሁ)', sectionId: 'section-guarantor', ok: Boolean(guarantor.agreed) },
    { key: 'guarantor_signature', label: 'የዋስ ዲጂታል ፊርማ', sectionId: 'section-guarantor', ok: Boolean(guarantor.digitalSignature) },

    // Section agreements
    {
      key: 'section_agreements',
      label: 'የውሉን አንቀጾች (ክፍል 3–11) ስምምነት',
      sectionId: 'section-ustaz',
      ok: Object.values(agreements).every(Boolean),
    },

    // 3-month / replacement 1,000 ETB penalty & Final confirmations + Ustaz signature
    {
      key: 'penalty_3month',
      label: '3 ወር ሳይሞላና ኡስታዝ ሳይተካ ቢወጣ የ1,000 ብር ቅጣት ስምምነት',
      sectionId: 'section-final-confirm',
      ok: Boolean(finalConfirmation.threeMonthPenaltyAccepted),
    },
    {
      key: 'confirm_read',
      label: 'የውሉን ነጥቦች አንብቤ ተረድቻለሁ ማረጋገጫ',
      sectionId: 'section-final-confirm',
      ok: Boolean(finalConfirmation.readAndUnderstood),
    },
    {
      key: 'confirm_correct',
      label: 'የሰጠሁት መረጃ ትክክለኛ ነው ማረጋገጫ',
      sectionId: 'section-final-confirm',
      ok: Boolean(finalConfirmation.informationCorrect),
    },
    {
      key: 'confirm_voluntary',
      label: 'በፈቃዴ ተቀብያለሁ ማረጋገጫ',
      sectionId: 'section-final-confirm',
      ok: Boolean(finalConfirmation.voluntarilyAccepted),
    },
    {
      key: 'ustaz_signature',
      label: 'የኡስታዙ ዲጂታል ፊርማ',
      sectionId: 'section-ustaz-signature',
      ok: Boolean(finalConfirmation.digitalSignature),
    },
  ];

  const missingItems = checks
    .filter((c) => !c.ok)
    .map(({ key, label, sectionId }) => ({ key, label, sectionId }));

  const isGuarantorComplete = checks
    .filter((c) => c.key.startsWith('guarantor_'))
    .every((c) => c.ok);

  const isSignaturesComplete = Boolean(finalConfirmation.digitalSignature && guarantor.digitalSignature);
  const isPenaltyAccepted = Boolean(finalConfirmation.threeMonthPenaltyAccepted);

  return {
    isValid: missingItems.length === 0,
    totalChecks: checks.length,
    passedChecks: checks.length - missingItems.length,
    missingItems,
    isGuarantorComplete,
    isSignaturesComplete,
    isPenaltyAccepted,
  };
}

/**
 * Generates an universally accessible public verification URL
 * that phone cameras can scan and open directly without dev-container auth barriers
 */
export function getVerificationUrl(contract: ContractData): string {
  let origin = PUBLIC_APP_URL;

  if (typeof window !== 'undefined' && window.location) {
    const curOrigin = window.location.origin;
    // If running in development container (ais-dev-...), swap to the publicly accessible pre/shared URL
    if (curOrigin.includes('ais-dev-')) {
      origin = curOrigin.replace('ais-dev-', 'ais-pre-');
    } else if (curOrigin.includes('localhost') || curOrigin.includes('127.0.0.1')) {
      origin = PUBLIC_APP_URL;
    } else {
      origin = curOrigin;
    }
  }

  const params = new URLSearchParams();
  if (contract.center.contractId) params.set('contractId', contract.center.contractId);
  if (contract.ustaz.fullName) params.set('ustaz', contract.ustaz.fullName.trim());
  if (contract.ustaz.phone) params.set('phone', contract.ustaz.phone.trim());
  if (contract.center.startDate) params.set('date', contract.center.startDate);
  params.set('auth', 'verified');

  return `${origin}/?${params.toString()}`;
}

/**
 * Builds a clean, comprehensive Amharic submission text containing all contract details
 */
export function formatFullContractSubmissionText(contract: ContractData): string {
  const { center, ustaz, guarantor, agreements, calculation, finalConfirmation } = contract;

  const subjects = [
    ustaz.subjects.quranReading && 'ቁርአን ንባብ',
    ustaz.subjects.tajweed && 'ተጅዊድ',
    ustaz.subjects.hifz && 'ሒፍዝ',
    ustaz.subjects.qaidaNoorania && 'ቃዒደቱ ኑራኒያ',
    ustaz.subjects.islamicEducation && 'የእስልምና ትምህርት',
    ustaz.subjects.other && `ሌላ፦ ${ustaz.subjects.other}`,
  ]
    .filter(Boolean)
    .join('፣ ');

  const grossSalary = calculation.studentCount * calculation.ratePerStudent;
  const firstMonthNet = grossSalary * 0.8;
  const verificationUrl = getVerificationUrl(contract);

  const agreedCount = Object.values(agreements).filter(Boolean).length;
  const ustazSigned = Boolean(finalConfirmation.digitalSignature);
  const guarantorSigned = Boolean(guarantor.digitalSignature);

  return `📜 *የተሞላ የኡስታዝ የሥራ ውል ርክክብ (COMPLETED CONTRACT SUBMISSION)*
--------------------------------------------
🏢 *ማዕከል፦* ${center.name || 'አልፈውዝ የቁርኣን ማዕከል'}
🆔 *የውል መለያ ቁጥር፦* ${center.contractId}
📅 *የውል ቀን፦* ${center.startDate || finalConfirmation.signatureDate || '---'}
⏳ *የውል ጊዜ፦* ${center.duration}

👤 *1. የኡስታዙ ሙሉ መረጃ*
• *ሙሉ ስም፦* ${ustaz.fullName || '---'} ${ustaz.fatherName || ''}
• *ስልክ ቁጥር፦* ${ustaz.phone || '---'}
• *ዋትስአፕ ስልክ፦* ${ustaz.whatsappNumber || ustaz.phone || '---'}
• *ቴሌግራም ዩዘርኔም፦* ${ustaz.telegramUsername || '---'}
• *ከተማ/መኖሪያ አድራሻ፦* ${ustaz.city || '---'}
• *የመታወቂያ/ፓስፖርት ቁጥር፦* ${ustaz.idPassportNumber || '---'}
• *የሚያስተምሯቸው ትምህርቶች፦* ${subjects || '---'}

👥 *2. የዋስ መረጃ*
• *የዋስ ሙሉ ስም፦* ${guarantor.fullName || '---'}
• *የዋስ ስልክ ቁጥር፦* ${guarantor.phone || '---'}
• *የዋስ መኖሪያ አድራሻ፦* ${guarantor.address || '---'}
• *የመታወቂያ ቁጥር፦* ${guarantor.idNumber || '---'}
• *ዝምድና፦* ${guarantor.relationship || '---'}

💰 *3. የክፍያ እና የስሌት ሁኔታ*
• *የተማሪዎች ብዛት፦* ${calculation.studentCount} ተማሪዎች
• *በአንድ ተማሪ ወርሃዊ ተመን፦* ${calculation.ratePerStudent} ብር
• *ወርሃዊ ጠቅላላ ክፍያ፦* ${grossSalary.toLocaleString()} ብር
• *የመጀመሪያ ወር የተጣራ (80%)፦* ${firstMonthNet.toLocaleString()} ብር
• *የዋስትና ሁኔታ፦* ${calculation.hasGuarantor ? 'ዋስ 2000 ከፍሎ የሚጀምር (ሙሉ ደመወዝ)' : 'ከወር ደሞዝ የሚቀነስ (በወር 1000 ብር)'}

✍️ *4. የስምምነት እና የፊርማ ማረጋገጫ*
• *የስምምነት አንቀጾች፦* ${agreedCount} ከ 10 ዋና ዋና ክፍሎች ተስማምተዋል
• *የኡስታዝ ፊርማ፦* ${ustazSigned ? '✅ በዲጂታል መንገድ ተፈርሟል' : '❌ አልተፈረመም'}
• *የዋስ ፊርማ፦* ${guarantorSigned ? '✅ በዲጂታል መንገድ ተፈርሟል' : '❌ አልተፈረመም'}
• *የ3 ወር እና የ1,000 ብር ቅጣት ድንጋጌ፦* ${finalConfirmation.threeMonthPenaltyAccepted ? '✅ 3 ወር ሳይሞላ እና ኡስታዝ ሳይተካ ቢወጣ 1,000 ብር እንደሚቀጣ አውቆ ተስማምቶ ፈርሟል' : '❌ አልተረጋገጠም'}
• *የመጨረሻ ማረጋገጫ፦* ${finalConfirmation.readAndUnderstood && finalConfirmation.informationCorrect && finalConfirmation.voluntarilyAccepted ? '✅ ሙሉ በሙሉ ተረጋግጧል' : 'በከፊል ተሞልቷል'}

🛡️ *5. ኦንላይን የማረጋገጫ ሊንክ፦*
${verificationUrl}

--------------------------------------------
ይህ ውል በኡስታዙ ሙሉ ፈቃድ የተሞላ እና የተረጋገጠ ነው።`;
}

/**
 * Builds a concise, URL-safe Amharic summary strictly under Telegram's query-length limit
 * to guarantee t.me/share/url never returns HTTP 400 Bad Request.
 */
export function formatCompactTelegramShareText(contract: ContractData): string {
  const { center, ustaz, guarantor, calculation } = contract;
  const grossSalary = calculation.studentCount * calculation.ratePerStudent;
  const ustazName = `${ustaz.fullName || '---'} ${ustaz.fatherName || ''}`.trim();
  const guarantorName = guarantor.fullName ? `${guarantor.fullName} (${guarantor.phone || '---'})` : 'አልተሞላም';

  const lines = [
    `📜 አልፈውዝ የቁርኣን ማዕከል - የሥራ ውል`,
    `🆔 ውል: ${center.contractId || '---'}`,
    `👤 ኡስታዝ: ${ustazName} (${ustaz.phone || '---'})`,
    `👥 ዋስ: ${guarantorName}`,
    `💰 ተማሪ: ${calculation.studentCount} | ደመወዝ: ${grossSalary} ብር`,
    `🔗 ማረጋገጫ: ${getVerificationUrl(contract)}`,
  ];

  const text = lines.join('\n');
  // Safety cap: keep encoded UTF-8 size comfortably below Telegram's URL limits
  if (encodeURIComponent(text).length > 1800) {
    return [
      `📜 አልፈውዝ ውል (${center.contractId || ''})`,
      `👤 ${ustazName} | 📞 ${ustaz.phone || '---'}`,
      `👥 ዋስ: ${guarantorName}`,
    ].join('\n').slice(0, 220);
  }
  return text;
}

/**
 * Generates mailto link to send contract directly to admin email
 */
export function getAdminMailtoUrl(contract: ContractData): string {
  const ustazName = `${contract.ustaz.fullName || 'ኡስታዝ'} ${contract.ustaz.fatherName || ''}`.trim();
  const contractId = contract.center.contractId;
  const subject = `አዲስ የኡስታዝ የሥራ ውል ርክክብ - ${ustazName} (${contractId})`;
  const body = formatFullContractSubmissionText(contract);

  return `mailto:${ADMIN_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

/**
 * Generates direct WhatsApp chat link to admin with complete contract details
 */
export function getAdminWhatsAppUrl(contract: ContractData): string {
  const body = formatFullContractSubmissionText(contract);
  return `https://api.whatsapp.com/send?phone=${ADMIN_PHONE_WHATSAPP}&text=${encodeURIComponent(body)}`;
}

/**
 * Generates Telegram share link with URL-safe compact text (avoids 400 Bad Request)
 */
export function getAdminTelegramUrl(contract: ContractData): string {
  const compactBody = formatCompactTelegramShareText(contract);
  return `https://t.me/share/url?url=${encodeURIComponent(ADMIN_TELEGRAM_GROUP)}&text=${encodeURIComponent(compactBody)}`;
}

/**
 * Directly opens the official Telegram group / channel
 */
export function openTelegramGroup(): void {
  window.open(ADMIN_TELEGRAM_GROUP, '_blank', 'noopener,noreferrer');
}

/**
 * Records a contract submission in localStorage for local admin audit/inbox
 */
export function recordContractSubmission(contract: ContractData): SubmittedContractRecord {
  const now = new Date();
  const grossSalary = contract.calculation.studentCount * contract.calculation.ratePerStudent;
  const record: SubmittedContractRecord = {
    id: `sub_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
    contractId: contract.center.contractId,
    ustazName: `${contract.ustaz.fullName || 'ስም ያልተጠቀሰ ኡስታዝ'} ${contract.ustaz.fatherName || ''}`.trim(),
    phone: contract.ustaz.phone || contract.ustaz.whatsappNumber || '',
    submittedAt: now.toISOString(),
    studentCount: contract.calculation.studentCount,
    grossSalary,
    contractData: JSON.parse(JSON.stringify(contract)),
  };

  try {
    const existingStr = localStorage.getItem(SUBMISSIONS_STORAGE_KEY);
    const list: SubmittedContractRecord[] = existingStr ? JSON.parse(existingStr) : [];
    // Filter out duplicate submissions of the exact same contractId if any
    const updated = [record, ...list.filter((item) => item.contractId !== contract.center.contractId)];
    localStorage.setItem(SUBMISSIONS_STORAGE_KEY, JSON.stringify(updated));
  } catch (err) {
    console.error('Failed to save submission record locally:', err);
  }

  return record;
}

/**
 * Retrieves all stored submissions
 */
export function getSubmittedContracts(): SubmittedContractRecord[] {
  try {
    const existingStr = localStorage.getItem(SUBMISSIONS_STORAGE_KEY);
    return existingStr ? JSON.parse(existingStr) : [];
  } catch {
    return [];
  }
}

export async function sendContractPdfViaSystem(
  pdfBlob: Blob,
  fileName: string,
  contract: ContractData
): Promise<{ sentViaBot: boolean; configured: boolean; error?: string }> {
  try {
    const base64 = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('Failed to read PDF blob'));
      reader.readAsDataURL(pdfBlob);
    });

    const ustazFullName = `${contract.ustaz.fullName || '---'} ${contract.ustaz.fatherName || ''}`.trim();
    const caption = [
      `📜 አልፈውዝ የቁርኣን ማዕከል - የተፈረመ የሥራ ውል (PDF)`,
      `🆔 የውል ቁጥር: ${contract.center.contractId || '---'}`,
      `👤 ኡስታዝ: ${ustazFullName} (${contract.ustaz.phone || '---'})`,
      `👥 ዋስ: ${contract.guarantor.fullName || '---'} (${contract.guarantor.phone || '---'})`,
      `✅ የ3 ወር እና 1,000 ብር ቅጣት ድንጋጌ: ተፈርሟል`,
      `🔗 ማረጋገጫ: ${getVerificationUrl(contract)}`,
    ].join('\n');

    const response = await fetch('/api/send-contract-pdf', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fileName,
        pdfBase64: base64,
        caption,
        contractId: contract.center.contractId,
        ustazName: ustazFullName,
      }),
    });

    const data = (await response.json()) as {
      ok?: boolean;
      sentViaBot?: boolean;
      configured?: boolean;
      error?: string;
    };

    return {
      sentViaBot: Boolean(data?.sentViaBot),
      configured: Boolean(data?.configured),
      error: data?.error,
    };
  } catch (err) {
    return {
      sentViaBot: false,
      configured: false,
      error: err instanceof Error ? err.message : 'Network error',
    };
  }
}

/**
 * Deletes a submitted contract by id
 */
export function deleteSubmittedContract(id: string): void {
  try {
    const existingStr = localStorage.getItem(SUBMISSIONS_STORAGE_KEY);
    if (!existingStr) return;
    const list: SubmittedContractRecord[] = JSON.parse(existingStr);
    const updated = list.filter((item) => item.id !== id);
    localStorage.setItem(SUBMISSIONS_STORAGE_KEY, JSON.stringify(updated));
  } catch (err) {
    console.error('Failed to delete submission record:', err);
  }
}

