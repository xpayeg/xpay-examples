/*
 * A checkout session as the customer sees it.
 *
 * A session can show its price in one currency and charge the card in
 * another (a USD price charged in EGP). The top-level `currency` and amounts
 * are the charge; the shown amounts are in `presentmentDetails`, on the
 * session and on each line item. Read them first, as the XPay checkout does,
 * so the order is shown in one currency: the one the merchant priced in.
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
 * Every amount of the order in one currency, plus `charge`: what the card is
 * charged, when that is a different currency from the one shown.
 */
export function orderView(session) {
  const shown = session.presentmentDetails;
  const totals = session.totalDetails;
  const currency = shown?.currency ?? session.currency;

  const lineItems = (session.lineItems ?? []).map((item, index) => {
    const line = item.presentmentDetails;
    const quantity = item.quantity ?? 1;
    const unitAmount = line ? line.unitAmount : toNumber(item.price?.unitAmount);
    return {
      id: item.id ?? String(index),
      name: item.price?.product?.name ?? item.description ?? "Item",
      quantity,
      unitAmount,
      amountTotal: line
        ? line.amountTotal
        : item.amountTotal == null
          ? unitAmount * quantity
          : toNumber(item.amountTotal),
      currency: line?.currency ?? item.price?.currency ?? session.currency,
    };
  });

  const chargeTotal = toNumber(session.amountTotal);
  return {
    currency,
    lineItems,
    amountSubtotal: shown ? shown.amountSubtotal : toNumber(session.amountSubtotal),
    discount: shown ? (shown.amountDiscount ?? 0) : toNumber(totals?.amountDiscount),
    tax: shown ? (shown.amountTax ?? 0) : toNumber(totals?.amountTax),
    vat: shown ? (shown.amountCollectedVat ?? 0) : toNumber(totals?.amountCollectedVat),
    platformFee: shown ? (shown.amountPlatformFee ?? 0) : toNumber(totals?.amountPlatformFee),
    amountTotal: shown ? shown.amountTotal : chargeTotal,
    charge:
      shown && shown.currency !== session.currency
        ? { amount: chargeTotal, currency: session.currency }
        : null,
  };
}
