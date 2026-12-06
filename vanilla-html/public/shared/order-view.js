/*
 * A checkout session as the customer sees it.
 *
 * Every amount on a session and its line items is in `currency`, the
 * currency the merchant priced in. When the card is charged in another
 * currency (a USD price charged in EGP), `presentmentDetails` says what it
 * is charged: `{ presentmentAmount, presentmentCurrency, exchangeRate }`.
 *
 * Works on both the SDK's session (`initCheckout`) and the API's session
 * (`GET /checkout/sessions/:id`).
 */

/** Digits after the decimal point for a currency: 2 for EGP and USD, 3 for KWD. */
function minorUnitDigits(currency) {
  return new Intl.NumberFormat("en", { style: "currency", currency }).resolvedOptions()
    .maximumFractionDigits;
}

/**
 * An amount in the currency's smallest unit, written with its currency code:
 * `formatMoney(1000, "USD")` is `USD 10.00`, `formatMoney(10500, "KWD")` is `KWD 10.500`.
 */
export function formatMoney(amount, currency) {
  const digits = minorUnitDigits(currency);
  return `${currency} ${(Number(amount) / 10 ** digits).toFixed(digits)}`;
}

const toNumber = (amount) => Number(amount ?? 0) || 0;

/**
 * Every amount of the order in the price currency, plus `charge`: what the
 * card is charged, when that is a different currency.
 */
export function orderView(session) {
  const totals = session.totalDetails;
  const charged = session.presentmentDetails;

  const lineItems = (session.lineItems ?? []).map((item, index) => {
    const quantity = item.quantity ?? 1;
    const unitAmount = toNumber(item.price?.unitAmount);
    return {
      id: item.id ?? String(index),
      name: item.price?.product?.name ?? item.description ?? "Item",
      quantity,
      unitAmount,
      amountTotal: item.amountTotal == null ? unitAmount * quantity : toNumber(item.amountTotal),
      currency: session.currency,
    };
  });

  return {
    currency: session.currency,
    lineItems,
    amountSubtotal: toNumber(session.amountSubtotal),
    discount: toNumber(totals?.amountDiscount),
    tax: toNumber(totals?.amountTax),
    vat: toNumber(totals?.amountCollectedVat),
    platformFee: toNumber(totals?.amountPlatformFee),
    amountTotal: toNumber(session.amountTotal),
    charge: charged
      ? { amount: charged.presentmentAmount, currency: charged.presentmentCurrency }
      : null,
  };
}
