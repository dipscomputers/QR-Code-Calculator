/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type AppScreen = 'calculator' | 'payment_qr' | 'success' | 'expired';

export interface PaymentDetails {
  amount: number;
  upiId: string;
  payeeName: string;
  upiLink: string;
  transactionId: string;
  timestamp: Date;
}
