// Tập con kiểu từ docs/api/openapi.yaml dùng cho màn Tạo doanh thu. Sau này sinh tự động từ OpenAPI.
import type { MoneyString } from '@/lib/money';

export type RevenueType =
  | 'ProductSales' | 'ServiceRevenue' | 'ContractRevenue' | 'OnlineSales'
  | 'OtherOperatingRevenue' | 'FinancialIncome' | 'OtherIncome';
export const REVENUE_TYPES: RevenueType[] = [
  'ProductSales', 'ServiceRevenue', 'ContractRevenue', 'OnlineSales', 'OtherOperatingRevenue', 'FinancialIncome', 'OtherIncome',
];

export type RevenueIntent = 'draft' | 'submit' | 'post';
export type EventStatus = 'Draft' | 'PendingApproval' | 'Approved' | 'Posted' | 'Reversed' | 'Cancelled';
export type PaymentStatus = 'Unpaid' | 'PartiallyPaid' | 'Paid' | 'Unapplied' | 'Reversed' | 'NotApplicable';

export interface RevenueItemInput { itemName: string; quantity: string; unitPrice: MoneyString }
export interface PaymentIntentInput { accountId: string; amount: MoneyString; paymentDate: string; method?: string; reference?: string }

export interface RevenueCreate {
  intent: RevenueIntent;
  revenueDate: string;
  revenueType: RevenueType;
  categoryId: string;
  channelId?: string;
  customerId?: string;
  branchId?: string;
  description?: string;
  reference?: string;
  currency?: string;
  items?: RevenueItemInput[];
  grossAmount?: MoneyString;
  discountAmount?: MoneyString;
  dueDate?: string;
  treatAsAdvance?: boolean;
  collection?: PaymentIntentInput;
  confirmDuplicate?: boolean;
}

export interface Revenue { id: string; status: EventStatus; paymentStatus: PaymentStatus; netAmount: MoneyString; currency: string; version: number }

export interface TransactionPreview {
  currency: string;
  grossAmount?: MoneyString;
  netAmount: MoneyString;
  collectedAmount: MoneyString;
  outstandingAmount: MoneyString;
  recognizedAmount?: MoneyString;
  periodId?: string | null;
  periodStatus?: 'Open' | 'Closing' | 'Closed' | 'NoPeriod';
  warnings?: { code: string; message?: string }[];
}

export interface Account { id: string; name: string; accountType: string; currency: string; status: string; bookBalance?: string }
export interface RefItem { id: string; name: string }
export interface Page<T> { items: T[]; total: number; page: number; size: number; asOf: string }
