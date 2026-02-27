import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Wallet as WalletIcon, Plus, ArrowUpRight, History, Loader2, CreditCard } from "lucide-react";
import { api } from "../services/api";

export default function Wallet() {
  const [balance, setBalance] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadBalance();
  }, []);

  const loadBalance = async () => {
    try {
      const data = await api.getWalletBalance();
      setBalance(data.balance);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-[40px] p-10 border border-black/5 shadow-xl">
      <div className="flex items-center gap-4 mb-10">
        <div className="w-16 h-16 bg-indigo-600 rounded-3xl flex items-center justify-center shadow-2xl shadow-indigo-600/20">
          <WalletIcon className="text-white" size={32} />
        </div>
        <div>
          <h3 className="text-3xl font-serif font-bold">Health Wallet</h3>
          <p className="text-[#5A5A40] italic text-lg">Secure payments for your medical needs</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        <div className="bg-gradient-to-br from-indigo-600 to-blue-700 rounded-[32px] p-10 text-white relative overflow-hidden shadow-2xl">
          <CreditCard className="absolute -right-4 -bottom-4 opacity-10" size={160} />
          <div className="relative z-10">
            <p className="text-xs font-black uppercase tracking-[0.2em] opacity-70 mb-2">Available Balance</p>
            <div className="text-6xl font-serif font-bold mb-10">
              {loading ? <Loader2 className="animate-spin" size={48} /> : `$${balance?.toFixed(2)}`}
            </div>
            <div className="flex gap-4">
              <button className="flex-1 bg-white/20 backdrop-blur-md py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-white/30 transition-all">
                <Plus size={20} /> Add Funds
              </button>
              <button className="flex-1 bg-white text-indigo-600 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-opacity-90 transition-all">
                <ArrowUpRight size={20} /> Transfer
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h4 className="font-serif font-bold text-xl flex items-center gap-2">
              <History size={20} className="text-[#5A5A40]" />
              Recent Transactions
            </h4>
            <button className="text-xs font-black uppercase tracking-widest text-indigo-600 hover:underline">View All</button>
          </div>
          <div className="space-y-4">
            <TransactionItem label="Pharmacy Order #1204" date="Today" amount="- $45.00" type="debit" />
            <TransactionItem label="Consultation Fee" date="Yesterday" amount="- $120.00" type="debit" />
            <TransactionItem label="Wallet Top-up" date="24 Feb" amount="+ $500.00" type="credit" />
          </div>
        </div>
      </div>
    </div>
  );
}

function TransactionItem({ label, date, amount, type }: { label: string, date: string, amount: string, type: 'credit' | 'debit' }) {
  return (
    <div className="flex items-center justify-between p-5 bg-[#f5f2ed] rounded-3xl border border-black/5">
      <div className="flex items-center gap-4">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${type === 'credit' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
          {type === 'credit' ? <Plus size={18} /> : <ArrowUpRight size={18} />}
        </div>
        <div>
          <p className="font-bold text-sm">{label}</p>
          <p className="text-[10px] text-[#5A5A40]/60 uppercase tracking-widest font-black">{date}</p>
        </div>
      </div>
      <span className={`font-bold ${type === 'credit' ? 'text-green-600' : 'text-red-600'}`}>{amount}</span>
    </div>
  );
}
