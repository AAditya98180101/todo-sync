import { useEffect, useRef } from "react";

/**
 * Provides Escape-to-close and basic focus management for modal dialogs and drawers.
 */
export function useDialogA11y(open, onClose, { initialFocusRef } = {}) {
  const dialogRef = useRef(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    const prevFocused =
      typeof document !== "undefined" ? document.activeElement : null;

    const focusTimer = setTimeout(() => {
      const target = initialFocusRef?.current || dialogRef.current;
      if (target && typeof target.focus === "function") {
        // Only steal focus if focus isn't already inside the dialog
        if (
          dialogRef.current &&
          !dialogRef.current.contains(document.activeElement)
        ) {
          target.focus({ preventScroll: true });
        }
      }
    }, 0);

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onCloseRef.current?.();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      clearTimeout(focusTimer);
      window.removeEventListener("keydown", handleKeyDown);
      if (
        prevFocused &&
        prevFocused !== document.body &&
        typeof prevFocused.focus === "function" &&
        document.contains(prevFocused)
      ) {
        prevFocused.focus({ preventScroll: true });
      }
    };
  }, [open, initialFocusRef]);

  return dialogRef;
}
