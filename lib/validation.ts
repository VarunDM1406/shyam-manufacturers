// Pure validators shared by client forms (fast feedback) and server
// actions (the actual enforcement). Each returns an error message, or
// null when the value is fine.

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isValidEmail(value: string): boolean {
  const email = value.trim();
  return email.length <= 254 && EMAIL_RE.test(email);
}

/** Indian mobile number, with or without +91 / 91 / leading 0. */
export function normalizeIndianPhone(value: string): string | null {
  let digits = value.replace(/\D/g, "");

  if (digits.length === 12 && digits.startsWith("91")) {
    digits = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith("0")) {
    digits = digits.slice(1);
  }

  return /^[6-9]\d{9}$/.test(digits) ? digits : null;
}

export function isValidPincode(value: string): boolean {
  return /^[1-9]\d{5}$/.test(value.trim());
}

export type AddressFields = {
  fullName: string;
  phone: string;
  addressLine1: string;
  city: string;
  state: string;
  postalCode: string;
};

export function validateAddress(a: AddressFields): string | null {
  const name = a.fullName.trim();

  if (name.length < 2 || name.length > 100) {
    return "Please enter your full name.";
  }

  if (!normalizeIndianPhone(a.phone)) {
    return "Please enter a valid 10-digit mobile number.";
  }

  const line = a.addressLine1.trim();

  if (line.length < 5 || line.length > 200) {
    return "Please enter your full delivery address.";
  }

  const city = a.city.trim();
  const state = a.state.trim();

  if (city.length < 2 || city.length > 80) {
    return "Please enter a valid city.";
  }

  if (state.length < 2 || state.length > 80) {
    return "Please enter a valid state.";
  }

  if (!isValidPincode(a.postalCode)) {
    return "Please enter a valid 6-digit PIN code.";
  }

  return null;
}


/** Indian GSTIN, e.g. 03ABCDE1234F1Z5. */
export function isValidGstin(value: string): boolean {
  return /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(
    value.trim().toUpperCase()
  );
}

/** GST is charged on goods after discount; shipping is left out. */
export function calculateGst(taxable: number, percent: number): number {
  return Math.round(Math.max(0, taxable) * Math.max(0, percent)) / 100;
}
