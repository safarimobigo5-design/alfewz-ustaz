export interface UstazInfo {
  fullName: string;
  fatherName: string;
  phone: string;
  idPassportNumber: string;
  telegramUsername: string;
  whatsappNumber: string;
  city: string;
  subjects: {
    quranReading: boolean;
    tajweed: boolean;
    hifz: boolean;
    qaidaNoorania: boolean;
    islamicEducation: boolean;
    other: string;
  };
}

export interface GuarantorInfo {
  fullName: string;
  phone: string;
  idNumber: string;
  address: string;
  relationship: string;
  agreed: boolean; // section 13 agreement
  signatureDate: string;
  digitalSignature: string; // base64 canvas image or text
}

export interface CenterInfo {
  name: string;
  contractId: string;
  startDate: string;
  duration: string;
  representativeName: string;
  representativeRole: string;
  confirmationDate: string;
  sealImage: string; // base64 or placeholder
  digitalSignature: string;
  telegramChannel?: string;
  phone?: string;
}

export interface SectionAgreements {
  section3_obligations: boolean;
  section4_studentCount: boolean;
  section5_salarySystem: boolean;
  section6_salaryDeposit: boolean;
  section7_punctuality: boolean;
  section8_absence: boolean;
  section9_ethics: boolean;
  section10_centerObligations: boolean;
  section11_confidentiality: boolean;
}

export interface FinalConfirmation {
  readAndUnderstood: boolean;
  informationCorrect: boolean;
  voluntarilyAccepted: boolean;
  threeMonthPenaltyAccepted: boolean;
  ustazFullName: string;
  signatureDate: string;
  digitalSignature: string; // base64 image or typed signature
}

export interface CalculationDetails {
  studentCount: number;
  ratePerStudent: number; // Default 900 ETB
  hasGuarantor: boolean;
}

export interface ContractData {
  center: CenterInfo;
  ustaz: UstazInfo;
  guarantor: GuarantorInfo;
  agreements: SectionAgreements;
  calculation: CalculationDetails;
  finalConfirmation: FinalConfirmation;
}
