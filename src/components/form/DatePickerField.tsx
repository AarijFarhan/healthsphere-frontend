import { useCallback, useEffect, useId, useRef, useState } from 'react';
import {
  addDays, addMonths, addYears, format, isSameDay, isSameMonth, parseISO,
  setMonth, setYear, startOfMonth, startOfWeek,
} from 'date-fns';
import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { popupClass, triggerClass } from './fieldStyles';
import { useCloseOnOutsidePress } from './useCloseOnOutsidePress';

const FIRST_YEAR = 1900;

// What is shown follows the browser's date format, like a native date input
const inputFormat = new Intl.DateTimeFormat(undefined, { day: '2-digit', month: '2-digit', year: 'numeric' });
const placeholder = inputFormat
  .formatToParts(new Date(2000, 0, 1))
  .map((part) => ({ day: 'dd', month: 'mm', year: 'yyyy' } as Record<string, string>)[part.type] ?? part.value)
  .join('');

const navClass = 'w-9 h-9 shrink-0 flex items-center justify-center rounded-lg text-gray-500 transition-colors hover:bg-teal-50 hover:text-teal-700 focus-visible:ring-2 focus-visible:ring-teal-500 outline-none disabled:invisible';
const headingClass = 'flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-sm font-semibold text-gray-900 transition-colors hover:bg-teal-50 hover:text-teal-700 focus-visible:ring-2 focus-visible:ring-teal-500 outline-none';
const footerClass = 'rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-teal-500 outline-none';
const cellClass = (selected: boolean, other: string) =>
  `rounded-lg text-sm transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:ring-offset-1 ${
    selected ? 'bg-teal-600 text-white font-semibold hover:bg-teal-700' : `hover:bg-teal-50 hover:text-teal-700 ${other}`
  }`;

interface Props {
  labelId: string;
  /** yyyy-MM-dd, or an empty string, the same as a native date input */
  value: string;
  onChange: (value: string) => void;
}

export default function DatePickerField({ labelId, value, onChange }: Props) {
  const { t, i18n } = useTranslation();
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<'days' | 'months' | 'years'>('days');
  const [cursor, setCursor] = useState(() => new Date());
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const activeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const focusActive = useRef(false);
  const id = useId();

  const selected = value ? parseISO(value) : null;
  const today = new Date();
  const locale = i18n.language.startsWith('ur') ? 'ur-PK' : 'en-US';
  const text = (date: Date, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, options).format(date);

  const close = useCallback(() => setOpen(false), []);
  useCloseOnOutsidePress(rootRef, open, close);

  // Moves focus into the calendar after opening, changing view or using the keyboard
  useEffect(() => {
    if (open && focusActive.current) activeRef.current?.focus();
    focusActive.current = false;
  }, [open, view, cursor]);

  // The form is long, so the calendar can open below the fold
  useEffect(() => {
    if (open) dialogRef.current?.scrollIntoView({ block: 'nearest' });
  }, [open, view]);

  const toggle = () => {
    if (!open) {
      setCursor(selected ?? new Date());
      setView('days');
      focusActive.current = true;
    }
    setOpen(!open);
  };

  const finish = (next: string) => {
    onChange(next);
    setOpen(false);
    triggerRef.current?.focus();
  };

  const showView = (next: 'days' | 'months' | 'years') => {
    focusActive.current = true;
    setView(view === next ? 'days' : next);
  };

  const moveTo = (date: Date) => {
    focusActive.current = true;
    setCursor(date);
  };

  const handleGridKeyDown = (e: React.KeyboardEvent) => {
    const forward = document.documentElement.dir === 'rtl' ? -1 : 1;
    const dayMoves: Record<string, () => Date> = {
      ArrowRight: () => addDays(cursor, forward),
      ArrowLeft: () => addDays(cursor, -forward),
      ArrowDown: () => addDays(cursor, 7),
      ArrowUp: () => addDays(cursor, -7),
      PageDown: () => (e.shiftKey ? addYears(cursor, 1) : addMonths(cursor, 1)),
      PageUp: () => (e.shiftKey ? addYears(cursor, -1) : addMonths(cursor, -1)),
    };
    if (!dayMoves[e.key]) return;
    e.preventDefault();
    moveTo(dayMoves[e.key]());
  };

  const step = (direction: 1 | -1) => (view === 'months' ? addYears(cursor, direction) : addMonths(cursor, direction));
  const stepLabel = (direction: 1 | -1) => text(step(direction), { month: 'long', year: 'numeric' });

  const gridStart = startOfWeek(startOfMonth(cursor));
  const days = Array.from({ length: 42 }, (_, i) => addDays(gridStart, i));
  const lastYear = Math.max(today.getFullYear(), cursor.getFullYear());
  const firstYear = Math.min(FIRST_YEAR, cursor.getFullYear());
  const years = Array.from({ length: lastYear - firstYear + 1 }, (_, i) => firstYear + i);

  return (
    <div
      ref={rootRef}
      className="relative"
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget as Node)) close();
      }}
      onKeyDown={(e) => {
        if (open && e.key === 'Escape') {
          setOpen(false);
          triggerRef.current?.focus();
        }
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-labelledby={`${labelId} ${id}-value`}
        className={triggerClass(open)}
        onClick={toggle}
      >
        <span id={`${id}-value`} dir="ltr" className={selected ? '' : 'text-gray-400'}>
          {selected ? inputFormat.format(selected) : placeholder}
        </span>
      </button>

      {open && (
        <div ref={dialogRef} role="dialog" aria-labelledby={labelId}className={`${popupClass} w-full max-w-[20rem] p-3`}>
          <div className="flex items-center justify-between gap-1 pb-3 mb-3 border-b border-gray-100">
            <button type="button" className={navClass} disabled={view === 'years'} aria-label={stepLabel(-1)} onClick={() => setCursor(step(-1))}>
              <ChevronLeft className="w-4 h-4 rtl:rotate-180" />
            </button>
            <div className="flex items-center gap-1">
              <button type="button" className={headingClass} aria-expanded={view === 'months'} onClick={() => showView('months')}>
                {text(cursor, { month: 'long' })}
                <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
              </button>
              <button type="button" className={headingClass} aria-expanded={view === 'years'} onClick={() => showView('years')}>
                {cursor.getFullYear()}
                <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
              </button>
            </div>
            <button type="button" className={navClass} disabled={view === 'years'} aria-label={stepLabel(1)} onClick={() => setCursor(step(1))}>
              <ChevronRight className="w-4 h-4 rtl:rotate-180" />
            </button>
          </div>

          {view === 'days' && (
            <>
              <div className="grid grid-cols-7 mb-1" aria-hidden="true">
                {days.slice(0, 7).map((day) => (
                  <span key={day.getDay()} className="text-center text-xs font-medium text-gray-400">
                    {locale === 'ur-PK' ? text(day, { weekday: 'narrow' }) : text(day, { weekday: 'short' }).slice(0, 2)}
                  </span>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-0.5" onKeyDown={handleGridKeyDown}>
                {days.map((day) => {
                  const isSelected = !!selected && isSameDay(day, selected);
                  const isActive = isSameDay(day, cursor);
                  const isToday = isSameDay(day, today);
                  const tone = isToday
                    ? 'text-teal-700 font-semibold ring-1 ring-inset ring-teal-300'
                    : isSameMonth(day, cursor) ? 'text-gray-700' : 'text-gray-300';
                  return (
                    <button
                      key={day.toISOString()}
                      ref={isActive ? activeRef : undefined}
                      type="button"
                      tabIndex={isActive ? 0 : -1}
                      aria-label={text(day, { dateStyle: 'full' })}
                      aria-pressed={isSelected}
                      aria-current={isToday ? 'date' : undefined}
                      className={`h-9 ${cellClass(isSelected, tone)}`}
                      onClick={() => finish(format(day, 'yyyy-MM-dd'))}
                    >
                      {day.getDate()}
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {view === 'months' && (
            <div className="grid grid-cols-3 gap-2">
              {Array.from({ length: 12 }, (_, month) => {
                const isCurrent = month === cursor.getMonth();
                return (
                  <button
                    key={month}
                    ref={isCurrent ? activeRef : undefined}
                    type="button"
                    aria-pressed={isCurrent}
                    className={`py-3 ${cellClass(isCurrent, 'text-gray-700')}`}
                    onClick={() => { moveTo(setMonth(cursor, month)); setView('days'); }}
                  >
                    {text(new Date(2000, month, 1), { month: 'short' })}
                  </button>
                );
              })}
            </div>
          )}

          {view === 'years' && (
            <div className="grid grid-cols-4 gap-1.5 max-h-56 overflow-y-auto p-1">
              {years.map((year) => {
                const isCurrent = year === cursor.getFullYear();
                return (
                  <button
                    key={year}
                    ref={isCurrent ? activeRef : undefined}
                    type="button"
                    aria-pressed={isCurrent}
                    className={`py-2 ${cellClass(isCurrent, 'text-gray-700')}`}
                    // Months come next, so a birth date takes three picks
                    onClick={() => { moveTo(setYear(cursor, year)); setView('months'); }}
                  >
                    {year}
                  </button>
                );
              })}
            </div>
          )}

          <div className="flex items-center justify-between pt-3 mt-3 border-t border-gray-100">
            <button type="button" className={`${footerClass} text-gray-500 hover:bg-gray-100`} onClick={() => finish('')}>
              {t('publicPages.login.clearDate')}
            </button>
            <button type="button" className={`${footerClass} text-teal-600 hover:bg-teal-50 capitalize`} onClick={() => finish(format(today, 'yyyy-MM-dd'))}>
              {new Intl.RelativeTimeFormat(locale, { numeric: 'auto' }).format(0, 'day')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
