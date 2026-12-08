import { describe, it, expect } from "vitest";
import { calculateEmi, validate, toMonths } from "./emi.js";

describe("calculateEmi", () => {
  it("matches a known value (10L @ 10% for 5 years)", () => {
    const { emi, totalInterest, totalPayment } = calculateEmi(1000000, 10, 60);
    expect(emi).toBeCloseTo(21247.04, 2);
    expect(totalPayment).toBeCloseTo(1274822.4, 0);
    expect(totalInterest).toBeCloseTo(274822.4, 0);
  });

  it("handles a very small rate without dividing by zero", () => {
    const { emi } = calculateEmi(120000, 0.1, 12);
    expect(Number.isFinite(emi)).toBe(true);
    expect(emi).toBeGreaterThan(10000);
  });

  it("handles a zero rate as straight-line repayment", () => {
    const { emi, totalInterest } = calculateEmi(120000, 0, 12);
    expect(emi).toBe(10000);
    expect(totalInterest).toBe(0);
  });
});

describe("toMonths", () => {
  it("converts years to months", () => {
    expect(toMonths(5, "years")).toBe(60);
    expect(toMonths(18, "months")).toBe(18);
  });
});

describe("validate", () => {
  const ok = { amount: "500000", rate: "8.5", tenureValue: "5", tenureUnit: "years" };

  it("accepts valid input", () => {
    expect(validate(ok)).toEqual({});
  });

  it("flags empty fields", () => {
    const e = validate({ amount: "", rate: "", tenureValue: "", tenureUnit: "years" });
    expect(Object.keys(e).sort()).toEqual(["amount", "rate", "tenure"]);
  });

  it("rejects out-of-range and non-numeric values", () => {
    expect(validate({ ...ok, amount: "abc" }).amount).toBeTruthy();
    expect(validate({ ...ok, amount: "-5" }).amount).toBeTruthy();
    expect(validate({ ...ok, rate: "0" }).rate).toBeTruthy();
    expect(validate({ ...ok, rate: "55" }).rate).toBeTruthy();
  });

  it("enforces whole-number tenure within 30 years", () => {
    expect(validate({ ...ok, tenureValue: "2.5" }).tenure).toBeTruthy();
    expect(validate({ ...ok, tenureValue: "31" }).tenure).toBeTruthy();
    expect(validate({ ...ok, tenureValue: "361", tenureUnit: "months" }).tenure).toBeTruthy();
    expect(validate({ ...ok, tenureValue: "360", tenureUnit: "months" })).toEqual({});
  });

  it("allows comma-formatted amounts", () => {
    expect(validate({ ...ok, amount: "5,00,000" })).toEqual({});
  });
});
