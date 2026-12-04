/**
 * Monetary utilities using integer minor units (paisa: 100 paisa = 1 BDT).
 * Prevents floating-point rounding errors in all financial calculations.
 */

export function toMinorUnits(major: number): number {
  return Math.round(major * 100);
}

export function toMajorUnits(minor: number): number {
  return minor / 100;
}

export function formatPrice(minorUnits: number, currency = "BDT"): string {
  const major = minorUnits / 100;
  if (currency === "BDT") {
    return `৳${major.toLocaleString("en-BD", {
      minimumFractionDigits: major % 1 === 0 ? 0 : 2,
      maximumFractionDigits: 2,
    })}`;
  }
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
  }).format(major);
}

export function getEffectivePriceMinor(
  priceMinor: number,
  discountPriceMinor?: number | null
): number {
  if (
    typeof discountPriceMinor === "number" &&
    discountPriceMinor > 0 &&
    discountPriceMinor < priceMinor
  ) {
    return discountPriceMinor;
  }
  return priceMinor;
}

export function getDiscountPercentage(
  priceMinor: number,
  discountPriceMinor?: number | null
): number {
  if (
    typeof discountPriceMinor !== "number" ||
    discountPriceMinor <= 0 ||
    discountPriceMinor >= priceMinor ||
    priceMinor <= 0
  ) {
    return 0;
  }
  return Math.round(((priceMinor - discountPriceMinor) / priceMinor) * 100);
}
