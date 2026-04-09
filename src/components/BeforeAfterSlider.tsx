import { useState, useRef, type PointerEvent } from "react";
import { SyncedViewer } from "./SyncedViewer";
import { GripVertical } from "lucide-react";

interface BeforeAfterSliderProps {
  topSrc: string;
  bottomSrc: string;
  topId: string;
  bottomId: string;
  topSizeText?: string;
  bottomSizeText?: string;
}

export function BeforeAfterSlider({ topSrc, bottomSrc, topId, bottomId, topSizeText, bottomSizeText }: BeforeAfterSliderProps) {
  const [sliderPos, setSliderPos] = useState(50);
  const containerRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef(false);

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    isDragging.current = true;
    (e.target as Element).setPointerCapture(e.pointerId);
  };

  const handlePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    isDragging.current = false;
    (e.target as Element).releasePointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!isDragging.current || !containerRef.current) return;

    const rect = containerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
    const percentage = (x / rect.width) * 100;
    setSliderPos(percentage);
  };

  return (
    <div className="relative w-full h-full overflow-hidden rounded-xl border border-white/10" ref={containerRef}>
      {/* Bottom Viewer (Base Image - Usually Original) */}
      <div className="absolute inset-0">
        <SyncedViewer id={bottomId} src={bottomSrc} />
      </div>


      {/* Top Viewer (Compare Image - Usually Compressed). Clipped. */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ clipPath: `polygon(0% 0%, ${sliderPos}% 0%, ${sliderPos}% 100%, 0% 100%)` }}
      >
        <div className="w-full h-full pointer-events-auto">
          <SyncedViewer id={topId} src={topSrc} />
        </div>
      </div>

      {/* Interactive Handle */}
      <div
        className="absolute top-0 bottom-0 w-1.5 bg-blue-500/80 cursor-ew-resize hover:bg-blue-400 z-10 select-none flex items-center justify-center group touch-none"
        style={{ left: `${sliderPos}%`, transform: "translateX(-50%)" }}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerMove={handlePointerMove}
        onPointerCancel={handlePointerUp}
      >
        <div className="p-1 rounded-full bg-blue-500 text-white shadow-lg opacity-80 group-hover:opacity-100 transition-opacity ring-2 ring-white/20">
          <GripVertical size={18} />
        </div>
      </div>

      {/* Labels */}
      <div className="absolute top-4 left-4 px-2.5 py-1 bg-black/60 text-white backdrop-blur-md rounded-md text-sm font-medium border border-white/10 pointer-events-none flex items-center justify-between pointer-events-none">
        <span>{topId}</span>
        {topSizeText && <span className="ml-2 opacity-60 font-mono">{topSizeText}</span>}
      </div>
      <div className="absolute top-4 right-4 px-2.5 py-1 bg-black/60 text-white backdrop-blur-md rounded-md text-sm font-medium border border-white/10 pointer-events-none flex items-center justify-between pointer-events-none">
        <span>{bottomId}</span>
        {bottomSizeText && <span className="ml-2 opacity-60 font-mono">{bottomSizeText}</span>}
      </div>
    </div>
  );
}
