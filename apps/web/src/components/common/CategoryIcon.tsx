import {
  AlertTriangle,
  Construction,
  Droplets,
  Footprints,
  Lightbulb,
  Trash2,
  Waves,
  Zap
} from 'lucide-react';
import type { CategoryKey } from '@/types/domain';

export function CategoryIcon({
  category,
  size = 24
}: {
  category: CategoryKey;
  size?: number;
}) {
  const props = { size, strokeWidth: 1.75, 'aria-hidden': true as const };
  switch (category) {
    case 'pothole':
      return <Construction {...props} />;
    case 'drainage':
      return <Waves {...props} />;
    case 'streetlight':
      return <Lightbulb {...props} />;
    case 'garbage':
      return <Trash2 {...props} />;
    case 'water':
      return <Droplets {...props} />;
    case 'power':
      return <Zap {...props} />;
    case 'hazard':
      return <AlertTriangle {...props} />;
    case 'footpath':
      return <Footprints {...props} />;
  }
}
