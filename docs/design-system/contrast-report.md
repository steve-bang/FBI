# Contrast report (tự sinh)

> Tự sinh bởi `tools/gen_design_system.py`. Tính theo công thức WCAG 2.x. Ngưỡng: chữ 4,5:1; thành phần UI/đồ họa 3:1.

| Cặp | Chữ/Icon | Nền | Hex | Tỉ lệ | Ngưỡng | Kết quả |
| --- | --- | --- | --- | --- | --- | --- |
| Chữ chính / card | `color-text-primary` | `color-surface-default` | #0F172A / #FFFFFF | 17.85:1 | 4.5:1 | Đạt |
| Chữ phụ / card | `color-text-secondary` | `color-surface-default` | #475569 / #FFFFFF | 7.58:1 | 4.5:1 | Đạt |
| Chữ tertiary / card | `color-text-tertiary` | `color-surface-default` | #64748B / #FFFFFF | 4.76:1 | 4.5:1 | Đạt |
| Chữ tertiary / nền app | `color-text-tertiary` | `color-background-primary` | #64748B / #F8FAFC | 4.55:1 | 4.5:1 | Đạt |
| Chữ tertiary / hover (E-03: KHÔNG dùng) | `color-text-tertiary` | `color-surface-hover` | #64748B / #F1F5F9 | 4.34:1 | 4.5:1 | Không đạt (cố ý: cặp bị cấm) |
| Placeholder / input | `color-text-placeholder` | `color-surface-default` | #64748B / #FFFFFF | 4.76:1 | 4.5:1 | Đạt |
| Link / card | `color-text-link` | `color-surface-default` | #5142B8 / #FFFFFF | 7.44:1 | 4.5:1 | Đạt |
| Chữ trên nút primary | `color-text-inverse` | `color-action-primary` | #FFFFFF / #6554D9 | 5.49:1 | 4.5:1 | Đạt |
| Chữ trên nút destructive | `color-text-inverse` | `color-action-destructive` | #FFFFFF / #B42318 | 6.57:1 | 4.5:1 | Đạt |
| Chữ trên nút success | `color-text-inverse` | `color-action-success-solid` | #FFFFFF / #13845A | 4.69:1 | 4.5:1 | Đạt |
| Viền input (UI 3:1) | `color-border-input` | `color-surface-default` | #8190A6 / #FFFFFF | 3.24:1 | 3.0:1 | Đạt |
| Focus ring | `color-border-focus` | `color-surface-default` | #6554D9 / #FFFFFF | 5.49:1 | 3.0:1 | Đạt |
| Badge success | `status-success-fg` | `status-success-bg` | #116B4A / #ECFDF3 | 6.17:1 | 4.5:1 | Đạt |
| Badge warning | `status-warning-fg` | `status-warning-bg` | #925F14 / #FFFAEB | 5.20:1 | 4.5:1 | Đạt |
| Badge danger | `status-danger-fg` | `status-danger-bg` | #912018 / #FEF3F2 | 7.97:1 | 4.5:1 | Đạt |
| Badge info | `status-info-fg` | `status-info-bg` | #175CD3 / #EFF8FF | 5.57:1 | 4.5:1 | Đạt |
| Badge neutral | `status-neutral-fg` | `status-neutral-bg` | #334155 / #F1F5F9 | 9.45:1 | 4.5:1 | Đạt |
| Badge brand | `status-brand-fg` | `status-brand-bg` | #5142B8 / #F5F3FF | 6.79:1 | 4.5:1 | Đạt |
| Số dương / card | `financial-positive` | `color-surface-default` | #13845A / #FFFFFF | 4.69:1 | 4.5:1 | Đạt |
| Số dương / nền nhạt (E-04: dùng -on-tint) | `financial-positive` | `status-success-bg` | #13845A / #ECFDF3 | 4.45:1 | 4.5:1 | Không đạt (cố ý: cặp bị cấm) |
| Số dương on-tint | `financial-positive-on-tint` | `status-success-bg` | #116B4A / #ECFDF3 | 6.17:1 | 4.5:1 | Đạt |
| Số âm / card | `financial-negative` | `color-surface-default` | #B42318 / #FFFFFF | 6.57:1 | 4.5:1 | Đạt |
| Icon warning | `icon-warning` | `color-surface-default` | #B7791F / #FFFFFF | 3.64:1 | 3.0:1 | Đạt |
| Icon success | `icon-success` | `color-surface-default` | #16A36A / #FFFFFF | 3.24:1 | 3.0:1 | Đạt |
| Icon danger | `icon-danger` | `color-surface-default` | #D92D20 / #FFFFFF | 4.83:1 | 3.0:1 | Đạt |
| Icon info | `icon-info` | `color-surface-default` | #2E90FA / #FFFFFF | 3.24:1 | 3.0:1 | Đạt |
| Chart series 1 / card | `chart-1` | `color-surface-default` | #6554D9 / #FFFFFF | 5.49:1 | 3.0:1 | Đạt |
| Chart series 2 / card | `chart-2` | `color-surface-default` | #2498A5 / #FFFFFF | 3.44:1 | 3.0:1 | Đạt |
| Chart series 3 / card | `chart-3` | `color-surface-default` | #3984D6 / #FFFFFF | 3.86:1 | 3.0:1 | Đạt |
| Chart series 4 / card | `chart-4` | `color-surface-default` | #B7791F / #FFFFFF | 3.64:1 | 3.0:1 | Đạt |
| Chart series 5 / card | `chart-5` | `color-surface-default` | #D97757 / #FFFFFF | 3.12:1 | 3.0:1 | Đạt |
| Chart series 6 / card | `chart-6` | `color-surface-default` | #7C8CA5 / #FFFFFF | 3.41:1 | 3.0:1 | Đạt |
| Chart series 7 / card | `chart-7` | `color-surface-default` | #8A6BC1 / #FFFFFF | 4.24:1 | 3.0:1 | Đạt |
| Chart series 8 / card | `chart-8` | `color-surface-default` | #4E9B76 / #FFFFFF | 3.35:1 | 3.0:1 | Đạt |

Tổng: 34 cặp; 32 đạt; 0 không đạt ngoài ý muốn. Hai cặp ghi "cố ý" là cặp bị cấm dùng, giữ trong bảng để chứng minh lý do (E-03, E-04).
