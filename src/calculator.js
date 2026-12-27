/** Clamp user input to the supported numeric range. */
export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, Number.isFinite(value) ? value : min));
}

export const DEFAULTS = Object.freeze({ price: 555, discount: 30, commission: 7 });

export const LIMITS = Object.freeze({
  price: 1_000_000_000,
  discount: 1_000_000_000,
  commission: 100,
});

/**
 * Calculate estimated seller proceeds in RUB.
 * Monetary calculations use integer kopecks, with commission rounded once.
 * Commission is represented to one decimal place, matching the UI.
 */
export function calculateRevenue(price, discount, commission) {
  const priceKopecks = Math.round(clamp(price, 0, LIMITS.price) * 100);
  const discountKopecks = Math.round(clamp(discount, 0, LIMITS.discount) * 100);
  const rateTenths = Math.round(clamp(commission, 0, LIMITS.commission) * 10);
  const feeKopecks = Math.round(priceKopecks * rateTenths / 1000);
  const deductionsKopecks = discountKopecks + feeKopecks;
  const netKopecks = priceKopecks - deductionsKopecks;

  return {
    price: priceKopecks / 100,
    discount: discountKopecks / 100,
    commission: rateTenths / 10,
    fee: feeKopecks / 100,
    deductions: deductionsKopecks / 100,
    net: netKopecks / 100,
    withoutDiscount: (priceKopecks - feeKopecks) / 100,
    retainedPercent: priceKopecks ? 100 * netKopecks / priceKopecks : null,
  };
}
