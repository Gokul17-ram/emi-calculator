import { useMemo, useState } from "react";
import {
  calculateEmi,
  formatCurrency,
  parseNumber,
  toMonths,
  validate,
} from "./emi.js";

export default function EmiCalculator({
  defaultAmount = "500000",
  defaultRate = "9",
  defaultTenure = "5",
  defaultUnit = "years",
}) {
  const [amount, setAmount] = useState(defaultAmount);
  const [rate, setRate] = useState(defaultRate);
  const [tenureValue, setTenureValue] = useState(defaultTenure);
  const [tenureUnit, setTenureUnit] = useState(defaultUnit);
  const [touched, setTouched] = useState({});

  const errors = useMemo(
    () => validate({ amount, rate, tenureValue, tenureUnit }),
    [amount, rate, tenureValue, tenureUnit]
  );
  const isValid = Object.keys(errors).length === 0;

  const result = useMemo(() => {
    if (!isValid) return null;
    return calculateEmi(
      parseNumber(amount),
      parseNumber(rate),
      toMonths(parseNumber(tenureValue), tenureUnit)
    );
  }, [isValid, amount, rate, tenureValue, tenureUnit]);

  const touch = (name) => setTouched((t) => ({ ...t, [name]: true }));
  const show = (name) => touched[name] && errors[name];

  return (
    <main className="emi">
      <h1>Loan EMI Calculator</h1>

      <form className="emi__form" onSubmit={(e) => e.preventDefault()} noValidate>
        <Field label="Loan amount (₹)" id="amount" error={show("amount")}>
          <input
            id="amount"
            inputMode="decimal"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            onBlur={() => touch("amount")}
            aria-invalid={Boolean(show("amount"))}
            aria-describedby={show("amount") ? "amount-error" : undefined}
          />
        </Field>

        <Field label="Annual interest rate (%)" id="rate" error={show("rate")}>
          <input
            id="rate"
            inputMode="decimal"
            value={rate}
            onChange={(e) => setRate(e.target.value)}
            onBlur={() => touch("rate")}
            aria-invalid={Boolean(show("rate"))}
            aria-describedby={show("rate") ? "rate-error" : undefined}
          />
        </Field>

        <Field label="Tenure" id="tenure" error={show("tenure")}>
          <div className="emi__row">
            <input
              id="tenure"
              inputMode="numeric"
              value={tenureValue}
              onChange={(e) => setTenureValue(e.target.value)}
              onBlur={() => touch("tenure")}
              aria-invalid={Boolean(show("tenure"))}
              aria-describedby={show("tenure") ? "tenure-error" : undefined}
            />
            <select
              aria-label="Tenure unit"
              value={tenureUnit}
              onChange={(e) => setTenureUnit(e.target.value)}
            >
              <option value="years">Years</option>
              <option value="months">Months</option>
            </select>
          </div>
        </Field>
      </form>

      <section className="emi__result" aria-live="polite">
        {result ? (
          <>
            <Stat label="Monthly EMI" value={formatCurrency(result.emi)} big />
            <Stat label="Total interest" value={formatCurrency(result.totalInterest)} />
            <Stat label="Total payment" value={formatCurrency(result.totalPayment)} />
          </>
        ) : (
          <p className="emi__hint">Fix the highlighted fields to see your EMI.</p>
        )}
      </section>
    </main>
  );
}

function Field({ label, id, error, children }) {
  return (
    <div className={`field${error ? " field--error" : ""}`}>
      <label htmlFor={id}>{label}</label>
      {children}
      {error && (
        <p className="field__error" id={`${id}-error`} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

function Stat({ label, value, big }) {
  return (
    <div className={`stat${big ? " stat--big" : ""}`}>
      <span className="stat__label">{label}</span>
      <span className="stat__value">{value}</span>
    </div>
  );
}
