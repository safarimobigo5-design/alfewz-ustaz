import { ContractData } from '../types';

export const getTodayEthiopianOrGregorian = (): string => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${day}/${month}/${year}`;
};

export const generateContractId = (): string => {
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  return `OQ-AGR-${new Date().getFullYear()}-${randomNum}`;
};

export const defaultContractData: ContractData = {
  center: {
    name: 'አልፈውዝ የቁርኣን ማዕከል (ALFEWZ QUREAN CENTER)',
    contractId: generateContractId(),
    startDate: getTodayEthiopianOrGregorian(),
    duration: '1 ዓመት (1 Year)',
    representativeName: 'ኡስታዝ አህመድ ሙሐመድ',
    representativeRole: 'የማዕከሉ ዳይሬክተር / አስተዳዳሪ',
    confirmationDate: getTodayEthiopianOrGregorian(),
    sealImage: '',
    digitalSignature: '',
    telegramChannel: 'https://t.me/+JCkdKrZ9WoljZmFk',
    phone: '0930319762 / 0967808285',
  },
  ustaz: {
    fullName: '',
    fatherName: '',
    phone: '',
    idPassportNumber: '',
    telegramUsername: '',
    whatsappNumber: '',
    city: '',
    subjects: {
      quranReading: true,
      tajweed: true,
      hifz: false,
      qaidaNoorania: true,
      islamicEducation: false,
      other: '',
    },
  },
  guarantor: {
    fullName: '',
    phone: '',
    idNumber: '',
    address: '',
    relationship: '',
    agreed: true,
    signatureDate: getTodayEthiopianOrGregorian(),
    digitalSignature: '',
  },
  agreements: {
    section3_obligations: true,
    section4_studentCount: true,
    section5_salarySystem: true,
    section6_salaryDeposit: true,
    section7_punctuality: true,
    section8_absence: true,
    section9_ethics: true,
    section10_centerObligations: true,
    section11_confidentiality: true,
  },
  calculation: {
    studentCount: 5,
    ratePerStudent: 900,
    hasGuarantor: true,
  },
  finalConfirmation: {
    readAndUnderstood: true,
    informationCorrect: true,
    voluntarilyAccepted: true,
    threeMonthPenaltyAccepted: false,
    ustazFullName: '',
    signatureDate: getTodayEthiopianOrGregorian(),
    digitalSignature: '',
  },
};
