import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Upload, FileText, CheckCircle2, Loader2, Plus, Activity } from "lucide-react";
import { api } from "../services/api";

export default function ScanUpload() {
  const [scans, setScans] = useState<any[]>([]);
  const [uploading, setUploading] = useState(false);
  const [scanType, setScanType] = useState("X-Ray");

  useEffect(() => {
    loadScans();
  }, []);

  const loadScans = async () => {
    try {
      const data = await api.getScans();
      setScans(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      await api.uploadScan(file, scanType);
      await loadScans();
    } catch (err) {
      alert("Upload failed");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="bg-white rounded-[32px] p-8 border border-black/5 shadow-sm">
      <div className="flex justify-between items-center mb-8">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-indigo-500 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <Activity className="text-white" size={24} />
          </div>
          <div>
            <h3 className="text-2xl font-serif font-medium">Medical Scans</h3>
            <p className="text-[#5A5A40] italic text-sm">Upload X-Rays, MRIs, and other diagnostic scans</p>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <select 
            value={scanType}
            onChange={(e) => setScanType(e.target.value)}
            className="bg-[#f5f2ed] px-4 py-2 rounded-xl text-sm border-none outline-none focus:ring-1 focus:ring-indigo-500"
          >
            <option>X-Ray</option>
            <option>MRI</option>
            <option>CT Scan</option>
            <option>Ultrasound</option>
          </select>
          <label className="cursor-pointer bg-indigo-500 text-white px-6 py-3 rounded-full flex items-center gap-2 hover:bg-indigo-600 transition-colors shadow-lg shadow-indigo-500/20 font-medium">
            {uploading ? <Loader2 className="animate-spin" size={18} /> : <Plus size={18} />}
            Upload Scan
            <input type="file" className="hidden" onChange={handleUpload} disabled={uploading} />
          </label>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {scans.map((scan) => (
          <div key={scan.id} className="p-6 bg-[#f5f2ed] rounded-[24px] border border-black/5 flex items-center gap-4 group hover:border-indigo-200 transition-all">
            <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shrink-0 group-hover:bg-indigo-50 transition-colors">
              <FileText className="text-indigo-500" size={24} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium truncate">{scan.filename}</p>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-[10px] bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full font-bold uppercase tracking-widest">
                  {scan.scan_type}
                </span>
                <span className="text-[10px] text-[#5A5A40] uppercase tracking-widest">
                  {new Date(scan.upload_date).toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>
        ))}
        {scans.length === 0 && (
          <div className="col-span-full flex flex-col items-center justify-center py-20 gap-4 opacity-40">
            <Activity size={48} />
            <p className="italic">No medical scans uploaded yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}
