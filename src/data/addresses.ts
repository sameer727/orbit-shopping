export interface Address {
  id: string;
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pin: string;
  label: string;
}

/**
 * Synthetic demo addresses only. No real personal data is collected or transmitted;
 * everything stays in the browser for this assignment.
 */
export const ADDRESSES: Address[] = [
  {
    id: "addr-home",
    fullName: "Aarav Sharma",
    phone: "9876543210",
    line1: "402, Nest Residency",
    line2: "12th Main, Indiranagar",
    city: "Bengaluru",
    state: "Karnataka",
    pin: "560038",
    label: "Home",
  },
  {
    id: "addr-work",
    fullName: "Aarav Sharma",
    phone: "9876501234",
    line1: "4th Floor, Prestige Tech Park",
    line2: "Kadubeesanahalli",
    city: "Bengaluru",
    state: "Karnataka",
    pin: "560103",
    label: "Work",
  },
];

export const STATES = [
  "Andhra Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Tamil Nadu",
  "Telangana",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
];
