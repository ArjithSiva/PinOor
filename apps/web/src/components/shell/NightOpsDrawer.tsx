import type { ReactNode } from 'react';
import { Drawer } from '@base-ui/react/drawer';
import { X } from 'lucide-react';

interface NightOpsDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  closeLabel: string;
  children: ReactNode;
}

export function NightOpsDrawer({
  open,
  onOpenChange,
  title,
  description,
  closeLabel,
  children
}: NightOpsDrawerProps) {
  return (
    <Drawer.Root open={open} onOpenChange={onOpenChange} swipeDirection="down">
      <Drawer.Portal>
        <Drawer.Backdrop className="no-drawer-backdrop" />
        <Drawer.Viewport className="no-drawer-viewport">
          <Drawer.Popup className="no-drawer-popup">
            <div className="no-drawer-handle" aria-hidden="true" />
            <div className="no-drawer-head">
              <div>
                <Drawer.Title className="no-drawer-title">{title}</Drawer.Title>
                {description ? (
                  <Drawer.Description className="no-drawer-desc">{description}</Drawer.Description>
                ) : null}
              </div>
              <Drawer.Close className="no-ghost-close" aria-label={closeLabel}>
                <X size={20} strokeWidth={1.75} />
              </Drawer.Close>
            </div>
            <Drawer.Content className="no-drawer-content">{children}</Drawer.Content>
          </Drawer.Popup>
        </Drawer.Viewport>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
