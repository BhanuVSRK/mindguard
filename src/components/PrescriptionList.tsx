import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Pill, Clock, Calendar, CheckCircle2, ShoppingCart, Truck, Loader2, Package } from "lucide-react";
import { api } from "../services/api";
import { Prescription } from "../types";

export default function PrescriptionList() {
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [loading, setLoading] = useState(true);
  const [ordering, setOrdering] = useState<number | null>(null);
  const [ordered, setOrdered] = useState<number[]>([]);

  useEffect(() => {
    async function load() {
      try {
        const data = await api.getPrescriptions();
        setPrescriptions(data);
      } catch (e) {
        // Fallback for demo
        setPrescriptions([
          { id: 1, medicine_name: "Vitamin D3", dosage: "1000 IU", timing: "Morning", duration_days: 30, prescribed_date: new Date().toISOString() },
          { id: 2, medicine_name: "Magnesium", dosage: "200mg", timing: "Night", duration_days: 15, prescribed_date: new Date().toISOString() }
        ]);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const handleOrder = async (id: number) => {
    setOrdering(id);
    try {
      // Simulate a cost of $45 per medicine
      const res = await api.payWithWallet(45);
      if (res.error) {
        alert(res.error);
        return;
      }
      setOrdered([...ordered, id]);
    } catch (err) {
      alert("Payment failed");
    } finally {
      setOrdering(null);
    }
  };

  const getDaysRemaining = (prescribedDate: string, duration: number) => {
    const start = new Date(prescribedDate);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return Math.max(0, duration - diffDays);
  };

  return (
    <div className="bg-white rounded-[40px] p-10 border border-black/5 shadow-xl">
      <div className="flex items-center gap-4 mb-10">
        <div className="w-16 h-16 bg-emerald-500 rounded-3xl flex items-center justify-center shadow-2xl shadow-emerald-500/20">
          <Pill className="text-white" size={32} />
        </div>
        <div>
          <h3 className="text-3xl font-serif font-bold">Active Prescriptions</h3>
          <p className="text-[#5A5A40] italic text-lg">Medicine tracking and home delivery</p>
        </div>
      </div>

      <div className="space-y-6">
        {prescriptions.length > 0 ? (
          prescriptions.map((p) => {
            const daysLeft = getDaysRemaining(p.prescribed_date, p.duration_days);
            const isOrdered = ordered.includes(p.id);
            
            return (
              <motion.div 
                key={p.id}
                whileHover={{ x: 5 }}
                className="p-8 bg-[#f5f2ed] rounded-[32px] border border-black/5 flex flex-col md:flex-row items-center justify-between gap-8 group hover:border-emerald-200 transition-all"
              >
                <div className="flex items-center gap-6 w-full md:w-auto">
                  <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center group-hover:bg-emerald-50 transition-colors shadow-sm">
                    <Pill className="text-emerald-500" size={28} />
                  </div>
                  <div>
                    <h4 className="font-serif font-bold text-2xl text-[#1a1a1a]">{p.medicine_name}</h4>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="text-xs font-black uppercase tracking-widest text-[#5A5A40]">{p.dosage}</span>
                      <span className="w-1 h-1 bg-black/10 rounded-full" />
                      <span className="text-xs font-black uppercase tracking-widest text-emerald-600">{p.timing}</span>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center gap-10 w-full md:w-auto justify-between md:justify-end">
                  <div className="text-right">
                    <div className="text-2xl font-serif font-bold text-[#1a1a1a]">
                      {daysLeft} <span className="text-sm font-normal text-[#5A5A40]/60">days left</span>
                    </div>
                    <div className="flex items-center gap-1 text-[10px] font-black uppercase tracking-widest text-[#1a1a1a]/40 mt-1">
                      <Calendar size={12} />
                      Duration: {p.duration_days} days
                    </div>
                  </div>

                  {isOrdered ? (
                    <div className="flex items-center gap-2 text-emerald-600 font-bold py-3 px-6 bg-emerald-50 rounded-full">
                      <Truck size={18} className="animate-bounce" />
                      On the way
                    </div>
                  ) : (
                    <button 
                      onClick={() => handleOrder(p.id)}
                      disabled={ordering === p.id}
                      className="bg-emerald-500 text-white px-8 py-4 rounded-full font-bold flex items-center gap-2 hover:bg-emerald-600 transition-all shadow-xl shadow-emerald-500/20 disabled:opacity-50"
                    >
                      {ordering === p.id ? <Loader2 className="animate-spin" size={18} /> : <ShoppingCart size={18} />}
                      Order Now
                    </button>
                  )}
                </div>
              </motion.div>
            );
          })
        ) : (
          <div className="text-center py-20 opacity-30">
            <Package size={64} className="mx-auto mb-4" />
            <p className="text-2xl font-serif font-bold">No Active Prescriptions</p>
            <p className="italic">Your prescribed medicines will appear here for tracking</p>
          </div>
        )}
      </div>
    </div>
  );
}
