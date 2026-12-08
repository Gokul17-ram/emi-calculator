# Loan EMI Calculator

A small React component that computes a loan's monthly EMI and total interest.

## Features

- Inputs: loan amount, annual interest rate, tenure (years or months)
- Validation with inline messages (shown after a field is touched):
  - Amount: ₹1,000 – ₹10,00,00,000
  - Rate: 0.1% – 40% p.a.
  - Tenure: whole number, 1 month – 30 years
- Outputs: monthly EMI, total interest, total payment (₹, Indian digit grouping)
- Results update live; hidden while any input is invalid
- Accessible: labelled inputs, `aria-invalid`, `role="alert"` errors, live-region results
- Light and dark theme via `prefers-color-scheme`

## Formula

```
EMI = P × r × (1 + r)^n / ((1 + r)^n − 1)
r = annual rate / 12 / 100,  n = tenure in months
Total interest = EMI × n − P
```

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # unit tests for the math and validation
npm run build
```

## Structure

```
src/
  emi.js             pure calculation, validation, formatting
  emi.test.js        Vitest tests
  EmiCalculator.jsx  the component (drop-in, optional default props)
  main.jsx           entry point
  styles.css
```

## Use as a component

```jsx
import EmiCalculator from "./EmiCalculator.jsx";
<EmiCalculator defaultAmount="750000" defaultRate="8.5" defaultTenure="7" />
```

Assumes a standard reducing-balance loan with monthly compounding; it does not include processing fees, prepayments or floating-rate changes.
