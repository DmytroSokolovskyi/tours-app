import {
  useFloating,
  useClick,
  useDismiss,
  useRole,
  useInteractions,
  FloatingPortal,
  FloatingFocusManager,
  useTransitionStyles,
  offset,
  flip,
  size as floatingSize,
} from '@floating-ui/react';
import { createContext, useContext, useMemo } from 'react';
import type { ReactNode } from 'react';
import styles from './Popover.module.css';

type FloatingContext = ReturnType<typeof useFloating>['context'];

type PopoverContextValue = {
  getReferenceProps: ReturnType<typeof useInteractions>['getReferenceProps'];
  getFloatingProps: ReturnType<typeof useInteractions>['getFloatingProps'];
  setReference: ReturnType<typeof useFloating>['refs']['setReference'];
  setFloating: ReturnType<typeof useFloating>['refs']['setFloating'];
  floatingStyles: ReturnType<typeof useFloating>['floatingStyles'];
  floatingContext: FloatingContext;
};

const PopoverContext = createContext<PopoverContextValue | null>(null);

const usePopoverContext = () => {
  const ctx = useContext(PopoverContext);
  if (!ctx) throw new Error('Popover subcomponents must be used inside <Popover>');
  return ctx;
};

type PopoverProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  role?: 'dialog' | 'listbox';
  enableClick?: boolean;
  children: ReactNode;
};

export const Popover = ({
  open,
  onOpenChange,
  role: popoverRole = 'dialog',
  enableClick = true,
  children,
}: PopoverProps) => {
  const { refs, floatingStyles, context } = useFloating({
    open,
    onOpenChange,
    middleware: [
      offset(4),
      flip(),
      floatingSize({
        apply({ rects, elements }) {
          Object.assign(elements.floating.style, {
            minWidth: `${rects.reference.width}px`,
          });
        },
      }),
    ],
  });

  const click = useClick(context, { enabled: enableClick });
  const dismiss = useDismiss(context);
  const role = useRole(context, { role: popoverRole });
  const { getReferenceProps, getFloatingProps } = useInteractions([click, dismiss, role]);

  const value = useMemo(
    () => ({
      getReferenceProps,
      getFloatingProps,
      setReference: refs.setReference,
      setFloating: refs.setFloating,
      floatingStyles,
      floatingContext: context,
    }),
    [
      getReferenceProps,
      getFloatingProps,
      refs.setReference,
      refs.setFloating,
      floatingStyles,
      context,
    ]
  );

  return <PopoverContext.Provider value={value}>{children}</PopoverContext.Provider>;
};

export const PopoverAnchor = ({ children }: { children: ReactNode }) => {
  const { setReference, getReferenceProps } = usePopoverContext();
  return (
    <div ref={setReference} {...getReferenceProps()}>
      {children}
    </div>
  );
};

export const PopoverContent = ({ children }: { children: ReactNode }) => {
  const { setFloating, floatingStyles, getFloatingProps, floatingContext } = usePopoverContext();

  const { isMounted, styles: transitionStyles } = useTransitionStyles(floatingContext, {
    duration: 120,
    initial: { opacity: 0, transform: 'translateY(-4px)' },
    open: { opacity: 1, transform: 'translateY(0)' },
  });

  if (!isMounted) return null;

  return (
    <FloatingPortal>
      <FloatingFocusManager
        context={floatingContext}
        modal={false}
        initialFocus={-1}
        returnFocus={false}
      >
        <div
          ref={setFloating}
          style={floatingStyles}
          className={styles.floating}
          {...getFloatingProps()}
        >
          <div style={transitionStyles} className={styles.content}>
            {children}
          </div>
        </div>
      </FloatingFocusManager>
    </FloatingPortal>
  );
};
