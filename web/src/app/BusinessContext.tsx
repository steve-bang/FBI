import { createContext, useContext, type ReactNode } from 'react';

export interface BusinessContextValue {
  businessId: string;
  branchId: string | null; // null = tất cả chi nhánh
  locale: string;
  currency: string;
}

// TODO: nạp từ GET /v1/businesses/{id} sau khi có backend. Giá trị dưới đây chỉ để dev.
const DEV_DEFAULT: BusinessContextValue = { businessId: 'dev', branchId: null, locale: 'vi-VN', currency: 'VND' };

const Ctx = createContext<BusinessContextValue>(DEV_DEFAULT);
export const BusinessProvider = ({ value = DEV_DEFAULT, children }: { value?: BusinessContextValue; children: ReactNode }) => (
  <Ctx.Provider value={value}>{children}</Ctx.Provider>
);
export const useBusiness = () => useContext(Ctx);
