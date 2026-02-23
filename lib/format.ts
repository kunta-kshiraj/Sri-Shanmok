/**
 * Format product price for display: "₹200" or "₹200 / 500g"
 */
export function formatProductPrice(priceInPaise: number, quantityLabel?: string | null): string {
  const rupees = (priceInPaise / 100).toFixed(2);
  if (quantityLabel?.trim()) {
    return `₹${rupees} / ${quantityLabel.trim()}`;
  }
  return `₹${rupees}`;
}
