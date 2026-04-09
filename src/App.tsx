import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Columns2, SlidersHorizontal, Trash2, Maximize, ImagePlus } from "lucide-react";
import { ImageGrid } from "./components/ImageGrid";
import { BeforeAfterSlider } from "./components/BeforeAfterSlider";
import { SyncProvider, useSyncContext } from "./components/SyncContext";
import { cn, formatBytes } from "./lib/utils";

interface ImageItem {
  id: string;
  url: string;
  file: File;
}

function MainView() {
  const [images, setImages] = useState<ImageItem[]>([]);
  const [isSliderMode, setIsSliderMode] = useState(false);
  const { resetAll } = useSyncContext();

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      const remainingSlots = 4 - images.length;
      if (remainingSlots <= 0) return;

      const filesToAdd = acceptedFiles.slice(0, remainingSlots);
      const currentIds = new Set(images.map((img) => img.id));
      const newImages: ImageItem[] = [];

      for (const file of filesToAdd) {
        let baseName = file.name;
        let finalId = baseName;
        let counter = 1;

        while (currentIds.has(finalId)) {
          finalId = `${baseName} (${counter})`;
          counter++;
        }
        currentIds.add(finalId);

        newImages.push({
          id: finalId,
          url: URL.createObjectURL(file),
          file,
        });
      }

      setImages((prev) => [...prev, ...newImages]);
    },
    [images.length]
  );

  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    onDrop,
    accept: { "image/*": [] },
    noClick: true, // we handle clicks manually
  });

  const removeImage = useCallback((id: string) => {
    setImages((prev) => {
      const filtered = prev.filter((img) => img.id !== id);
      const removed = prev.find((img) => img.id === id);
      if (removed) URL.revokeObjectURL(removed.url);
      if (filtered.length !== 2) setIsSliderMode(false);
      return filtered;
    });
  }, []);

  const clearAll = () => {
    images.forEach((img) => URL.revokeObjectURL(img.url));
    setImages([]);
    setIsSliderMode(false);
  };

  return (
    <div className="flex flex-col h-screen w-full bg-[#09090b] text-[#f4f4f5] overflow-hidden" {...getRootProps()}>
      <input {...getInputProps()} />

      {/* HEADER */}
      <header className="flex items-center justify-between p-4 bg-[#141416] border-b border-white/5 shrink-0 z-10 shadow-md">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-blue-500/20 text-blue-400">
            <Columns2 size={18} />
          </div>
          <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
            LensSync
          </h1>
          <span className="ml-2 text-xs font-medium px-2 py-0.5 rounded-full bg-white/10 text-white/50">
            Pro
          </span>
        </div>

        <div className="flex items-center gap-4">
          {images.length === 2 && (
            <div className="flex bg-black/40 rounded-lg p-1 border border-white/5">
              <button
                className={cn(
                  "flex items-center gap-2 px-3 py-1.5 rounded-md text-sm transition-all focus:outline-none",
                  !isSliderMode ? "bg-[#27272a] text-white shadow-sm" : "text-white/50 hover:text-white"
                )}
                onClick={() => setIsSliderMode(false)}
              >
                <Columns2 size={16} /> Grid
              </button>
              <button
                className={cn(
                  "flex items-center gap-2 px-3 py-1.5 rounded-md text-sm transition-all focus:outline-none",
                  isSliderMode ? "bg-[#27272a] text-white shadow-sm" : "text-white/50 hover:text-white"
                )}
                onClick={() => setIsSliderMode(true)}
              >
                <SlidersHorizontal size={16} /> Slider
              </button>
            </div>
          )}

          {images.length > 0 && (
            <div className="flex items-center gap-2">
              {images.length < 4 && (
                <button
                  onClick={open}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 transition-colors"
                >
                  <ImagePlus size={16} /> Add Image
                </button>
              )}
              <button
                onClick={resetAll}
                className="flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium bg-white/5 hover:bg-white/10 transition-colors"
                title="Reset Zoom & Pan"
              >
                <Maximize size={16} /> Reset View
              </button>
              <button
                onClick={clearAll}
                className="flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors"
              >
                <Trash2 size={16} /> Clear All
              </button>
            </div>
          )}
        </div>
      </header>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 relative">
        {images.length === 0 ? (
          <div className="absolute inset-4 flex flex-col items-center justify-center text-center">
            <div
              className={cn(
                "w-full max-w-2xl p-16 border-2 border-dashed rounded-3xl transition-all duration-300",
                isDragActive 
                  ? "border-blue-500 bg-blue-500/10 scale-[1.02]" 
                  : "border-white/10 bg-[#141416]/50 hover:border-white/20 hover:bg-[#141416]"
              )}
            >
              <div className="flex justify-center mb-6">
                <div className="relative">
                  <div className="absolute -inset-4 bg-blue-500/20 blur-xl rounded-full opacity-50" />
                  <Columns2 size={64} className="relative text-blue-400 opacity-90" />
                </div>
              </div>
              <h2 className="text-3xl font-bold mb-3 tracking-tight">Drop images to compare</h2>
              <p className="text-white/40 text-base mb-8 max-w-sm mx-auto">
                Load up to 4 local images. Synchronized zooming and panning happens automatically.
              </p>
              <button 
                onClick={open}
                className="px-6 py-3 bg-white text-black hover:bg-gray-200 rounded-xl font-semibold transition-all shadow-lg shadow-white/10 active:scale-95"
              >
                Select Local Files
              </button>
            </div>
          </div>
        ) : (
          <div className="absolute inset-4">
            {isDragActive && images.length < 4 && (
              <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm border-2 border-dashed border-blue-500 rounded-2xl pointer-events-none transition-all">
                <h3 className="text-2xl font-bold text-blue-400 bg-black/50 px-6 py-3 rounded-xl">
                  Drop to add ({4 - images.length} slots left)
                </h3>
              </div>
            )}
            
            {isSliderMode && images.length === 2 ? (
              <BeforeAfterSlider
                topId={images[1].id}
                topSrc={images[1].url}
                topSizeText={formatBytes(images[1].file.size)}
                bottomId={images[0].id}
                bottomSrc={images[0].url}
                bottomSizeText={formatBytes(images[0].file.size)}
              />
            ) : (
              <ImageGrid 
                images={images.map(img => ({ ...img, sizeText: formatBytes(img.file.size) }))} 
                onRemove={removeImage} 
              />
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <SyncProvider>
      <MainView />
    </SyncProvider>
  );
}
