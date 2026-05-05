const CURRENCY_LABELS: Record<string, string> = { usd: 'USD' };

export const formatPrice = (amount: number, currency: string): string => {
  const label = CURRENCY_LABELS[currency] ?? currency.toUpperCase();
  const formatted = new Intl.NumberFormat('uk-UA').format(amount);
  return `${formatted} ${label}`;
};
