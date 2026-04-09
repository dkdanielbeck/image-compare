
import { SyncedViewer } from './SyncedViewer';
import { cn } from '../lib/utils';
import { X } from 'lucide-react';

export function ImageGrid({ images, onRemove }: { images: { id: string; url: string; sizeText?: string }[], onRemove: (id: string) => void }) {
  const count = images.length;

  let gridClass = 'grid-cols-1';
  if (count === 2) {
    gridClass = 'md:grid-cols-2';
  } else if (count === 3) {
    gridClass = 'md:grid-cols-3';
  } else if (count >= 4) {
    gridClass = 'grid-cols-2 grid-rows-2';
  }

  return (
    <div className={cn("grid w-full h-full gap-2", gridClass)}>
      {images.map((img) => (
        <div key={img.id} className="w-full h-full relative border border-white/10 rounded-xl overflow-hidden bg-black/40 shadow-inner group min-h-0 min-w-0">
          <SyncedViewer id={img.id} src={img.url} />
          <div className="absolute top-3 left-3 px-2 py-1 bg-black/60 text-white/90 rounded-md text-xs backdrop-blur-md pointer-events-none border border-white/5 flex items-center justify-between">
            <span>{img.id}</span>
            {img.sizeText && <span className="ml-2 opacity-60 font-mono">{img.sizeText}</span>}
          </div>
          <button
            onClick={() => onRemove(img.id)}
            className="absolute top-3 right-3 p-1.5 bg-black/60 text-white/70 hover:text-white hover:bg-red-500/80 rounded-md backdrop-blur-md border border-white/5 opacity-0 group-hover:opacity-100 transition-all focus:opacity-100"
            title="Remove Image"
          >
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  )
}
