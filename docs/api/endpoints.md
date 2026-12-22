# Danh sách endpoint (tự sinh)

> Tự sinh bởi `tools/gen_api_summary.py` từ `openapi.yaml`. Không sửa tay. `…` = `/v1/businesses/{businessId}`.

| Nhóm | Method | Đường dẫn | operationId | Quyền (tạm) | Idempotency-Key | `version` | Mô tả |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Business | GET | /v1/me | getMe | — | — | — | Thông tin người dùng hiện tại và các Business được truy cập |
| Business | GET | /v1/businesses | listBusinesses | authenticated | — | — | Danh sách Business người dùng có quyền truy cập |
| Business | POST | /v1/businesses | createBusiness | business.create | có | — | Tạo Business |
| Business | GET | … | getBusiness | business.view | — | — | Chi tiết Business |
| Business | PATCH | … | updateBusiness | business.manage | — | có | Cập nhật hồ sơ Business |
| Accounts | GET | …/accounts | listAccounts | account.view | — | — | Danh sách tài khoản tài chính kèm số dư |
| Accounts | POST | …/accounts | createAccount | account.manage | có | — | Tạo tài khoản tài chính |
| Accounts | GET | …/accounts/{accountId} | getAccount | account.view | — | — | Chi tiết tài khoản và số dư hiện tại |
| Accounts | PATCH | …/accounts/{accountId} | updateAccount | account.manage | — | có | Sửa tài khoản |
| Accounts | GET | …/accounts/{accountId}/balance | getAccountBalance | account.view | — | — | Ba loại số dư tại một ngày |
| Accounts | GET | …/accounts/{accountId}/transactions | listAccountTransactions | account.view | — | — | Lịch sử biến động của tài khoản |
| Revenues | GET | …/revenues | listRevenues | revenue.view | — | — | Danh sách doanh thu |
| Revenues | POST | …/revenues | createRevenue | revenue.create (cộng revenue.post khi intent = post) | có | — | Tạo doanh thu (nháp hoặc ghi nhận ngay) |
| Revenues | POST | …/revenues/preview | previewRevenue | revenue.create | — | — | Xem trước hệ quả tài chính (chỉ đọc) |
| Revenues | GET | …/revenues/{revenueId} | getRevenue | revenue.view | — | — | Chi tiết doanh thu |
| Revenues | PUT | …/revenues/{revenueId} | updateDraftRevenue | revenue.edit | — | có | Sửa bản nháp |
| Revenues | POST | …/revenues/{revenueId}/post | postRevenue | revenue.post | có | có | Ghi nhận bản nháp |
| Revenues | POST | …/revenues/{revenueId}/cancel | cancelRevenue | revenue.edit | có | có | Hủy bản nháp |
| Revenues | POST | …/revenues/{revenueId}/reverse | reverseRevenue | revenue.reverse | có | có | Đảo doanh thu đã ghi nhận |
| Expenses | GET | …/expenses | listExpenses | expense.view | — | — | Danh sách chi phí |
| Expenses | POST | …/expenses | createExpense | expense.create (cộng expense.post khi intent = post) | có | — | Tạo chi phí (nháp hoặc ghi nhận ngay) |
| Expenses | POST | …/expenses/preview | previewExpense | expense.create | — | — | Xem trước hệ quả tài chính (chỉ đọc) |
| Expenses | GET | …/expenses/{expenseId} | getExpense | expense.view | — | — | Chi tiết chi phí |
| Expenses | PUT | …/expenses/{expenseId} | updateDraftExpense | expense.edit | — | có | Sửa bản nháp |
| Expenses | POST | …/expenses/{expenseId}/post | postExpense | expense.post | có | có | Ghi nhận bản nháp |
| Expenses | POST | …/expenses/{expenseId}/cancel | cancelExpense | expense.edit | có | có | Hủy bản nháp |
| Expenses | POST | …/expenses/{expenseId}/reverse | reverseExpense | expense.reverse | có | có | Đảo chi phí đã ghi nhận |
| Payments | GET | …/payments | listPayments | payment.view | — | — | Danh sách Payment (thu và chi) |
| Payments | POST | …/payments | createPayment | payment.create | có | — | Ghi nhận thu hoặc chi tiền cho công nợ |
| Payments | GET | …/payments/{paymentId} | getPayment | payment.view | — | — | Chi tiết Payment và phân bổ |
| Payments | POST | …/payments/{paymentId}/allocations | applyUnappliedPayment | payment.create | có | — | Phân bổ phần chưa áp dụng của Payment vào công nợ khác |
| Payments | POST | …/payments/{paymentId}/reverse | reversePayment | payment.reverse | có | có | Hủy (đảo) Payment |
| Receivables and Payables | GET | …/receivables | listReceivables | receivable.view | — | — | Danh sách khoản phải thu (tối thiểu) |
| Receivables and Payables | GET | …/receivables/{receivableId} | getReceivable | receivable.view | — | — | Chi tiết khoản phải thu |
| Receivables and Payables | GET | …/payables | listPayables | payable.view | — | — | Danh sách khoản phải trả (tối thiểu) |
| Receivables and Payables | GET | …/payables/{payableId} | getPayable | payable.view | — | — | Chi tiết khoản phải trả |
| Transfers | GET | …/transfers | listTransfers | transfer.view | — | — | Danh sách chuyển tiền nội bộ |
| Transfers | POST | …/transfers | createTransfer | transfer.create | có | — | Chuyển tiền giữa hai tài khoản (cùng tiền tệ) |
| Transfers | GET | …/transfers/{transferId} | getTransfer | transfer.view | — | — | Chi tiết chuyển tiền |
| Transfers | POST | …/transfers/{transferId}/reverse | reverseTransfer | transfer.reverse | có | có | Đảo chuyển tiền |

Tổng: 40 thao tác, 30 đường dẫn, 60 schema.
