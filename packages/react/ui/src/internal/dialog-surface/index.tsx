'use client';

import { Dialog } from '@base-ui/react/dialog';
import { Drawer } from '@base-ui/react/drawer';
import {
  createContext,
  useContext,
  useCallback,
  useRef,
  useState,
  type ReactNode,
} from 'react';

export interface DialogSurfaceProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  subtitle?: string;
  icon?: ReactNode;
  headerActions?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  closeLabel?: string;
  presentation: 'sheet' | 'floating';
}

const CLOSE_ICON = (
  <svg
    viewBox="0 0 24 24"
    width="20"
    height="20"
    fill="none"
    aria-hidden="true"
  >
    <path
      d="M5 5l14 14M19 5 5 19"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
  </svg>
);

export type SurfaceRootProps = Pick<
  DialogSurfaceProps,
  'open' | 'onOpenChange' | 'presentation' | 'children'
>;
const Presentation = createContext<SurfaceRootProps['presentation'] | null>(
  null,
);

function useSurface() {
  const presentation = useContext(Presentation);
  if (!presentation)
    throw new Error(
      'Dialog slots require a BottomSheet.Root or ChatbotPopup.Root',
    );
  return presentation === 'sheet' ? Drawer : Dialog;
}

function Header({
  className,
  ...props
}: React.ComponentPropsWithRef<'header'>) {
  return (
    <header
      {...props}
      className={['ui-dialog-surface__header', className]
        .filter(Boolean)
        .join(' ')}
    />
  );
}
function Title({ className, ...props }: React.ComponentPropsWithRef<'h2'>) {
  const Surface = useSurface();
  return (
    <Surface.Title
      {...props}
      className={['ui-dialog-surface__title', className]
        .filter(Boolean)
        .join(' ')}
    />
  );
}
function Description({
  className,
  ...props
}: React.ComponentPropsWithRef<'p'>) {
  const Surface = useSurface();
  return (
    <Surface.Description
      {...props}
      className={['ui-dialog-surface__subtitle', className]
        .filter(Boolean)
        .join(' ')}
    />
  );
}
function Close({
  className,
  children,
  ...props
}: React.ComponentPropsWithRef<'button'>) {
  const Surface = useSurface();
  return (
    <Surface.Close
      aria-label="닫기"
      {...props}
      className={['ui-dialog-surface__close', className]
        .filter(Boolean)
        .join(' ')}
    >
      {children ?? CLOSE_ICON}
    </Surface.Close>
  );
}
function Body({ className, ...props }: React.ComponentPropsWithRef<'div'>) {
  return (
    <div
      {...props}
      className={['ui-dialog-surface__body', className]
        .filter(Boolean)
        .join(' ')}
    />
  );
}
function Footer({
  className,
  ...props
}: React.ComponentPropsWithRef<'footer'>) {
  return (
    <footer
      {...props}
      className={['ui-dialog-surface__footer', className]
        .filter(Boolean)
        .join(' ')}
    />
  );
}

export const surfaceSlots = { Header, Title, Description, Close, Body, Footer };

export function DialogSurface({
  title,
  subtitle,
  icon,
  headerActions,
  children,
  footer,
  closeLabel = '닫기',
  ...props
}: DialogSurfaceProps) {
  return (
    <SurfaceRoot {...props}>
      <Header>
        {icon && (
          <span className="ui-dialog-surface__icon" aria-hidden="true">
            {icon}
          </span>
        )}
        <div className="ui-dialog-surface__heading">
          <Title>{title}</Title>
          {subtitle && <Description>{subtitle}</Description>}
        </div>
        {headerActions && (
          <div className="ui-dialog-surface__actions">{headerActions}</div>
        )}
        <Close aria-label={closeLabel} />
      </Header>
      <Body>{children}</Body>
      {footer && <Footer>{footer}</Footer>}
    </SurfaceRoot>
  );
}

export function SurfaceRoot({
  open,
  onOpenChange,
  presentation,
  children,
}: SurfaceRootProps) {
  const [portalContainer, setPortalContainer] = useState<HTMLElement | null>(
    null,
  );
  const floatingPopupRef = useRef<HTMLDivElement>(null);
  const setAnchor = useCallback((node: HTMLSpanElement | null) => {
    if (node) setPortalContainer(node.parentElement);
  }, []);

  return (
    <>
      <span hidden ref={setAnchor} />
      {presentation === 'sheet' ? (
        <Drawer.Root
          open={open}
          onOpenChange={(nextOpen) => onOpenChange(nextOpen)}
          modal
          swipeDirection="down"
        >
          <Drawer.VirtualKeyboardProvider>
            {portalContainer && (
              <Drawer.Portal
                container={portalContainer}
                className="ui-dialog-surface__portal"
              >
                <Drawer.Backdrop className="ui-dialog-surface__backdrop" />
                <Drawer.Viewport className="ui-dialog-surface__viewport">
                  <Drawer.Popup
                    className="ui-dialog-surface ui-dialog-surface--sheet"
                    data-presentation="sheet"
                    aria-modal="true"
                  >
                    <Drawer.Content className="ui-dialog-surface__layout">
                      <Presentation value={presentation}>
                        {children}
                      </Presentation>
                    </Drawer.Content>
                  </Drawer.Popup>
                </Drawer.Viewport>
              </Drawer.Portal>
            )}
          </Drawer.VirtualKeyboardProvider>
        </Drawer.Root>
      ) : (
        <Dialog.Root
          open={open}
          onOpenChange={(nextOpen, details) => {
            if (
              !nextOpen &&
              details.reason === 'escape-key' &&
              !floatingPopupRef.current?.contains(details.event.target as Node)
            ) {
              details.cancel();
              return;
            }
            onOpenChange(nextOpen);
          }}
          modal={false}
          disablePointerDismissal
        >
          {portalContainer && (
            <Dialog.Portal
              container={portalContainer}
              className="ui-dialog-surface__portal"
            >
              <Dialog.Popup
                ref={floatingPopupRef}
                className="ui-dialog-surface ui-dialog-surface--floating"
                data-presentation="floating"
              >
                <div className="ui-dialog-surface__layout">
                  <Presentation value={presentation}>{children}</Presentation>
                </div>
              </Dialog.Popup>
            </Dialog.Portal>
          )}
        </Dialog.Root>
      )}
    </>
  );
}
