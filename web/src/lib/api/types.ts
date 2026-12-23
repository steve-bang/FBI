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

export type PermittedAction = 'View' | 'Edit' | 'Post' | 'Cancel' | 'Reverse' | 'Duplicate' | 'RecordCollection' | 'RecordPayment' | 'ApplyUnapplied';
export type DebtStatus = 'Open' | 'PartiallySettled' | 'Settled' | 'Disputed' | 'WrittenOff' | 'Cancelled';

export interface LinkedPayment {
  paymentId: string; amount: string; paymentDate: string; accountId?: string; status: 'Posted' | 'Reversed';
  // GIẢ ĐỊNH G5: chưa có trong OpenAPI
  reference?: string; accountName?: string;
}
export interface DebtSummary { id: string; originalAmount?: string; outstandingAmount: string; dueDate?: string; status: DebtStatus }

/** GET revenue + các trường hiển thị GIẢ ĐỊNH (G5, docs/api/README). */
export interface RevenueDetail extends Revenue {
  reference?: string;
  revenueDate: string;
  revenueType: RevenueType;
  categoryId: string; channelId?: string; customerId?: string; branchId?: string;
  description?: string;
  items?: { itemName: string; quantity: string; unitPrice: string; lineAmount: string }[];
  grossAmount?: string; discountAmount?: string; adjustmentAmount?: string;
  dueDate?: string; documentStatus?: 'Present' | 'Missing';
  reversalOfId?: string | null;
  receivable?: DebtSummary | null;
  collections?: LinkedPayment[];
  permittedActions?: PermittedAction[];
  createdAt?: string; updatedAt?: string;
  // G5
  customerName?: string; categoryName?: string; channelName?: string; createdByName?: string;
  period?: { label: string; status: 'Open' | 'Closing' | 'Closed' };
  reversedBy?: { id: string; reference: string; reason?: string; date?: string };
  collectedAmount?: string; effectiveNetAmount?: string; unappliedCreditAmount?: string;
}

/** GIẢ ĐỊNH G6: GET …/revenues/{id}/timeline */
export interface TimelineEvent {
  id: string; type: 'Created' | 'Posted' | 'CollectionRecorded' | 'Reversed' | 'Cancelled';
  occurredAt: string; actorName: string; data?: Record<string, string>;
}
/** GIẢ ĐỊNH G7: GET …/revenues/{id}/reverse-preview */
export interface ReversePreview {
  collectedAmount: string; unappliedCreditAmount: string; customerName?: string | null;
  warnings?: { code: string; message?: string }[];
}
