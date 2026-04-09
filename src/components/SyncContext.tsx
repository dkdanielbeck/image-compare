import { createContext, useContext, useRef, useCallback, type ReactNode } from "react";
import type { ReactZoomPanPinchRef } from "react-zoom-pan-pinch";

interface SyncContextType {
  registerInstance: (id: string, ref: ReactZoomPanPinchRef) => void;
  unregisterInstance: (id: string) => void;
  syncTransform: (sourceId: string, x: number, y: number, scale: number) => void;
  resetAll: () => void;
}

const SyncContext = createContext<SyncContextType | null>(null);

export function SyncProvider({ children }: { children: ReactNode }) {
  const instances = useRef<Map<string, ReactZoomPanPinchRef>>(new Map());

  const registerInstance = useCallback((id: string, ref: ReactZoomPanPinchRef) => {
    instances.current.set(id, ref);
  }, []);

  const unregisterInstance = useCallback((id: string) => {
    instances.current.delete(id);
  }, []);

  const lastState = useRef({ x: 0, y: 0, scale: 1 });

  const syncTransform = useCallback((sourceId: string, x: number, y: number, scale: number) => {
    // Break the infinite loop by ignoring identical programmatic updates
    if (lastState.current.x === x && lastState.current.y === y && lastState.current.scale === scale) {
      return;
    }
    lastState.current = { x, y, scale };

    instances.current.forEach((ref, id) => {
      if (id !== sourceId && ref) {
        // Force synchronous update on other instances with no animation time
        ref.setTransform(x, y, scale, 0);
      }
    });
  }, []);

  const resetAll = useCallback(() => {
    instances.current.forEach((ref) => {
      if (ref) {
        ref.resetTransform(0);
      }
    });
  }, []);

  return (
    <SyncContext.Provider value={{ registerInstance, unregisterInstance, syncTransform, resetAll }}>
      {children}
    </SyncContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useSyncContext() {
  const ctx = useContext(SyncContext);
  if (!ctx) throw new Error("useSyncContext must be used within SyncProvider");
  return ctx;
}
