import { SlidingNumber } from '@/components/ui/sliding-number';

interface VoteCountProps {
  value: number;
}

/**
 * Lightweight < 200ms sliding numeral indicator powered by @motion-primitives/sliding-number.
 * Pure inline tabular numeral (no nested pill/background) — caps display at 99+.
 */
export function VoteCount({ value }: VoteCountProps) {
  return (
    <span className="relative inline-flex items-center justify-center overflow-hidden tabular font-bold leading-none">
      {value >= 100 ? (
        <span>99+</span>
      ) : (
        <SlidingNumber value={value} />
      )}
    </span>
  );
}
