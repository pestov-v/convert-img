"use client";

import { useState } from "react";
import OcrConverter from "@/components/OcrConverter";
import ImageConverter from "@/components/ImageConverter";
import { FileText, ImageIcon } from "lucide-react";

export default function Home() {
  const [activeTab, setActiveTab] = useState<"ocr" | "converter">("ocr");

  return (
    <main className="min-h-screen bg-[#050505] text-gray-100 font-sans relative overflow-hidden flex flex-col">
      {/* Background gradients and grid */}
      <div className="absolute top-0 left-0 w-full h-[500px] bg-gradient-to-b from-blue-900/20 to-transparent pointer-events-none blur-3xl z-[-1]" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff0a_1px,transparent_1px),linear-gradient(to_bottom,#ffffff0a_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none opacity-50 z-[-1]"></div>
      
      {/* Navigation Header */}
      <header className="w-full border-b border-gray-800/80 bg-[#050505]/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center gap-6">
          <div className="flex bg-gray-900/50 p-1 rounded-xl border border-gray-800">
            <button
              onClick={() => setActiveTab("ocr")}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 ${
                activeTab === "ocr" 
                ? "bg-blue-600 text-white shadow-md shadow-blue-900/20" 
                : "text-gray-400 hover:text-gray-200 hover:bg-gray-800/50"
              }`}
            >
              <FileText size={16} />
              OCR (Зображення в Текст)
            </button>
            <button
              onClick={() => setActiveTab("converter")}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 ${
                activeTab === "converter" 
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-900/20" 
                : "text-gray-400 hover:text-gray-200 hover:bg-gray-800/50"
              }`}
            >
              <ImageIcon size={16} />
              Конвертер форматів & Ресайзер
            </button>
          </div>
        </div>
      </header>

      <div className="flex-1 relative pt-12 pb-20 px-6 sm:px-12 lg:px-24">
        <div className={`transition-all duration-500 ${activeTab === "ocr" ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4 absolute inset-x-0 hidden"}`}>
          <OcrConverter />
        </div>
        
        <div className={`transition-all duration-500 ${activeTab === "converter" ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4 absolute inset-x-0 hidden"}`}>
          <ImageConverter />
        </div>
      </div>
    </main>
  );
}
