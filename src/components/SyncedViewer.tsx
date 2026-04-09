import { useEffect, useRef } from "react";
import { TransformWrapper, TransformComponent, type ReactZoomPanPinchRef } from "react-zoom-pan-pinch";
import { useSyncContext } from "./SyncContext";
import { cn } from "../lib/utils";

interface SyncedViewerProps {
  id: string;
  src: string;
  className?: string;
  imageClassName?: string;
  disabled?: boolean;
}

export function SyncedViewer({ id, src, className, imageClassName, disabled }: SyncedViewerProps) {
  const { registerInstance, unregisterInstance, syncTransform } = useSyncContext();
  const wrapperRef = useRef<ReactZoomPanPinchRef>(null);

  useEffect(() => {
    if (wrapperRef.current) {
      registerInstance(id, wrapperRef.current);
    }
    return () => {
      unregisterInstance(id);
    };
  }, [id, registerInstance, unregisterInstance]);

  return (
    <TransformWrapper
      ref={wrapperRef}
      disabled={disabled}
      onTransform={(ref) => {
        syncTransform(id, ref.state.positionX, ref.state.positionY, ref.state.scale);
      }}
      panning={{ velocityDisabled: true }}
      wheel={{ step: 0.1 }}
      maxScale={40}
    >
      <TransformComponent
        wrapperStyle={{ width: "100%", height: "100%" }}
        contentStyle={{ width: "100%", height: "100%" }}
        wrapperClass={cn("w-full h-full", className)}
        contentClass="w-full h-full flex items-center justify-center"
      >
        <img
          src={src}
          alt={`Viewer ${id}`}
          className={cn("w-full h-full object-contain pointer-events-none select-none drop-shadow-lg", imageClassName)}
          draggable={false}
        />
      </TransformComponent>
    </TransformWrapper>
  );
}
