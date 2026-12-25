import type { ReactNode } from 'react';
import { motion } from 'motion/react';
import { cn } from '@/lib/utils';

export interface SegmentedOption<T extends string> {
  value: T;
  label: ReactNode;
  ariaLabel?: string;
}

interface SegmentedToggleProps<T extends string> {
  layoutId: string;
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  className?: string;
}

/**
 * Action-driven segmented control with < 200ms layoutId active indicator.
 * Uniform outer height: 44px on mobile (touch), 40px on desktop (control bar).
 * Uses leading-none so EN and தமிழ் sit optically centered with zero clipping.
 */
export function SegmentedToggle<T extends string>({
  layoutId,
  options,
  value,
  onChange,
  ariaLabel,
  className
}: SegmentedToggleProps<T>) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={cn(
        'inline-flex h-[44px] md:h-[40px] items-center rounded-lg border border-border bg-background p-[3px] gap-0.5 shrink-0',
        className
      )}
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            aria-label={opt.ariaLabel}
            aria-pressed={active}
            onClick={() => onChange(opt.value)}
            className={cn(
              'relative inline-flex h-full items-center justify-center min-w-[36px] px-2.5 rounded-[5px] text-xs font-semibold leading-none cursor-pointer select-none transition-colors duration-150 active:scale-[0.98]',
              active ? 'text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
            )}
          >
            {active ? (
              <motion.span
                layoutId={layoutId}
                transition={{ duration: 0.16, ease: 'easeOut' }}
                className="absolute inset-0 rounded-[5px] bg-primary shadow-xs"
              />
            ) : null}
            <span className="relative z-10 inline-flex items-center justify-center gap-1 leading-none whitespace-nowrap">
              {opt.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
