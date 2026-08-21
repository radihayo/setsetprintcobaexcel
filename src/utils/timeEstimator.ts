import { PrintColor } from '../types';

/**
 * Calculates estimated wait time in minutes based on:
 * - Number of pages
 * - Number of copies
 * - Color vs Black/White (color printing takes slightly longer)
 * - Number of orders currently ahead in the queue
 */
export function calculateEstimatedWaitTime(
  pagesToPrint: number,
  copies: number,
  printColor: PrintColor,
  pendingOrdersCount: number = 0
): number {
  const safePages = Math.max(1, pagesToPrint);
  const safeCopies = Math.max(1, copies);
  const totalSheets = safePages * safeCopies;

  // Base machine preparation and file opening time per job ~ 2 minutes
  const basePrepMinutes = 2;

  // Print speed estimate:
  // Black & White: ~ 15 sheets/minute (~0.07 min/sheet)
  // Color: ~ 8 sheets/minute (~0.125 min/sheet)
  const isBW = printColor === 'HITAM_PUTIH';
  const printTimeMinutes = totalSheets * (isBW ? 0.08 : 0.15);

  // Queue buffer: each pending job ahead takes ~ 3.5 minutes on average
  const queueDelayMinutes = pendingOrdersCount * 3.5;

  const totalRawMinutes = basePrepMinutes + printTimeMinutes + queueDelayMinutes;

  // Round up to nearest 5 minutes for friendly school buffer (e.g. 5, 10, 15, 20, 25 min)
  const rounded = Math.max(5, Math.ceil(totalRawMinutes / 5) * 5);
  return rounded;
}

export function formatEstimatedTime(minutes: number): string {
  if (minutes < 60) {
    return `± ${minutes} menit`;
  }
  const hours = Math.floor(minutes / 60);
  const remainingMins = minutes % 60;
  if (remainingMins === 0) {
    return `± ${hours} jam`;
  }
  return `± ${hours} jam ${remainingMins} menit`;
}
