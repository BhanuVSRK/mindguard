import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Stethoscope, Search, Loader2, Calendar as CalendarIcon, CheckCircle, Brain, Phone, Video, MapPin, AlertCircle } from "lucide-react";
import { analyzeSeverityAndSuggestCare, findNearbyHospitals } from "../services/gemini";
import { api } from "../services/api";
import { Hospital } from "../types";

interface DoctorBookingProps {
  onBooked: () => void;
}

const RANDOM_DOCTORS = [
  "Dr. Sarah Jenkins", "Dr. Michael Chen", "Dr. Elena Rodriguez", 
  "Dr. James Wilson", "Dr. Amara Okafor", "Dr. David Kim",
  "Dr. Lisa Thompson", "Dr. Robert Miller"
];

export default function DoctorBooking({ onBooked }: DoctorBookingProps) {
  const [problem, setProblem] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<{ severity: string, doctorType: string, explanation: string } | null>(null);
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [loadingHospitals, setLoadingHospitals] = useState(false);
  const [booking, setBooking] = useState<string | null>(null);
  const [booked, setBooked] = useState<string | null>(null);
  const [appointmentType, setAppointmentType] = useState<'Online' | 'Offline'>('Offline');

  const handleAnalyze = async () => {
    if (!problem.trim()) return;
    setAnalyzing(true);
    try {
      const result = await analyzeSeverityAndSuggestCare(problem);
      setAnalysis(result);
      
      if (result.severity === 'Severe') {
        setAppointmentType('Offline');
        setLoadingHospitals(true);
        navigator.geolocation.getCurrentPosition(
          async (pos) => {
            const results = await findNearbyHospitals(pos.coords.latitude, pos.coords.longitude);
            setHospitals(results);
            setLoadingHospitals(false);
          },
          async () => {
            const results = await findNearbyHospitals(37.7749, -122.4194);
            setHospitals(results);
            setLoadingHospitals(false);
          }
        );
      } else {
        setAppointmentType('Online');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleBook = async (hospitalName: string, hospitalAddress: string) => {
    const doctorName = RANDOM_DOCTORS[Math.floor(Math.random() * RANDOM_DOCTORS.length)];
    setBooking(hospitalName);
    try {
      await api.bookAppointment({
        hospital_name: hospitalName,
        hospital_address: hospitalAddress,
        doctor_type: analysis?.doctorType,
        doctor_name: doctorName,
        problem_description: problem,
        appointment_type: appointmentType,
        severity: analysis?.severity
      });
      setBooked(hospitalName);
      onBooked();
    } catch (err) {
      alert("Failed to book appointment");
    } finally {
      setBooking(null);
    }
  };

  return (
    <div className="bg-white rounded-[40px] p-10 border border-black/5 shadow-xl">
      <div className="flex items-center gap-4 mb-10">
        <div className="w-16 h-16 bg-blue-500 rounded-3xl flex items-center justify-center shadow-2xl shadow-blue-500/20">
          <Stethoscope className="text-white" size={32} />
        </div>
        <div>
          <h3 className="text-3xl font-serif font-bold">Smart Care Booking</h3>
          <p className="text-[#5A5A40] italic text-lg">AI-powered diagnosis and specialist matching</p>
        </div>
      </div>

      <div className="space-y-8">
        {!analysis ? (
          <div className="space-y-6">
            <div className="relative">
              <textarea
                value={problem}
                onChange={(e) => setProblem(e.target.value)}
                className="w-full p-8 bg-[#f5f2ed] rounded-[32px] border border-black/5 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all h-48 resize-none text-lg"
                placeholder="Describe your symptoms in detail... (e.g., 'I have a sharp pain in my lower back that gets worse when I sit down')"
              />
              <div className="absolute bottom-6 right-6 opacity-20">
                <Brain size={40} />
              </div>
            </div>
            <button
              onClick={handleAnalyze}
              disabled={analyzing || !problem.trim()}
              className="w-full bg-blue-500 text-white py-5 rounded-full font-bold text-xl hover:bg-blue-600 transition-all flex items-center justify-center gap-3 disabled:opacity-50 shadow-2xl shadow-blue-500/30"
            >
              {analyzing ? <Loader2 className="animate-spin" size={24} /> : <Search size={24} />}
              Analyze Symptoms
            </button>
          </div>
        ) : (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8"
          >
            <div className={`p-8 rounded-[32px] border flex flex-col md:flex-row items-center justify-between gap-6 ${
              analysis.severity === 'Severe' ? 'bg-red-50 border-red-100' : 'bg-blue-50 border-blue-100'
            }`}>
              <div className="flex items-center gap-6">
                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center shrink-0 ${
                  analysis.severity === 'Severe' ? 'bg-red-500' : 'bg-blue-500'
                }`}>
                  {analysis.severity === 'Severe' ? <AlertCircle className="text-white" size={32} /> : <Video className="text-white" size={32} />}
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`text-xs font-black uppercase tracking-widest ${
                      analysis.severity === 'Severe' ? 'text-red-600' : 'text-blue-600'
                    }`}>
                      {analysis.severity} Condition Detected
                    </span>
                  </div>
                  <h4 className="text-3xl font-serif font-bold text-gray-900">{analysis.doctorType}</h4>
                  <p className="text-[#5A5A40] italic mt-1">{analysis.explanation}</p>
                </div>
              </div>
              <button 
                onClick={() => {
                  setAnalysis(null);
                  setHospitals([]);
                }}
                className="px-6 py-3 bg-white rounded-full text-sm font-bold shadow-sm hover:bg-gray-50 transition-colors"
              >
                Re-analyze
              </button>
            </div>

            {analysis.severity === 'Severe' ? (
              <div className="space-y-6">
                <div className="flex items-center gap-2 text-[#1a1a1a] font-bold">
                  <MapPin size={20} className="text-red-500" />
                  Nearby Recommended Hospitals
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {loadingHospitals ? (
                    <div className="col-span-full py-12 flex flex-col items-center gap-4">
                      <Loader2 className="animate-spin text-red-500" size={40} />
                      <p className="italic text-red-600 font-medium">Locating nearest emergency facilities...</p>
                    </div>
                  ) : (
                    hospitals.map((h, i) => (
                      <div key={i} className="p-8 bg-[#f5f2ed] rounded-[32px] border border-black/5 flex flex-col justify-between hover:border-red-200 transition-all group">
                        <div>
                          <h4 className="font-serif font-bold text-xl mb-2 group-hover:text-red-600 transition-colors">{h.name}</h4>
                          <p className="text-sm text-[#5A5A40] mb-6 line-clamp-2">{h.address}</p>
                        </div>
                        {booked === h.name ? (
                          <div className="flex items-center gap-2 text-green-600 font-bold py-4 px-6 bg-green-50 rounded-full justify-center">
                            <CheckCircle size={20} />
                            Appointment Confirmed
                          </div>
                        ) : (
                          <button 
                            onClick={() => handleBook(h.name, h.address)}
                            disabled={!!booking}
                            className="w-full bg-red-500 text-white py-4 rounded-full font-bold hover:bg-red-600 transition-all flex items-center justify-center gap-2 disabled:opacity-50 shadow-lg shadow-red-500/20"
                          >
                            {booking === h.name ? <Loader2 className="animate-spin" size={20} /> : <MapPin size={20} />}
                            Visit Hospital
                          </button>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="flex items-center gap-2 text-[#1a1a1a] font-bold">
                  <Video size={20} className="text-blue-500" />
                  Available Online Consultations
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {RANDOM_DOCTORS.slice(0, 4).map((doc, i) => (
                    <div key={i} className="p-8 bg-[#f5f2ed] rounded-[32px] border border-black/5 flex flex-col justify-between hover:border-blue-200 transition-all group">
                      <div className="flex items-center gap-4 mb-6">
                        <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center border border-black/5">
                          <UserIcon size={32} className="text-blue-500" />
                        </div>
                        <div>
                          <h4 className="font-serif font-bold text-xl group-hover:text-blue-600 transition-colors">{doc}</h4>
                          <p className="text-xs font-black uppercase tracking-widest text-blue-600">{analysis.doctorType}</p>
                        </div>
                      </div>
                      {booked === doc ? (
                        <div className="flex items-center gap-2 text-green-600 font-bold py-4 px-6 bg-green-50 rounded-full justify-center">
                          <CheckCircle size={20} />
                          Call Scheduled
                        </div>
                      ) : (
                        <button 
                          onClick={() => handleBook(doc, "Online Video Consultation")}
                          disabled={!!booking}
                          className="w-full bg-blue-500 text-white py-4 rounded-full font-bold hover:bg-blue-600 transition-all flex items-center justify-center gap-2 disabled:opacity-50 shadow-lg shadow-blue-500/20"
                        >
                          {booking === doc ? <Loader2 className="animate-spin" size={20} /> : <Phone size={20} />}
                          Book Online Call
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
}

function UserIcon({ size, className }: { size: number, className?: string }) {
  return (
    <svg 
      width={size} 
      height={size} 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
    >
      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}
