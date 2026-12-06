import { ContractData } from '../types';
import { ADMIN_TELEGRAM_GROUP, formatCompactTelegramShareText } from './contractSubmission';

/**
 * Formats a rich, readable contract summary text for Telegram sharing.
 */
export function formatContractTelegramSummary(contract: ContractData): string {
  const { ustaz, center, calculation, finalConfirmation, guarantor } = contract;

  const subjects = [
    ustaz.subjects.quranReading && 'ቁርአን ንባብ',
    ustaz.subjects.tajweed && 'ተጅዊድ',
    ustaz.subjects.hifz && 'ሒፍዝ',
    ustaz.subjects.qaidaNoorania && 'ቃዒደቱ ኑራኒያ',
    ustaz.subjects.islamicEducation && 'የእስልምና ትምህርት',
    ustaz.subjects.other && ustaz.subjects.other,
  ]
    .filter(Boolean)
    .join(', ') || 'አልተጠቀሰም';

  const grossSalary = calculation.studentCount * calculation.ratePerStudent;
  const signatureStatus = finalConfirmation.readAndUnderstood && finalConfirmation.informationCorrect
    ? '✅ በስኬት የተፈረመ (Signed)'
    : '⏳ በመጠበቅ ላይ (Pending)';

  return `📜 **አልፈውዝ የቁርኣን ማዕከል — የኦንላይን መምህራን ሥራ ውል**

🏢 **ማዕከል፦** ${center.name || 'አልፈውዝ የቁርኣን ማዕከል'}
🆔 **የውል ቁጥር፦** ${center.contractId || '---'}
📅 **የተፈረመበት ቀን፦** ${finalConfirmation.signatureDate || center.startDate || '---'}

👤 **የመምህሩ/ኡስታዝ መረጃ**
• **ሙሉ ስም፦** ${ustaz.fullName || '---'} ${ustaz.fatherName || ''}
• **ስልክ ቁጥር፦** ${ustaz.phone || '---'}
• **ቴሌግራም አድራሻ፦** ${ustaz.telegramUsername || '---'}
• **መኖሪያ ከተማ፦** ${ustaz.city || '---'}
• **የሚያስተምሩት ትምህርት፦** ${subjects}

💰 **የክፍያ እና የተማሪዎች ስሌት**
• **የተማሪዎች ብዛት፦** ${calculation.studentCount} ተማሪዎች
• **በአንድ ተማሪ ወርሃዊ ተመን፦** ${calculation.ratePerStudent} ብር
• **አጠቃላይ ወርሃዊ ክፍያ፦** ${grossSalary.toLocaleString()} ብር
• **የዋስትና ሁኔታ፦** ${calculation.hasGuarantor ? `ዋስ 2000 ከፍሎ የሚጀምር${guarantor.fullName ? ` (${guarantor.fullName})` : ''}` : 'ከወር ደሞዝ የሚቀነስ (2000 ብር)'}

✍️ **የስምምነት ሁኔታ፦** ${signatureStatus}

📞 **የማዕከሉ ስልክ/ዋትሳፕ፦** 0930319762 / 0967808285
💬 **የማዕከሉ ዋትሳፕ፦** https://wa.me/251930319762
✈️ **የማዕከሉ ቴሌግራም ግሩፕ፦** https://t.me/+JCkdKrZ9WoljZmFk
🛡️ **የኦንላይን ማረጋገጫ ሊንክ፦** ${typeof window !== 'undefined' && window.location.origin ? `${window.location.origin}${window.location.pathname}?contractId=${encodeURIComponent(contract.center.contractId)}&auth=verified` : 'https://t.me/+JCkdKrZ9WoljZmFk'}`;
}

/**
 * Triggers Telegram app deep link or web share dialog to send formatted summary.
 */
export function sendToTelegram(contract: ContractData) {
  const fullSummaryText = formatContractTelegramSummary(contract);
  const compactText = formatCompactTelegramShareText(contract);
  const encodedText = encodeURIComponent(compactText);
  const targetChannel = encodeURIComponent(ADMIN_TELEGRAM_GROUP);

  // Telegram deep link format for native app launch
  const deepLink = `tg://msg_url?url=${targetChannel}&text=${encodedText}`;
  // Telegram web share fallback URL (guaranteed < 2KB so never HTTP 400)
  const webShareUrl = `https://t.me/share/url?url=${targetChannel}&text=${encodedText}`;

  // Always copy full detailed text to clipboard as safety backup
  if (navigator.clipboard) {
    navigator.clipboard.writeText(fullSummaryText).catch(() => {});
  }

  // Attempt to trigger native Telegram deep link or web share
  try {
    const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
    if (isMobile) {
      window.location.href = deepLink;
      setTimeout(() => {
        window.open(webShareUrl, '_blank', 'noopener,noreferrer');
      }, 700);
    } else {
      const win = window.open(webShareUrl, '_blank', 'noopener,noreferrer');
      if (!win) {
        window.location.href = deepLink;
      }
    }
  } catch {
    window.open(webShareUrl, '_blank', 'noopener,noreferrer');
  }
}
