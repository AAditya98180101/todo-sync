import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Registers/monitors the service worker and exposes a clean update prompt flow
 * backed by the worker's `SKIP_WAITING` message handler.
 */
export function useServiceWorkerUpdate() {
  const [updateAvailable, setUpdateAvailable] = useState(false);
  const waitingWorkerRef = useRef(null);
  const refreshingRef = useRef(false);

  useEffect(() => {
    if (
      typeof window === "undefined" ||
      typeof navigator === "undefined" ||
      !("serviceWorker" in navigator)
    ) {
      return;
    }

    const isNativeShell = Boolean(
      window.Capacitor?.isNativePlatform?.() || window.__TAURI_INTERNALS__
    );
    if (isNativeShell) return;

    const isSecure =
      window.location.protocol === "https:" ||
      window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1";
    if (!isSecure) return;

    let registration = null;
    let disposed = false;

    const promptForWorker = (worker) => {
      if (!worker || disposed) return;
      waitingWorkerRef.current = worker;
      setUpdateAvailable(true);
    };

    const onStateChange = (worker) => {
      if (worker.state === "installed" && navigator.serviceWorker.controller) {
        promptForWorker(worker);
      }
    };

    const onUpdateFound = () => {
      const installing = registration?.installing;
      if (!installing) return;
      installing.addEventListener("statechange", () => onStateChange(installing));
    };

    const onControllerChange = () => {
      if (refreshingRef.current) return;
      refreshingRef.current = true;
      window.location.reload();
    };

    navigator.serviceWorker.addEventListener("controllerchange", onControllerChange);

    navigator.serviceWorker
      .register("./sw.js", { updateViaCache: "none" })
      .then((reg) => {
        if (disposed) return;
        registration = reg;
        if (reg.waiting && navigator.serviceWorker.controller) {
          promptForWorker(reg.waiting);
        }
        reg.addEventListener("updatefound", onUpdateFound);
        reg.update().catch(() => {});
      })
      .catch(() => {});

    return () => {
      disposed = true;
      navigator.serviceWorker.removeEventListener("controllerchange", onControllerChange);
      if (registration) {
        registration.removeEventListener("updatefound", onUpdateFound);
      }
    };
  }, []);

  const applyUpdate = useCallback(() => {
    const waiting = waitingWorkerRef.current;
    if (waiting) {
      waiting.postMessage({ type: "SKIP_WAITING" });
    } else if (typeof window !== "undefined") {
      window.location.reload();
    }
  }, []);

  const dismissUpdate = useCallback(() => {
    setUpdateAvailable(false);
  }, []);

  return { updateAvailable, applyUpdate, dismissUpdate };
}
