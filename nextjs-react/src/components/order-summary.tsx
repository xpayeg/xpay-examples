"use client";

import { Minus, Plus } from "lucide-react";
import { formatMoney } from "@/lib/money";
import type { OrderView } from "@/lib/order-view";

interface Discount {
  promotionCodeCode?: string | null;
  coupon?: { name?: string | null } | null;
}

export interface OrderSummaryProps {
  order: OrderView;
  discounts?: Discount[];
  onUpdateQuantity?: (lineItemId: string, quantity: number) => void;
}

export function OrderSummary({ order, discounts, onUpdateQuantity }: OrderSummaryProps) {
  const { currency, discount, tax, vat, platformFee } = order;
  const hasBreakdown = discount || tax || vat || platformFee;

  return (
    <div className="flex flex-col">
      {order.lineItems.length > 0 && (
        <div className="mb-4 space-y-3">
          {order.lineItems.map((item) => (
            <div key={item.id} className="flex items-center justify-between gap-3">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{item.name}</p>
                <p className="text-xs text-muted-foreground">
                  {formatMoney(item.unitAmount, item.currency)} each
                </p>
              </div>

              {onUpdateQuantity ? (
                <div className="flex items-center rounded-md border border-border/50 bg-background">
                  <button
                    onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
                    disabled={item.quantity <= 1}
                    className="flex h-6 w-6 items-center justify-center text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-40"
                  >
                    <Minus className="h-3 w-3" />
                  </button>
                  <span className="w-5 text-center text-xs font-medium">{item.quantity}</span>
                  <button
                    onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                    className="flex h-6 w-6 items-center justify-center text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                </div>
              ) : (
                <span className="text-xs text-muted-foreground">×{item.quantity}</span>
              )}

              <span className="min-w-[70px] text-right text-sm font-medium">
                {formatMoney(item.amountTotal, item.currency)}
              </span>
            </div>
          ))}
        </div>
      )}

      {discounts && discounts.length > 0 && (
        <div className="mb-4 flex items-center gap-2">
          <span className="bg-success/10 text-success ring-success/20 rounded px-2 py-0.5 text-xs font-medium ring-1 ring-inset">
            {discounts[0]?.promotionCodeCode ?? discounts[0]?.coupon?.name ?? "Discount Applied"}
          </span>
        </div>
      )}

      {hasBreakdown ? (
        <>
          <div className="my-3 h-px w-full bg-border/50" />
          <div className="space-y-2">
            <Row label="Subtotal" value={formatMoney(order.amountSubtotal, currency)} />
            {discount > 0 && (
              <Row label="Discount" value={`-${formatMoney(discount, currency)}`} green />
            )}
            {tax > 0 && <Row label="Tax" value={formatMoney(tax, currency)} />}
            {vat > 0 && <Row label="VAT" value={formatMoney(vat, currency)} />}
            {platformFee > 0 && (
              <Row label="Processing Fee" value={formatMoney(platformFee, currency)} />
            )}
          </div>
        </>
      ) : null}

      <div className="my-3 h-px w-full bg-border/50" />
      <div className="flex items-baseline justify-between">
        <span className="text-sm font-medium">Total</span>
        <span className="text-base font-semibold">{formatMoney(order.amountTotal, currency)}</span>
      </div>
    </div>
  );
}

function Row({ label, value, green }: { label: string; value: string; green?: boolean }) {
  return (
    <div className="flex justify-between text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className={green ? "text-success font-medium" : "font-medium text-foreground"}>
        {value}
      </span>
    </div>
  );
}
