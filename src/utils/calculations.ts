import { StayCalculation } from '../types/rentoria';

export function calculateStayBreakdown(params: {
  checkIn: string;
  checkOut: string;
  pricePerNight: number;
  extraFees?: number;
  depositPercent: number;
  minNights: number;
  maxNights: number;
}): StayCalculation {
  const { checkIn, checkOut, pricePerNight, depositPercent, minNights, maxNights } = params;

  const start = checkIn ? new Date(`${checkIn}T00:00:00`) : null;
  const end = checkOut ? new Date(`${checkOut}T00:00:00`) : null;

  let nights = 0;
  let isValidDates = false;

  if (start && end && !Number.isNaN(start.getTime()) && !Number.isNaN(end.getTime())) {
    const diffMs = end.getTime() - start.getTime();
    const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));
    if (diffDays > 0) {
      nights = diffDays;
      isValidDates = true;
    }
  }

  const effectiveNights = isValidDates ? nights : Math.max(1, minNights || 1);
  const subtotal = Math.round(effectiveNights * pricePerNight * 100) / 100;
  const totalPrice = subtotal;
  const depositAmount = Math.round(((totalPrice * depositPercent) / 100) * 100) / 100;
  const remainingBalance = Math.round((totalPrice - depositAmount) * 100) / 100;

  return {
    nights: isValidDates ? nights : 0,
    pricePerNight,
    subtotal,
    extraFees: 0,
    totalPrice,
    depositPercent,
    depositAmount,
    remainingBalance,
    isValidDates,
    meetsMinNights: isValidDates && nights >= 1,
    meetsMaxNights: isValidDates && nights <= maxNights,
  };
}

export function formatEuro(amount: number): string {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
  }).format(amount);
}

export function sanitizeDocId(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 100);
}
