"use client";

import { useState, useRef, ChangeEvent, DragEvent, useEffect } from "react";
import { UploadCloud, RefreshCw, Download, Image as ImageIcon, Settings, SlidersHorizontal, AlertTriangle, Sparkles } from "lucide-react";

export default function ImageConverter() {
  const [file, setFile] = useState<File | null>(null);
  const [sourceImage, setSourceImage] = useState<string | null>(null);
  const [originalWidth, setOriginalWidth] = useState<number>(0);
  const [originalHeight, setOriginalHeight] = useState<number>(0);

  const [width, setWidth] = useState<number>(0);
  const [height, setHeight] = useState<number>(0);
  const [keepAspect, setKeepAspect] = useState<boolean>(true);

  const [format, setFormat] = useState<"webp" | "avif" | "jpeg" | "png">("webp");
  const [quality, setQuality] = useState<number>(85); // 0 to 100

  const [convertedImage, setConvertedImage] = useState<string | null>(null);
  const [convertedSize, setConvertedSize] = useState<number>(0);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const imgBoxRef = useRef<HTMLDivElement>(null);
  const dragStartRef = useRef<{ x: number; y: number; width: number; height: number; } | null>(null);
  const [isDragging, setIsDragging] = useState<'topleft' | 'bottomright' | null>(null);

  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      if (!dragStartRef.current || !imgBoxRef.current || originalWidth === 0 || originalHeight === 0) return;

      const dx = e.clientX - dragStartRef.current.x;
      const dy = e.clientY - dragStartRef.current.y;
      
      const boxRect = imgBoxRef.current.getBoundingClientRect();
      const maxVisualWidth = boxRect.width;
      const maxVisualHeight = boxRect.height;

      const effectiveDx = isDragging === 'topleft' ? -dx : dx;
      const effectiveDy = isDragging === 'topleft' ? -dy : dy;

      const logicalDx = ((effectiveDx * 2) / maxVisualWidth) * originalWidth;
      const logicalDy = ((effectiveDy * 2) / maxVisualHeight) * originalHeight;

      let newWidth = Math.round(dragStartRef.current.width + logicalDx);
      if (newWidth < 10) newWidth = 10;

      setWidth(newWidth);

      if (keepAspect) {
        setHeight(Math.round(newWidth * (originalHeight / originalWidth)));
      } else {
        let newHeight = Math.round(dragStartRef.current.height + logicalDy);
        if (newHeight < 10) newHeight = 10;
        setHeight(newHeight);
      }
    };

    const handleMouseUp = () => {
      setIsDragging(null);
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isDragging, keepAspect, originalWidth, originalHeight]);

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = (selectedFile: File) => {
    if (!selectedFile.type.startsWith("image/")) {
      setError("Оберіть файл формату зображення (JPG, PNG тощо).");
      return;
    }
    setError(null);
    setFile(selectedFile);
    setConvertedImage(null);
    setConvertedSize(0);

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      setSourceImage(dataUrl);

      // Load image to get dimensions
      const img = new Image();
      img.onload = () => {
        setOriginalWidth(img.width);
        setOriginalHeight(img.height);
        setWidth(img.width);
        setHeight(img.height);
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(selectedFile);
  };

  const handleWidthChange = (val: number) => {
    setWidth(val);
    if (keepAspect && originalWidth > 0) {
      setHeight(Math.round(val * (originalHeight / originalWidth)));
    }
  };

  const handleHeightChange = (val: number) => {
    setHeight(val);
    if (keepAspect && originalHeight > 0) {
      setWidth(Math.round(val * (originalWidth / originalHeight)));
    }
  };

  const processImage = async () => {
    if (!sourceImage) return;

    setIsProcessing(true);
    setError(null);

    try {
      // Give UI a moment to show loading state
      await new Promise((r) => setTimeout(r, 50));

      const img = new Image();
      img.src = sourceImage;
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
      });

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas 2D context not available");

      // Draw with requested dimensions (resize)
      ctx.drawImage(img, 0, 0, width, height);

      // Convert
      const mimeType = `image/${format}`;
      const qualityRatio = quality / 100;
      
      const finalDataUrl = canvas.toDataURL(mimeType, qualityRatio);
      setConvertedImage(finalDataUrl);

      // Calculate approximate size in KB
      // Base64 is roughly 4/3 of the real size
      const base64str = finalDataUrl.split(",")[1];
      const decodedLen = atob(base64str).length;
      setConvertedSize(decodedLen);

    } catch (err: any) {
      console.error(err);
      setError("Помилка під час конвертації: " + (err.message || "Невідома помилка"));
    } finally {
      setIsProcessing(false);
    }
  };

  const downloadImage = () => {
    if (!convertedImage || !file) return;
    const a = document.createElement("a");
    a.href = convertedImage;
    // Generate new filename
    const nameWithoutExt = file.name.replace(/\\.[^/.]+$/, "");
    const ext = format === "jpeg" ? "jpg" : format;
    a.download = `${nameWithoutExt}_optimized.${ext}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const reset = () => {
    setFile(null);
    setSourceImage(null);
    setConvertedImage(null);
    setConvertedSize(0);
    setError(null);
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-12">
      <div className="text-center space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-sm font-medium mb-2">
          <Sparkles size={16} />
          <span>Конвертер та Ресайзер</span>
        </div>
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-white drop-shadow-sm">
          Оптимізація <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-500">Зображень</span>
        </h1>
        <p className="text-gray-400 max-w-2xl mx-auto text-lg">
          Змінюйте розмір та конвертуйте у сучасні формати (WebP, AVIF, JPG, PNG). Усе відбувається миттєво і приватно прямо в браузері.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
        {/* Upload & Image column */}
        <div className="space-y-4 flex flex-col">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-medium text-gray-200">Оригінал</h2>
            {sourceImage && !isProcessing && (
              <button
                onClick={reset}
                className="text-sm font-medium text-gray-400 hover:text-white flex items-center gap-1.5 transition-colors"
              >
                <RefreshCw size={14} /> Очистити
              </button>
            )}
          </div>

          {!sourceImage ? (
            <div
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className="flex-1 min-h-[420px] border-2 border-dashed border-gray-700/60 bg-gray-800/20 hover:bg-gray-800/50 hover:border-gray-500/80 rounded-3xl flex flex-col items-center justify-center cursor-pointer transition-all duration-300 gap-5 overflow-hidden group relative"
            >
              <div className="absolute inset-0 bg-indigo-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="bg-gray-900/80 p-5 rounded-full ring-4 ring-gray-800/50 group-hover:scale-110 group-hover:ring-indigo-500/20 transition-all duration-300 z-10">
                <ImageIcon size={36} className="text-indigo-400" />
              </div>
              <div className="text-center z-10">
                <p className="text-gray-300 font-medium text-lg">Натисніть або перетягніть фото сюди</p>
                <p className="text-gray-500 text-sm mt-1.5">JPG, PNG, WebP тощо</p>
              </div>
            </div>
          ) : (
            <div className="relative flex-1 min-h-[420px] rounded-3xl bg-gray-900 border border-gray-700/50 overflow-hidden flex flex-col shadow-xl">
              <div className="relative flex-1 p-6 bg-black flex items-center justify-center overflow-hidden select-none">
                <div className="relative flex items-center justify-center w-full h-full">
                    {/* Container providing the exact bounding box of the image */}
                  <div 
                    ref={imgBoxRef}
                    className="relative flex items-center justify-center max-w-full max-h-full"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img 
                      src={sourceImage} 
                      alt="Uploaded" 
                      className="max-w-full max-h-[420px] object-contain opacity-90 rounded-xl pointer-events-none" 
                    />

                    {/* Resizable overlay box */}
                    <div 
                      className="absolute border-[2px] border-indigo-500 bg-indigo-500/10 pointer-events-none transition-all duration-75 shadow-[0_0_20px_rgba(99,102,241,0.2)] rounded-lg backdrop-brightness-110 flex items-center justify-center"
                      style={{
                        width: `${Math.max(1, (width / originalWidth) * 100)}%`,
                        height: `${Math.max(1, (height / originalHeight) * 100)}%`,
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                      }}
                    >
                      {/* Top-left handle */}
                      <div 
                        className="absolute -top-3 -left-3 w-6 h-6 bg-gray-900 border-2 border-indigo-400 rounded-full cursor-nwse-resize pointer-events-auto hover:bg-indigo-500 hover:scale-110 transition-all shadow-lg"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          setIsDragging('topleft');
                          dragStartRef.current = { x: e.clientX, y: e.clientY, width, height };
                        }}
                      />
                      {/* Bottom-right handle */}
                      <div 
                        className="absolute -bottom-3 -right-3 w-6 h-6 bg-gray-900 border-2 border-indigo-400 rounded-full cursor-nwse-resize pointer-events-auto hover:bg-indigo-500 hover:scale-110 transition-all shadow-lg"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          setIsDragging('bottomright');
                          dragStartRef.current = { x: e.clientX, y: e.clientY, width, height };
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>
              <div className="p-4 bg-gray-800/50 border-t border-gray-700/50 flex justify-between items-center text-sm text-gray-300">
                <span className="truncate max-w-[200px]">{file?.name}</span>
                <span className="font-medium bg-gray-900 px-3 py-1 rounded-md text-indigo-400">
                  {width} x {height} <span className="text-gray-500 text-xs ml-1">({originalWidth}x{originalHeight})</span>
                </span>
              </div>
            </div>
          )}

          {error && (
            <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-500 rounded-2xl flex items-start gap-3 shadow-lg shadow-red-500/5">
              <AlertTriangle className="shrink-0 mt-0.5" size={18} />
              <p className="text-sm font-medium">{error}</p>
            </div>
          )}
        </div>

        {/* Settings column */}
        <div className="space-y-4 flex flex-col">
          <div className="flex items-center justify-between">
             <h2 className="text-lg font-medium text-gray-200">Налаштування</h2>
          </div>

          <div className="flex-1 p-6 bg-gray-900 border border-gray-700/50 rounded-3xl shadow-2xl space-y-8">
            <div className={`space-y-6 transition-opacity ${!sourceImage ? 'opacity-40 pointer-events-none' : ''}`}>
              {/* Resize Section */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-gray-300 font-medium mb-2 border-b border-gray-800 pb-2">
                  <SlidersHorizontal size={18} className="text-purple-400" />
                  <h3>Розмір (Resize)</h3>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs text-gray-400">Ширина (px)</label>
                    <input
                      type="number"
                      value={width}
                      onChange={(e) => handleWidthChange(Number(e.target.value))}
                      className="w-full bg-gray-800 border border-gray-700 py-2 px-3 rounded-xl text-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs text-gray-400">Висота (px)</label>
                    <input
                      type="number"
                      value={height}
                      onChange={(e) => handleHeightChange(Number(e.target.value))}
                      className="w-full bg-gray-800 border border-gray-700 py-2 px-3 rounded-xl text-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                    />
                  </div>
                </div>

                <label className="flex items-center gap-3 cursor-pointer group w-max">
                  <div className="relative">
                    <input 
                      type="checkbox" 
                      checked={keepAspect} 
                      onChange={(e) => setKeepAspect(e.target.checked)} 
                      className="peer sr-only"
                    />
                    <div className="w-10 h-6 bg-gray-800 rounded-full peer peer-checked:bg-purple-500 transition-colors border border-gray-700"></div>
                    <div className="absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform peer-checked:translate-x-4 shadow-sm"></div>
                  </div>
                  <span className="text-sm text-gray-400 group-hover:text-gray-300 transition-colors">
                    Зберігати пропорції
                  </span>
                </label>
              </div>

              {/* Format Section */}
              <div className="space-y-4 pt-2">
                <div className="flex items-center gap-2 text-gray-300 font-medium mb-2 border-b border-gray-800 pb-2">
                  <Settings size={18} className="text-purple-400" />
                  <h3>Формат та Якість</h3>
                </div>
                
                <div className="flex gap-2 p-1 bg-gray-800 rounded-xl">
                  {["webp", "avif", "jpeg", "png"].map((f) => (
                    <button
                      key={f}
                      onClick={() => setFormat(f as any)}
                      className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all capitalize ${
                        format === f 
                          ? "bg-gray-700 text-white shadow-md shadow-black/20" 
                          : "text-gray-400 hover:text-gray-200 hover:bg-gray-700/50"
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>

                {format !== "png" && (
                  <div className="space-y-3 pt-2">
                    <div className="flex justify-between text-sm">
                      <label className="text-gray-400">Якість</label>
                      <span className="text-gray-200 font-medium">{quality}%</span>
                    </div>
                    <input
                      type="range"
                      min="10"
                      max="100"
                      step="5"
                      value={quality}
                      onChange={(e) => setQuality(Number(e.target.value))}
                      className="w-full accent-indigo-500"
                    />
                  </div>
                )}
              </div>
            </div>

            <div className="pt-6 border-t border-gray-800/80">
              <button
                onClick={processImage}
                disabled={!sourceImage || isProcessing}
                className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 py-4 rounded-2xl font-semibold shadow-xl shadow-purple-500/20 hover:shadow-purple-500/40 transition-all duration-300 hover:-translate-y-1 flex justify-center items-center gap-2"
              >
                {isProcessing ? (
                  <>
                    <RefreshCw size={20} className="animate-spin" />
                    Обробка...
                  </>
                ) : (
                  "Конвертувати"
                )}
              </button>
              
              {convertedImage && (
                <div className="mt-4 p-4 bg-purple-500/10 border border-purple-500/20 rounded-2xl flex flex-col items-center gap-3 animate-in fade-in slide-in-from-bottom-2">
                  <div className="flex justify-between w-full text-sm">
                    <span className="text-purple-300 font-medium">Успішно!</span>
                    <span className="text-gray-400">
                      Вага: <strong className="text-gray-200">{(convertedSize / 1024).toFixed(1)} KB</strong>
                    </span>
                  </div>
                  <button
                    onClick={downloadImage}
                    className="w-full bg-gray-800 hover:bg-gray-700 text-white px-4 py-2.5 rounded-xl font-medium border border-gray-700 shadow-lg transition-all flex justify-center items-center gap-2"
                  >
                    <Download size={18} className="text-purple-400" />
                    Завантажити .{format === 'jpeg' ? 'jpg' : format}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileSelect}
        accept="image/*"
        className="hidden"
      />
    </div>
  );
}
