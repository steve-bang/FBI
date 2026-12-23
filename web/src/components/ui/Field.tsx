import { createContext, useContext, useId, type ReactElement, cloneElement } from 'react';
import { AlertCircle } from 'lucide-react';

export const FieldContext = createContext<{ id?: string; describedBy?: string; invalid?: boolean }>({});
export const useFieldIds = () => useContext(FieldContext);

interface Props {
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  className?: string;
  children: ReactElement<{ id?: string; 'aria-describedby'?: string; 'aria-invalid'?: boolean }>;
}

/** Nhãn + control + gợi ý + lỗi. Lỗi gắn aria-describedby, kèm icon và chữ (không chỉ màu). */
export function Field({ label, required, hint, error, className = '', children }: Props) {
  const id = useId();
  const msgId = `${id}-msg`;
  const control = cloneElement(children, {
    id,
    'aria-describedby': error || hint ? msgId : undefined,
    'aria-invalid': error ? true : undefined,
  });
  return (
    <div className={`field ${className}`}>
      <label htmlFor={id} className="lbl">
        {label}
        {required && <span className="req" aria-hidden> *</span>}
      </label>
      <FieldContext.Provider value={{ id, describedBy: error || hint ? msgId : undefined, invalid: !!error }}>{control}</FieldContext.Provider>
      {error ? (
        <span id={msgId} className="err" role="alert">
          <AlertCircle size={14} strokeWidth={1.75} aria-hidden />
          {error}
        </span>
      ) : hint ? (
        <span id={msgId} className="hint">{hint}</span>
      ) : null}
    </div>
  );
}
