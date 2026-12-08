/**
 * Pure EMI helpers (no React) so they are easy to unit test.
 */

export const LIMITS = {
  amount: { min: 1000, max: 100000000 },
  rate: { min: 0.1, max: 40 }, // annual %, p.a.
  tenure: { min: 1, max: 360 }, // months
};

/** Validate raw string inputs. Returns { field: message } (empty when valid). */
export function validate({ amount, rate, tenureValue, tenureUnit }) {
  const errors = {};

  const a = parseNumber(amount);
  if (amount === "" || a === null) errors.amount = "Enter a loan amount.";
  else if (a < LIMITS.amount.min || a > LIMITS.amount.max)
    errors.amount = `Amount must be between ${LIMITS.amount.min.toLocaleString("en-IN")} and ${LIMITS.amount.max.toLocaleString("en-IN")}.`;

  const r = parseNumber(rate);
  if (rate === "" || r === null) errors.rate = "Enter an interest rate.";
  else if (r < LIMITS.rate.min || r > LIMITS.rate.max)
    errors.rate = `Rate must be between ${LIMITS.rate.min}% and ${LIMITS.rate.max}%.`;

  const t = parseNumber(tenureValue);
  if (tenureValue === "" || t === null) errors.tenure = "Enter a tenure.";
  else if (!Number.isInteger(t)) errors.tenure = "Tenure must be a whole number.";
  else {
    const months = tenureUnit === "years" ? t * 12 : t;
    if (months < LIMITS.tenure.min || months > LIMITS.tenure.max)
      errors.tenure = "Tenure must be between 1 month and 30 years.";
  }

  return errors;
}

function parseNumber(value) {
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  const cleaned = String(value).replace(/,/g, "").trim();
  if (cleaned === "") return null;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : null;
}

/**
 * EMI = P * r * (1+r)^n / ((1+r)^n - 1), r = annual rate / 12 / 100.
 * Returns { emi, totalPayment, totalInterest } rounded to 2 decimals.
 */
export function calculateEmi(principal, annualRatePercent, months) {
  const r = annualRatePercent / 12 / 100;
  const emi =
    r === 0
      ? principal / months
      : (principal * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1);
  const totalPayment = emi * months;
  return {
    emi: round2(emi),
    totalPayment: round2(totalPayment),
    totalInterest: round2(totalPayment - principal),
  };
}

export function toMonths(value, unit) {
  return unit === "years" ? value * 12 : value;
}

function round2(n) {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function formatCurrency(n) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(n);
}

export { parseNumber };
