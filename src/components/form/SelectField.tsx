import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { popupClass, triggerClass } from './fieldStyles';
import { useCloseOnOutsidePress } from './useCloseOnOutsidePress';

interface Props {
  labelId: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}

export default function SelectField({ labelId, value, options, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const id = useId();
  const selected = options.find((option) => option.value === value);

  const close = useCallback(() => setOpen(false), []);
  useCloseOnOutsidePress(rootRef, open, close);

  useEffect(() => {
    if (open) document.getElementById(`${id}-${activeIndex}`)?.scrollIntoView({ block: 'nearest' });
  }, [open, activeIndex, id]);

  const openMenu = () => {
    setActiveIndex(Math.max(0, options.findIndex((option) => option.value === value)));
    setOpen(true);
  };

  const choose = (index: number) => {
    onChange(options[index].value);
    setOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Tab') {
      setOpen(false);
      return;
    }
    if (e.key === 'Escape') {
      setOpen(false);
      return;
    }
    const typed = e.key.length === 1 && e.key !== ' '
      ? options.findIndex((option) => option.label.toLowerCase().startsWith(e.key.toLowerCase()))
      : -1;
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End', 'Enter', ' '].includes(e.key) && typed < 0) return;
    e.preventDefault();
    if (typed >= 0) {
      if (open) setActiveIndex(typed);
      else choose(typed);
    } else if (!open) {
      openMenu();
    } else if (e.key === 'Enter' || e.key === ' ') {
      choose(activeIndex);
    } else if (e.key === 'Home') {
      setActiveIndex(0);
    } else if (e.key === 'End') {
      setActiveIndex(options.length - 1);
    } else {
      const step = e.key === 'ArrowDown' ? 1 : -1;
      setActiveIndex(Math.min(options.length - 1, Math.max(0, activeIndex + step)));
    }
  };

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        id={`${id}-trigger`}
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-activedescendant={open ? `${id}-${activeIndex}` : undefined}
        aria-labelledby={labelId}
        className={triggerClass(open)}
        onClick={(e) => {
          e.currentTarget.focus(); // Safari does not focus buttons on click
          if (open) setOpen(false);
          else openMenu();
        }}
        onKeyDown={handleKeyDown}
        // Space also fires a click on key up, which would reopen the menu
        onKeyUp={(e) => e.key === ' ' && e.preventDefault()}
        onBlur={close}
      >
        <span className="truncate">{selected?.label ?? ' '}</span>
        <ChevronDown className={`w-4 h-4 shrink-0 text-gray-400 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <ul id={`${id}-list`} role="listbox" aria-labelledby={labelId} className={`${popupClass} w-full max-h-60 overflow-auto p-1.5 space-y-0.5`}>
          {options.map((option, index) => {
            const isSelected = option.value === value;
            return (
              <li
                key={option.value}
                id={`${id}-${index}`}
                role="option"
                aria-selected={isSelected}
                className={`flex items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-sm cursor-pointer transition-colors duration-150 ${
                  index === activeIndex ? 'bg-teal-50' : ''
                } ${isSelected ? 'font-semibold text-teal-700' : 'text-gray-700'}`}
                onMouseDown={(e) => e.preventDefault()}
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => choose(index)}
              >
                <span className="truncate">{option.label}</span>
                {isSelected && <Check className="w-4 h-4 shrink-0 text-teal-600" />}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
