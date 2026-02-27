import { useState, useEffect } from "react";
import { User, Appointment } from "../types";
import { motion, AnimatePresence } from "motion/react";
import { 
  Heart, 
  PhoneCall, 
  Calendar as CalendarIcon, 
  FileText, 
  LogOut, 
  User as UserIcon,
  MapPin,
  CheckCircle2,
  AlertCircle,
  MessageSquare,
  Stethoscope,
  Pill,
  Utensils,
  Activity,
  Sparkles,
  Wallet as WalletIcon
} from "lucide-react";
import { api } from "../services/api";
import Calendar from "./Calendar";
import Documents from "./Documents";
import Bot from "./Bot";
import PsychAssessment from "./PsychAssessment";
import ContactSetup from "./ContactSetup";
import Wallet from "./Wallet";
import DoctorBooking from "./DoctorBooking";
import PrescriptionList from "./PrescriptionList";
import CalorieTracker from "./CalorieTracker";
import ScanUpload from "./ScanUpload";

interface DashboardProps {
  user: User;
  onLogout: () => void;
}

export default function Dashboard({ user, onLogout }: DashboardProps) {
  const [activeTab, setActiveTab] = useState<"home" | "bot" | "doctor" | "docs" | "calories" | "scans" | "wallet">("home");
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [checkins, setCheckins] = useState<string[]>([]);
  const [showAssessment, setShowAssessment] = useState(false);
  const [showContactSetup, setShowContactSetup] = useState(false);
  const [currentMood, setCurrentMood] = useState<string | null>(null);

  useEffect(() => {
    loadData();
    checkMandatoryFlow();
  }, []);

  const checkMandatoryFlow = async () => {
    try {
      const contacts = await api.getContacts();
      if (contacts.length === 0) {
        setShowContactSetup(true);
      } else {
        setShowAssessment(true);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleContactSetupComplete = () => {
    setShowContactSetup(false);
    setShowAssessment(true);
  };

  const loadData = async () => {
    try {
      const [appts, checks] = await Promise.all([
        api.getAppointments(),
        api.getCheckins()
      ]);
      setAppointments(appts);
      setCheckins(checks);
    } catch (err) {
      console.error("Failed to load dashboard data", err);
    }
  };

  const handleAssessmentComplete = (mood: string, action?: string) => {
    setCurrentMood(mood);
    setShowAssessment(false);
    localStorage.setItem(`assessment_${user.id}`, new Date().toLocaleDateString());
    if (action === 'PSYCHIATRIST') {
      setActiveTab('doctor');
    }
  };

  const handleEmergency = () => {
    if (confirm("Are you in a life-threatening situation? This will simulate calling an ambulance.")) {
      alert("Emergency services have been notified of your location. Please stay calm.");
    }
  };

  return (
    <div className="flex min-h-screen bg-[#f5f2ed]">
      <AnimatePresence>
        {showContactSetup && (
          <ContactSetup onComplete={handleContactSetupComplete} />
        )}
        {showAssessment && !showContactSetup && (
          <PsychAssessment onComplete={handleAssessmentComplete} />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside className={`w-20 md:w-72 bg-white border-r border-black/5 flex flex-col p-6 shadow-xl z-20 transition-all duration-500 ${showAssessment || showContactSetup ? 'blur-md pointer-events-none' : ''}`}>
        <div className="flex items-center gap-3 px-2 mb-12">
          <div className="w-12 h-12 bg-gradient-to-br from-[#5A5A40] to-[#3a3a2a] rounded-2xl flex items-center justify-center shrink-0 shadow-lg shadow-[#5A5A40]/20">
            <Heart className="text-white w-7 h-7" />
          </div>
          <span className="hidden md:block font-serif text-2xl font-bold tracking-tight">MindGuard</span>
        </div>

        <nav className="flex-1 space-y-3">
          <NavItem 
            active={activeTab === "home"} 
            onClick={() => setActiveTab("home")} 
            icon={<UserIcon size={20} />} 
            label="Home Dashboard" 
            color="bg-[#5A5A40]"
          />
          <NavItem 
            active={activeTab === "bot"} 
            onClick={() => setActiveTab("bot")} 
            icon={<MessageSquare size={20} />} 
            label="AI Therapy Bot" 
            color="bg-purple-500"
          />
          <NavItem 
            active={activeTab === "doctor"} 
            onClick={() => setActiveTab("doctor")} 
            icon={<Stethoscope size={20} />} 
            label="Doctor Booking" 
            color="bg-blue-500"
          />
          <NavItem 
            active={activeTab === "scans"} 
            onClick={() => setActiveTab("scans")} 
            icon={<Activity size={20} />} 
            label="Medical Scans" 
            color="bg-indigo-500"
          />
          <NavItem 
            active={activeTab === "calories"} 
            onClick={() => setActiveTab("calories")} 
            icon={<Utensils size={20} />} 
            label="Calorie Tracker" 
            color="bg-orange-500"
          />
          <NavItem 
            active={activeTab === "wallet"} 
            onClick={() => setActiveTab("wallet")} 
            icon={<WalletIcon size={20} />} 
            label="Health Wallet" 
            color="bg-indigo-600"
          />
          <NavItem 
            active={activeTab === "docs"} 
            onClick={() => setActiveTab("docs")} 
            icon={<FileText size={20} />} 
            label="Health Records" 
            color="bg-emerald-500"
          />
        </nav>

        <div className="mt-auto pt-6 border-t border-black/5">
          <button 
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-4 py-4 text-red-500 hover:bg-red-50 rounded-2xl transition-all font-bold group"
          >
            <LogOut size={20} className="group-hover:-translate-x-1 transition-transform" />
            <span className="hidden md:block">Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className={`flex-1 p-6 md:p-10 overflow-y-auto transition-all duration-500 ${showAssessment || showContactSetup ? 'blur-md pointer-events-none' : ''}`}>
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h2 className="text-4xl font-serif font-bold text-[#1a1a1a]">Hello, {user.name}</h2>
              {currentMood && (
                <motion.span 
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="px-4 py-1 bg-white rounded-full text-xs font-bold border border-[#5A5A40]/20 text-[#5A5A40] flex items-center gap-2"
                >
                  <Sparkles size={12} />
                  Mood: {currentMood}
                </motion.span>
              )}
            </div>
            <p className="text-[#5A5A40] italic text-lg">"The journey of a thousand miles begins with a single step."</p>
          </div>
          <button 
            onClick={handleEmergency}
            className="bg-red-500 text-white px-8 py-4 rounded-full flex items-center gap-3 hover:bg-red-600 transition-all shadow-xl shadow-red-500/30 font-bold text-lg group"
          >
            <PhoneCall size={20} className="group-hover:animate-bounce" />
            EMERGENCY
          </button>
        </header>

        <AnimatePresence mode="wait">
          {activeTab === "home" && (
            <motion.div 
              key="home"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-10"
            >
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                {/* Main Features Column */}
                <div className="lg:col-span-2 space-y-10">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FeatureCard 
                      title="AI Therapy"
                      desc="24/7 compassionate support for your mental well-being."
                      icon={<MessageSquare className="w-8 h-8 text-white" />}
                      onClick={() => setActiveTab("bot")}
                      color="bg-purple-500"
                    />
                    <FeatureCard 
                      title="Doctor Booking"
                      desc="AI-assisted specialist detection and appointment fixing."
                      icon={<Stethoscope className="w-8 h-8 text-white" />}
                      onClick={() => setActiveTab("doctor")}
                      color="bg-blue-500"
                    />
                    <FeatureCard 
                      title="Calorie Tracker"
                      desc="Scan your meals and track your daily nutritional intake."
                      icon={<Utensils className="w-8 h-8 text-white" />}
                      onClick={() => setActiveTab("calories")}
                      color="bg-orange-500"
                    />
                    <FeatureCard 
                      title="Health Wallet"
                      desc="Secure payments for your medical needs and medicines."
                      icon={<WalletIcon className="w-8 h-8 text-white" />}
                      onClick={() => setActiveTab("wallet")}
                      color="bg-indigo-600"
                    />
                  </div>

                  <PrescriptionList />
                </div>

                {/* Sidebar Column */}
                <div className="space-y-8">
                  <div className="bg-white rounded-[40px] p-8 border border-black/5 shadow-xl">
                    <h3 className="text-xl font-serif font-bold mb-6 flex items-center gap-2">
                      <CalendarIcon className="text-[#5A5A40]" size={20} />
                      Activity Streak
                    </h3>
                    <Calendar checkins={checkins} />
                    <div className="mt-6 pt-6 border-t border-black/5 flex justify-between text-xs font-bold uppercase tracking-widest text-[#1a1a1a]/40">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-green-500 shadow-sm shadow-green-500/50"></div>
                        <span>Active</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-red-400 shadow-sm shadow-red-400/50"></div>
                        <span>Missed</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white rounded-[40px] p-8 border border-black/5 shadow-xl">
                    <h3 className="text-xl font-serif font-bold mb-6 flex items-center gap-2">
                      <CheckCircle2 className="text-blue-500" size={20} />
                      Appointments
                    </h3>
                    {appointments.length > 0 ? (
                      <div className="space-y-4">
                        {appointments.slice(0, 3).map((appt) => (
                          <div key={appt.id} className="p-5 bg-[#f5f2ed] rounded-3xl border border-black/5">
                            <div className="flex justify-between items-start mb-2">
                              <p className="font-bold text-[#1a1a1a]">{appt.hospital_name}</p>
                              <span className="text-[10px] font-black uppercase tracking-tighter bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">
                                {appt.doctor_type || "General"}
                              </span>
                            </div>
                            <p className="text-xs text-[#5A5A40] mb-3 line-clamp-1">{appt.hospital_address}</p>
                            <div className="flex justify-between items-center">
                              <span className="text-[10px] font-bold text-[#1a1a1a]/40 uppercase">
                                {new Date(appt.date).toLocaleDateString()}
                              </span>
                              <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                                appt.status === 'Pending' ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'
                              }`}>
                                {appt.status}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-10 text-[#5A5A40] italic opacity-50">
                        No upcoming appointments.
                      </div>
                    )}
                  </div>

                  <div className="bg-gradient-to-br from-[#5A5A40] to-[#3a3a2a] text-white rounded-[40px] p-8 shadow-2xl shadow-[#5A5A40]/30 relative overflow-hidden group">
                    <div className="absolute -right-4 -bottom-4 opacity-10 group-hover:scale-110 transition-transform duration-500">
                      <Sparkles size={120} />
                    </div>
                    <AlertCircle className="mb-6 text-white/50" size={32} />
                    <h3 className="text-2xl font-serif font-bold mb-3">Mindful Moment</h3>
                    <p className="text-white/80 italic leading-relaxed">
                      "Your mental health is a priority. Your happiness is an essential. Your self-care is a necessity."
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === "bot" && <Bot key="bot" />}
          {activeTab === "doctor" && <DoctorBooking key="doctor" onBooked={loadData} />}
          {activeTab === "scans" && <ScanUpload key="scans" />}
          {activeTab === "calories" && <CalorieTracker key="calories" />}
          {activeTab === "docs" && <Documents key="docs" />}
          {activeTab === "wallet" && <Wallet key="wallet" />}
        </AnimatePresence>
      </main>
    </div>
  );
}

function NavItem({ active, onClick, icon, label, color }: { active: boolean, onClick: () => void, icon: any, label: string, color: string }) {
  return (
    <button 
      onClick={onClick}
      className={`w-full flex items-center gap-4 px-5 py-4 rounded-[24px] transition-all duration-300 group ${
        active 
          ? `${color} text-white shadow-xl shadow-black/10 scale-[1.02]` 
          : "text-[#1a1a1a]/50 hover:bg-[#f5f2ed] hover:text-[#1a1a1a]"
      }`}
    >
      <div className={`p-2 rounded-xl transition-colors ${active ? "bg-white/20" : "bg-[#f5f2ed] group-hover:bg-white"}`}>
        {icon}
      </div>
      <span className="hidden md:block font-bold text-sm tracking-tight">{label}</span>
    </button>
  );
}

function FeatureCard({ title, desc, icon, onClick, color }: { title: string, desc: string, icon: any, onClick: () => void, color: string }) {
  return (
    <motion.button
      whileHover={{ scale: 1.03, y: -8 }}
      whileTap={{ scale: 0.97 }}
      onClick={onClick}
      className="text-left p-8 rounded-[40px] border border-black/5 bg-white shadow-lg hover:shadow-2xl transition-all group relative overflow-hidden"
    >
      <div className={`absolute top-0 right-0 w-32 h-32 ${color} opacity-[0.03] rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-700`}></div>
      <div className={`w-16 h-16 rounded-3xl flex items-center justify-center mb-8 shadow-lg ${color} group-hover:rotate-6 transition-transform`}>
        {icon}
      </div>
      <h3 className="text-2xl font-serif font-bold mb-3 text-[#1a1a1a]">{title}</h3>
      <p className="text-sm text-[#5A5A40] leading-relaxed font-medium opacity-80">{desc}</p>
    </motion.button>
  );
}
