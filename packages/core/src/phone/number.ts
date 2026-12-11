/**
 * Iranian phone numbers arrive in many shapes (+98 912…, 0098912…, 912…,
 * Persian digits, spaces, dashes). Normalize to one canonical form so a call
 * can be matched to a party's stored number.
 */
const PERSIAN = "۰۱۲۳۴۵۶۷۸۹";
const ARABIC = "٠١٢٣٤٥٦٧٨٩";

const latinDigits = (s: string): string =>
  s.replace(/[۰-۹٠-٩]/g, (ch) => {
    const p = PERSIAN.indexOf(ch);
    return String(p >= 0 ? p : ARABIC.indexOf(ch));
  });

/** Canonical form: national format with leading 0, e.g. 09121234567 / 02166778899. */
export const normalizePhone = (raw: string): string => {
  let d = latinDigits(raw).replace(/\D/g, "");
  if (d.startsWith("0098")) d = d.slice(4);
  else if (d.startsWith("98") && d.length >= 12) d = d.slice(2);
  if (d.length > 0 && !d.startsWith("0")) d = "0" + d;
  return d;
};

export const samePhone = (a: string, b: string): boolean => {
  const na = normalizePhone(a);
  return na.length > 0 && na === normalizePhone(b);
};
