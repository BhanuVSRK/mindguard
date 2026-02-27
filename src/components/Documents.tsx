import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  FileText, 
  Upload, 
  Plus, 
  Loader2, 
  CheckCircle2, 
  Clock, 
  AlertCircle,
  Activity,
  Droplets,
  Thermometer,
  Heart
} from "lucide-react";
import { api } from "../services/api";
import { Document } from "../types";

const CATEGORIES = [
  { id: 'Sugar', label: 'Sugar Test', icon: <Droplets size={18} className="text-red-500" /> },
  { id: 'Thyroid', label: 'Thyroid Test', icon: <Activity size={18} className="text-purple-500" /> },
  { id: 'BP', label: 'Blood Pressure', icon: <Heart size={18} className="text-rose-500" /> },
  { id: 'Blood', label: 'Blood Test', icon: <Droplets size={18} className="text-red-600" /> },
  { id: 'Other', label: 'Other Reports', icon: <FileText size={18} className="text-gray-500" /> }
];

export default function Documents() {
  const [docs, setDocs] = useState<Document[]>([]);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('Sugar');

  useEffect(() => {
    loadDocs();
  }, []);

  const loadDocs = async () => {
    try {
      const data = await api.getDocuments();
      setDocs(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      // We need to update api.uploadDocument to support category
      const formData = new FormData();
      formData.append("file", file);
      formData.append("category", selectedCategory);
      
      const user = localStorage.getItem("user");
      const userId = user ? JSON.parse(user).id : "";
      
      await fetch('/api/documents', {
        method: "POST",
        headers: { "x-user-id": userId.toString() },
        body: formData,
      });
      
      await loadDocs();
    } catch (err) {
      alert("Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const getReminderStatus = (uploadDate: string) => {
    const upload = new Date(uploadDate);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - upload.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays >= 28) {
      return { status: 'Due', color: 'text-red-500', icon: <AlertCircle size={12} /> };
    } else {
      return { status: `${28 - diffDays} days left`, color: 'text-blue-500', icon: <Clock size={12} /> };
    }
  };

  return (
    <div className="bg-white rounded-[40px] p-10 border border-black/5 shadow-xl">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
        <div>
          <h3 className="text-3xl font-serif font-bold">Health Records</h3>
          <p className="text-[#5A5A40] italic text-lg">Securely manage your vital medical reports</p>
        </div>
        
        <div className="flex items-center gap-4 w-full md:w-auto">
          <select 
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="flex-1 md:flex-none bg-[#f5f2ed] px-6 py-4 rounded-3xl text-sm font-bold border-none outline-none focus:ring-2 focus:ring-[#5A5A40] transition-all"
          >
            {CATEGORIES.map(cat => (
              <option key={cat.id} value={cat.id}>{cat.label}</option>
            ))}
          </select>
          <label className="cursor-pointer bg-[#5A5A40] text-white px-8 py-4 rounded-full flex items-center gap-2 hover:bg-[#4a4a35] transition-all shadow-xl shadow-[#5A5A40]/20 font-bold">
            {uploading ? <Loader2 className="animate-spin" size={20} /> : <Plus size={20} />}
            Upload
            <input type="file" className="hidden" onChange={handleUpload} disabled={uploading} />
          </label>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {docs.map((doc) => {
          const reminder = getReminderStatus(doc.upload_date);
          const categoryInfo = CATEGORIES.find(c => c.id === doc.category) || CATEGORIES[4];
          
          return (
            <motion.div 
              key={doc.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="p-8 bg-[#f5f2ed] rounded-[32px] border border-black/5 flex flex-col gap-6 group hover:border-[#5A5A40]/20 transition-all relative overflow-hidden"
            >
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center shrink-0 shadow-sm group-hover:scale-110 transition-transform">
                  {categoryInfo.icon}
                </div>
                <div className="min-w-0">
                  <p className="font-bold text-lg truncate text-[#1a1a1a]">{doc.filename}</p>
                  <span className="text-[10px] font-black uppercase tracking-widest text-[#5A5A40]/60">
                    {categoryInfo.label}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-black/5">
                <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-[#1a1a1a]/40">
                  <Clock size={12} />
                  {new Date(doc.upload_date).toLocaleDateString()}
                </div>
                <div className={`flex items-center gap-1 text-[10px] font-black uppercase tracking-widest ${reminder.color}`}>
                  {reminder.icon}
                  {reminder.status}
                </div>
              </div>

              {reminder.status === 'Due' && (
                <div className="absolute top-0 right-0 bg-red-500 text-white text-[8px] font-black uppercase px-3 py-1 rounded-bl-xl tracking-tighter">
                  Re-test Due
                </div>
              )}
            </motion.div>
          );
        })}

        {docs.length === 0 && !loading && (
          <div className="col-span-full flex flex-col items-center justify-center py-24 gap-6 opacity-30">
            <FileText size={64} />
            <div className="text-center">
              <p className="text-2xl font-serif font-bold">No Records Found</p>
              <p className="italic">Start uploading your medical reports for AI tracking</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
