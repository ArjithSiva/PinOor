import { AlertTriangle, Check, Clock, MapPin } from 'lucide-react';
import type { StatusKey } from '@/types/domain';
import { STATUS_META, getStatusLabel } from '@/lib/pins';
import { usePinOor } from '@/lib/PinOorContext';

export function StatusBadge({ status }: { status: StatusKey }) {
  const { locale } = usePinOor();
  const meta = STATUS_META[status];
  const label = getStatusLabel(status, locale);

  const Icon =
    meta.ring === 'tick'
      ? Check
      : meta.ring === 'exclamation'
        ? AlertTriangle
        : meta.ring === 'half'
          ? Clock
          : MapPin;

  return (
    <span className={`cc-status-badge cc-status-${status}`}>
      <Icon size={16} strokeWidth={1.75} aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
