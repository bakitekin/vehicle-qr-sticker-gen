import type { ReactNode } from 'react';

interface ChoiceGroupProps<T extends string> {
  legend: string;
  name: string;
  value: T;
  options: { id: T; name: string }[];
  onChange: (id: T) => void;
  renderSample: (id: T) => ReactNode;
}

/** Görsel örnekli radyo grubu; klavye gezinmesi tarayıcıdan gelir. */
export default function ChoiceGroup<T extends string>(props: ChoiceGroupProps<T>) {
  const { legend, name, value, options, onChange, renderSample } = props;
  return (
    <fieldset>
      <legend className="text-lg font-bold">{legend}</legend>
      <div className="mt-3 grid grid-cols-5 gap-2 sm:gap-3">
        {options.map((option) => (
          <label key={option.id} className="relative cursor-pointer text-center">
            <input
              type="radio"
              name={name}
              value={option.id}
              checked={value === option.id}
              onChange={() => onChange(option.id)}
              className="peer sr-only"
            />
            <span className="flex h-16 items-center justify-center overflow-hidden rounded-md border border-line bg-white outline outline-[3px] outline-offset-2 outline-transparent peer-checked:outline-ink peer-focus-visible:outline-plate">
              {renderSample(option.id)}
            </span>
            <span className="mt-2 block text-sm text-muted peer-checked:font-bold peer-checked:text-ink">
              {option.name}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
