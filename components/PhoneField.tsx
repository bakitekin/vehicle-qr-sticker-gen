import { forwardRef } from 'react';
import { formatPhone, normalizePhone } from '../lib/phone';

interface PhoneFieldProps {
  value: string;
  error: string | null;
  onChange: (value: string) => void;
}

/** Numara alanı Türk plakası biçiminde: mavi şerit ülke kodunu taşır. */
const PhoneField = forwardRef<HTMLInputElement, PhoneFieldProps>(({ value, error, onChange }, ref) => {
  const handleChange = (raw: string) => {
    let next = normalizePhone(raw);
    // Yalnızca aradaki boşluk silindiyse, kullanıcının silmek istediği rakamı sil.
    if (next === value && raw.length < formatPhone(value).length) next = next.slice(0, -1);
    onChange(next);
  };

  return (
    <div>
      <label htmlFor="phone" className="block text-lg font-bold">
        Telefon numaran
      </label>
      <div
        className={`mt-3 flex h-[72px] overflow-hidden rounded-lg border-[3px] bg-white focus-within:outline focus-within:outline-[3px] focus-within:outline-offset-2 focus-within:outline-plate ${
          error ? 'border-alert' : 'border-ink'
        }`}
      >
        <span className="flex w-16 shrink-0 items-end justify-center bg-plate pb-2 text-lg font-bold text-white">
          +90
        </span>
        <input
          ref={ref}
          id="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          placeholder="555 123 45 67"
          value={formatPhone(value)}
          onChange={(event) => handleChange(event.target.value)}
          aria-invalid={Boolean(error)}
          aria-describedby="phone-hint"
          className="w-full min-w-0 bg-transparent px-4 pt-1 text-[1.75rem] font-extrabold tabular-nums tracking-wide placeholder:text-ink/25 focus:outline-none sm:text-4xl"
        />
      </div>
      <p
        id="phone-hint"
        role={error ? 'alert' : undefined}
        className={`mt-2 ${error ? 'font-semibold text-alert' : 'text-muted'}`}
      >
        {error ?? 'Numara QR kodun içinde yer alır; kodu okutan herkes görebilir.'}
      </p>
    </div>
  );
});

PhoneField.displayName = 'PhoneField';

export default PhoneField;
