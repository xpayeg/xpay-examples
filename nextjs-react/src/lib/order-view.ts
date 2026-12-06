/**
 * A checkout session as the customer sees it.
 *
 * A session can show its price in one currency and charge the card in another
 * (a USD price charged in EGP). The top-level `currency` and amounts are the
 * charge; the shown amounts are in `presentmentDetails`, on the session and on
 * each line item. Read them first, as the XPay checkout does, so the order is
 * shown in one currency: the one the merchant priced in.
 */

type Amount = number | string | null | undefined;

interface ShownAmounts {
  currency: string;
  amountSubtotal: number;
  amountTotal: number;
  amountDiscount?: number;
  amountCollectedVat?: number;
  amountPlatformFee?: number;
  amountTax?: number;
}

/** The fields of a checkout session (SDK `Checkout` or API response) this view reads. */
export interface SessionAmounts {
  currency: string;
  amountSubtotal?: Amount;
  amountTotal?: Amount;
  presentmentDetails?: ShownAmounts | null;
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
          currency?: string;
          product?: { name?: string } | null;
        } | null;
        presentmentDetails?: { unitAmount: number; amountTotal: number; currency: string } | null;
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
  const shown = session.presentmentDetails;
  const totals = session.totalDetails;
  const currency = shown?.currency ?? session.currency;

  const lineItems = (session.lineItems ?? []).map((item, index): OrderLine => {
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
