export interface Bank {
  id: string;
  name: string;
  /** shown as a two-letter mono tile */
  initials: string;
}

/** Popular banks as quick picks (mock net banking — never a real bank login). */
export const POPULAR_BANKS: Bank[] = [
  { id: "sbi", name: "State Bank of India", initials: "SB" },
  { id: "hdfc", name: "HDFC Bank", initials: "HD" },
  { id: "icici", name: "ICICI Bank", initials: "IC" },
  { id: "axis", name: "Axis Bank", initials: "AX" },
  { id: "kotak", name: "Kotak Mahindra Bank", initials: "KO" },
];

export const ALL_BANKS: Bank[] = [
  ...POPULAR_BANKS,
  { id: "pnb", name: "Punjab National Bank", initials: "PN" },
  { id: "baroda", name: "Bank of Baroda", initials: "BO" },
  { id: "canara", name: "Canara Bank", initials: "CA" },
  { id: "union", name: "Union Bank of India", initials: "UB" },
  { id: "idfc", name: "IDFC First Bank", initials: "ID" },
  { id: "yes", name: "Yes Bank", initials: "YE" },
  { id: "indusind", name: "IndusInd Bank", initials: "IN" },
  { id: "federal", name: "Federal Bank", initials: "FE" },
  { id: "bandhan", name: "Bandhan Bank", initials: "BA" },
  { id: "rbl", name: "RBL Bank", initials: "RB" },
];

export function getBank(id: string): Bank | undefined {
  return ALL_BANKS.find((b) => b.id === id);
}
