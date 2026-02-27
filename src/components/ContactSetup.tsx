import { useState } from "react";
import { motion } from "motion/react";
import { Users, Plus, Trash2, ArrowRight, Loader2, ShieldCheck } from "lucide-react";
import { api } from "../services/api";

interface ContactSetupProps {
  onComplete: () => void;
}

export default function ContactSetup({ onComplete }: ContactSetupProps) {
  const [contacts, setContacts] = useState<{ name: string; mobile: string; email: string }[]>([]);
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [saving, setSaving] = useState(false);

  const addContact = () => {
    if (name && mobile && email) {
      setContacts([...contacts, { name, mobile, email }]);
      setName("");
      setMobile("");
      setEmail("");
    }
  };

  const removeContact = (index: number) => {
    setContacts(contacts.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    if (contacts.length === 0) {
      alert("Please add at least one emergency contact.");
      return;
    }
    setSaving(true);
    try {
      for (const contact of contacts) {
        await api.addContact(contact);
      }
      onComplete();
    } catch (err) {
      alert("Failed to save contacts");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/90 backdrop-blur-xl z-[150] flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-[40px] shadow-2xl max-w-2xl w-full overflow-hidden"
      >
        <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-10 text-white relative overflow-hidden">
          <ShieldCheck className="absolute -right-4 -bottom-4 opacity-10" size={160} />
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                <Users size={20} />
              </div>
              <span className="text-xs font-black uppercase tracking-[0.2em] opacity-70">Safety Protocol</span>
            </div>
            <h2 className="text-4xl font-serif font-bold mb-2">Emergency Contacts</h2>
            <p className="text-white/60 italic">Add family or friends to be notified in case of emergency.</p>
          </div>
        </div>

        <div className="p-10 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input 
              placeholder="Name" 
              value={name} 
              onChange={e => setName(e.target.value)}
              className="p-4 bg-[#f5f2ed] rounded-2xl border border-black/5 focus:ring-2 focus:ring-blue-500 outline-none"
            />
            <input 
              placeholder="Mobile" 
              value={mobile} 
              onChange={e => setMobile(e.target.value)}
              className="p-4 bg-[#f5f2ed] rounded-2xl border border-black/5 focus:ring-2 focus:ring-blue-500 outline-none"
            />
            <input 
              placeholder="Email" 
              value={email} 
              onChange={e => setEmail(e.target.value)}
              className="p-4 bg-[#f5f2ed] rounded-2xl border border-black/5 focus:ring-2 focus:ring-blue-500 outline-none"
            />
            <button 
              onClick={addContact}
              className="md:col-span-3 bg-blue-500 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-blue-600 transition-all"
            >
              <Plus size={20} /> Add Contact
            </button>
          </div>

          <div className="space-y-3 max-h-48 overflow-y-auto pr-2">
            {contacts.map((c, i) => (
              <div key={i} className="flex items-center justify-between p-4 bg-[#f5f2ed] rounded-2xl border border-black/5">
                <div>
                  <p className="font-bold">{c.name}</p>
                  <p className="text-xs text-[#5A5A40]">{c.mobile} • {c.email}</p>
                </div>
                <button onClick={() => removeContact(i)} className="text-red-500 hover:bg-red-50 p-2 rounded-full transition-colors">
                  <Trash2 size={18} />
                </button>
              </div>
            ))}
          </div>

          <button 
            onClick={handleSave}
            disabled={saving || contacts.length === 0}
            className="w-full bg-indigo-600 text-white py-5 rounded-full font-bold text-xl hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-600/20 flex items-center justify-center gap-3 disabled:opacity-50"
          >
            {saving ? <Loader2 className="animate-spin" size={24} /> : <ArrowRight size={24} />}
            Save and Continue
          </button>
        </div>
      </motion.div>
    </div>
  );
}
