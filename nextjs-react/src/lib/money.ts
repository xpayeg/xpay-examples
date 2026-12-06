/** Digits after the decimal point for a currency: 2 for EGP and USD, 3 for KWD. */
function minorUnitDigits(currency: string): number {
  return new Intl.NumberFormat("en", { style: "currency", currency }).resolvedOptions()
    .maximumFractionDigits!;
}

/**
 * An amount in the currency's smallest unit, written with its currency code:
 * `formatMoney(1000, "USD")` is `USD 10.00`, `formatMoney(10500, "KWD")` is `KWD 10.500`.
 */
export function formatMoney(amount: number, currency: string): string {
  const digits = minorUnitDigits(currency);
  return `${currency} ${(amount / 10 ** digits).toFixed(digits)}`;
}
