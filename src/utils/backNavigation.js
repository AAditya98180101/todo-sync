import { useEffect, useRef } from "react";

// Single coordinated stack so a single popstate listener closes the topmost
// modal/sheet before stepping back through tab/view history.
const overlayStack = [];
let ignorePopCount = 0;

function getHistoryState() {
  if (typeof window === "undefined") return {};
  return window.history.state && typeof window.history.state === "object"
    ? window.history.state
    : {};
}

export function initHistoryNavigation(initialView, onPopView) {
  if (typeof window === "undefined") return () => {};

  const cur = getHistoryState();
  if (!cur.todoSyncView) {
    window.history.replaceState({ ...cur, todoSyncView: initialView }, "");
  }

  const onPopState = (event) => {
    if (ignorePopCount > 0) {
      ignorePopCount -= 1;
      return;
    }

    if (overlayStack.length > 0) {
      const top = overlayStack.pop();
      top.closedByPopstate = true;
      top.close();
      return;
    }

    const targetView = event.state?.todoSyncView || "dashboard";
    onPopView(targetView);
  };

  window.addEventListener("popstate", onPopState);
  return () => {
    window.removeEventListener("popstate", onPopState);
  };
}

export function pushHistoryView(view) {
  if (typeof window === "undefined") return;
  const cur = getHistoryState();

  // If closing an overlay and navigating in the same tick, replace the overlay entry
  // instead of stacking a stale modal entry behind the new view.
  if (cur.todoSyncOverlay) {
    const nextState = { ...cur, todoSyncView: view };
    delete nextState.todoSyncOverlay;
    window.history.replaceState(nextState, "");
    return;
  }

  if (cur.todoSyncView === view) return;
  window.history.pushState({ ...cur, todoSyncView: view }, "");
}

export function useHistoryOverlay(isOpen, onClose, id) {
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen || typeof window === "undefined") return;

    const entry = {
      id,
      closedByPopstate: false,
      close: () => onCloseRef.current?.(),
    };
    overlayStack.push(entry);

    const cur = getHistoryState();
    if (cur.todoSyncOverlay !== id) {
      window.history.pushState({ ...cur, todoSyncOverlay: id }, "");
    }

    return () => {
      const idx = overlayStack.indexOf(entry);
      if (idx !== -1) {
        overlayStack.splice(idx, 1);
      }

      if (!entry.closedByPopstate && getHistoryState().todoSyncOverlay === id) {
        ignorePopCount += 1;
        window.history.back();
      }
    };
  }, [isOpen, id]);
}
