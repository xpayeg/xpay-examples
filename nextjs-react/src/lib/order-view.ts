/**
 * A checkout session as the customer sees it.
 *
 * Every amount on a session and its line items is in `currency`, the currency
 * the merchant priced in. When the card is charged in another currency (a USD
 * price charged in EGP), `presentmentDetails` says what it is charged.
 */

type Amount = number | string | null | undefined;

/** The fields of a checkout session (SDK `Checkout` or API response) this view reads. */
export interface SessionAmounts {
  currency: string;
  amountSubtotal?: Amount;
  amountTotal?: Amount;
  presentmentDetails?: { presentmentAmount: number; presentmentCurrency: string } | null;
  totalDetails?: {
    amountDiscount?: Amount;
    amountTax?: Amount;
    amountPlatformFee?: Amount;
    amountCollectedVat?: Amount;
  } | null;
  lineItems?:
    | {
        id?: string;
        description?: string | null;
        quantity?: number | null;
        amountTotal?: Amount;
        price?: {
          unitAmount?: Amount;
          product?: { name?: string } | null;
        } | null;
      }[]
    | null;
}
export interface OrderLine {
  id: string;
  name: string;
  quantity: number;
  unitAmount: number;
  amountTotal: number;
  currency: string;
}

export interface OrderView {
  /** The currency every amount below is in. */
  currency: string;
  lineItems: OrderLine[];
  amountSubtotal: number;
  discount: number;
  tax: number;
  vat: number;
  platformFee: number;
  amountTotal: number;
  /** What the card is charged, when it is a different currency from the one shown. */
  charge: { amount: number; currency: string } | null;
}

const toNumber = (amount: Amount): number => Number(amount ?? 0) || 0;

export function orderView(session: SessionAmounts): OrderView {
  const totals = session.totalDetails;
  const charged = session.presentmentDetails;

  const lineItems = (session.lineItems ?? []).map((item, index): OrderLine => {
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
