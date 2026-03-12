"use client";

import { useState, useRef, ChangeEvent, DragEvent } from "react";
import Tesseract from "tesseract.js";
import { Copy, UploadCloud, RefreshCw, FileText, CheckCircle2, AlertTriangle, Sparkles } from "lucide-react";

export default function OcrConverter() {
  const [image, setImage] = useState<string | null>(null);
  const [text, setText] = useState<string>("");
  const [progress, setProgress] = useState<number>(0);
  const [progressStatus, setProgressStatus] = useState<string>("");
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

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

  const handleFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      setError("Оберіть файл формату зображення (JPG, PNG тощо).");
      return;
    }
    setError(null);
    setText("");
    const reader = new FileReader();
    reader.onload = () => {
      setImage(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const processImage = async () => {
    if (!image) return;
    
    setIsProcessing(true);
    setProgress(0);
    setError(null);
    setProgressStatus("Ініціализация...");

    try {
      // By default loading eng+ukr+rus assuming typical use-case
      const result = await Tesseract.recognize(
        image,
        "eng+ukr+rus",
        {
          logger: (m) => {
            if (m.status === "recognizing text") {
              setProgress(Math.round(m.progress * 100));
              setProgressStatus(`Розпізнавання тексту: ${Math.round(m.progress * 100)}%`);
            } else {
              setProgressStatus(m.status);
            }
          },
        }
      );
      setText(result.data.text);
      setProgressStatus("Завершено!");
    } catch (err: any) {
      console.error(err);
      setError("Помилка під час розпізнавання: " + (err.message || "Невідома помилка"));
    } finally {
      setIsProcessing(false);
    }
  };

  const copyToClipboard = () => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const reset = () => {
    setImage(null);
    setText("");
    setProgress(0);
    setProgressStatus("");
    setError(null);
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-12">
      <div className="text-center space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-sm font-medium mb-2">
          <Sparkles size={16} />
          <span>Штучний інтелект у вашому браузері</span>
        </div>
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-white drop-shadow-sm">
          Конвертер <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-500">Зображення в Текст</span>
        </h1>
        <p className="text-gray-400 max-w-2xl mx-auto text-lg">
          Завантажте фото або скріншот (JPG, PNG). Ніяких серверів — усе розпізнавання безпечно працює прямо на вашому пристрої.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
        {/* Upload & Image column */}
        <div className="space-y-4 flex flex-col">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-medium text-gray-200">Зображення</h2>
            {image && !isProcessing && (
              <button
                onClick={reset}
                className="text-sm font-medium text-gray-400 hover:text-white flex items-center gap-1.5 transition-colors"
              >
                <RefreshCw size={14} /> Очистити
              </button>
            )}
          </div>

          {!image ? (
            <div
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className="flex-1 min-h-[380px] border-2 border-dashed border-gray-700/60 bg-gray-800/20 hover:bg-gray-800/50 hover:border-gray-500/80 rounded-3xl flex flex-col items-center justify-center cursor-pointer transition-all duration-300 gap-5 overflow-hidden group relative"
            >
              <div className="absolute inset-0 bg-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="bg-gray-900/80 p-5 rounded-full ring-4 ring-gray-800/50 group-hover:scale-110 group-hover:ring-blue-500/20 transition-all duration-300 z-10">
                <UploadCloud size={36} className="text-blue-400" />
              </div>
              <div className="text-center z-10">
                <p className="text-gray-300 font-medium text-lg">Натисніть або перетягніть фото сюди</p>
                <p className="text-gray-500 text-sm mt-1.5">Підтримуються JPG, PNG, BMP</p>
              </div>
            </div>
          ) : (
            <div className="relative flex-1 min-h-[380px] rounded-3xl bg-gray-900 p-2 border border-gray-700/50 group shadow-xl">
              <div className="absolute inset-0 rounded-3xl overflow-hidden bg-black">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={image} alt="Uploaded" className="w-full h-full object-contain opacity-80 group-hover:opacity-100 transition-opacity" />
              </div>
              
              {!isProcessing && !text && (
                <div className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 backdrop-blur-sm rounded-3xl">
                  <button
                    onClick={processImage}
                    className="bg-blue-600 hover:bg-blue-500 text-white px-8 py-3.5 rounded-2xl font-semibold shadow-xl shadow-blue-500/20 hover:shadow-blue-500/40 transition-all duration-300 hover:-translate-y-1 flex items-center gap-2.5"
                  >
                    <RefreshCw size={20} />
                    Розпізнати текст
                  </button>
                </div>
              )}
            </div>
          )}

          {error && (
            <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-500 rounded-2xl flex items-start gap-3 shadow-lg shadow-red-500/5">
              <AlertTriangle className="shrink-0 mt-0.5" size={18} />
              <p className="text-sm font-medium">{error}</p>
            </div>
          )}

          {/* Progress Section */}
          {isProcessing && (
            <div className="space-y-3 p-5 bg-gray-800/50 rounded-2xl border border-gray-700/50 shadow-inner">
              <div className="flex justify-between text-sm">
                <span className="text-gray-300 font-medium animate-pulse">{progressStatus}</span>
                <span className="font-bold text-blue-400 drop-shadow-sm">{progress}%</span>
              </div>
              <div className="w-full bg-gray-900 rounded-full h-2.5 shadow-inner overflow-hidden border border-gray-800">
                <div
                  className="bg-gradient-to-r from-blue-500 to-indigo-500 h-2.5 rounded-full transition-all duration-300 relative"
                  style={{ width: `${progress}%` }}
                >
                  <div className="absolute inset-0 bg-white/20 progress-bar-stripe"></div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Generated Text column */}
        <div className="space-y-4 flex flex-col">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-medium text-gray-200">Результат розпізнавання</h2>
            {text && (
              <button
                onClick={copyToClipboard}
                className="text-sm font-medium text-blue-400 hover:text-blue-300 flex items-center gap-1.5 transition-colors bg-blue-500/10 hover:bg-blue-500/20 px-3 py-1.5 rounded-xl border border-blue-500/20"
              >
                {copied ? (
                  <>
                    <CheckCircle2 size={16} /> Скопійовано!
                  </>
                ) : (
                  <>
                    <Copy size={16} /> Скопіювати
                  </>
                )}
              </button>
            )}
          </div>

          <div className="flex-1 min-h-[380px] bg-gray-900 border border-gray-700/50 rounded-3xl overflow-hidden relative group hover:border-gray-600 transition-colors shadow-2xl">
            {!text ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-600 gap-4">
                <FileText size={56} className="opacity-20 drop-shadow-md" />
                <p className="font-medium">Тут з&apos;явиться готовий текст</p>
              </div>
            ) : (
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                className="w-full h-full min-h-[380px] bg-transparent text-gray-100 p-8 resize-none focus:outline-none focus:ring-1 focus:ring-blue-500/30 text-base leading-relaxed"
                placeholder="Текст після розпізнавання..."
                spellCheck={false}
              />
            )}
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
