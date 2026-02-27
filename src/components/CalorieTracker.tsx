import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Utensils, Camera, Loader2, RefreshCw, AlertCircle } from "lucide-react";
import { analyzeFoodImage } from "../services/gemini";
import Markdown from "react-markdown";

export default function CalorieTracker() {
  const [image, setImage] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = (reader.result as string).split(",")[1];
      setImage(reader.result as string);
      analyze(base64);
    };
    reader.readAsDataURL(file);
  };

  const analyze = async (base64: string) => {
    setAnalyzing(true);
    setResult(null);
    try {
      const analysis = await analyzeFoodImage(base64);
      setResult(analysis || "Could not analyze image.");
    } catch (err) {
      setResult("Error analyzing food image. Please try again.");
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="bg-white rounded-[32px] p-8 border border-black/5 shadow-sm">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-12 h-12 bg-orange-500 rounded-2xl flex items-center justify-center shadow-lg shadow-orange-500/20">
          <Utensils className="text-white" size={24} />
        </div>
        <div>
          <h3 className="text-2xl font-serif font-medium">Food Calorie Scanner</h3>
          <p className="text-[#5A5A40] italic text-sm">Upload a photo of your meal to track nutrition</p>
        </div>
      </div>

      <div className="space-y-6">
        {!image ? (
          <label className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed border-black/10 rounded-[32px] cursor-pointer hover:bg-orange-50 hover:border-orange-200 transition-all group">
            <div className="flex flex-col items-center justify-center pt-5 pb-6">
              <Camera className="w-12 h-12 text-[#5A5A40]/40 group-hover:text-orange-500 transition-colors mb-4" />
              <p className="mb-2 text-sm text-[#5A5A40] font-medium">Click to upload food photo</p>
              <p className="text-xs text-[#5A5A40]/60">PNG, JPG or JPEG</p>
            </div>
            <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
          </label>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="relative rounded-[24px] overflow-hidden border border-black/5 shadow-sm h-64">
              <img src={image} alt="Food" className="w-full h-full object-cover" />
              <button 
                onClick={() => { setImage(null); setResult(null); }}
                className="absolute top-4 right-4 p-2 bg-white/80 backdrop-blur-sm rounded-full hover:bg-white transition-colors"
              >
                <RefreshCw size={16} className="text-[#5A5A40]" />
              </button>
            </div>

            <div className="flex flex-col justify-center">
              <AnimatePresence mode="wait">
                {analyzing ? (
                  <motion.div 
                    key="loading"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="text-center py-12"
                  >
                    <Loader2 className="animate-spin mx-auto mb-4 text-orange-500" size={32} />
                    <p className="font-serif italic text-orange-600">Analyzing nutritional content...</p>
                  </motion.div>
                ) : result ? (
                  <motion.div 
                    key="result"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="bg-orange-50 p-6 rounded-[24px] border border-orange-100"
                  >
                    <div className="flex items-center gap-2 text-orange-700 font-bold text-xs uppercase tracking-widest mb-4">
                      <AlertCircle size={14} />
                      AI Analysis
                    </div>
                    <div className="markdown-body text-sm text-orange-900">
                      <Markdown>{result}</Markdown>
                    </div>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
