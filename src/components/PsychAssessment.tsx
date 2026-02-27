import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Brain, ArrowRight, Loader2, Wind, AlertTriangle, CheckCircle2 } from "lucide-react";
import { getPsychQuestions, analyzeMoodAndSuggestAction } from "../services/gemini";
import { api } from "../services/api";

interface PsychAssessmentProps {
  onComplete: (mood: string, action?: string) => void;
}

interface Question {
  question: string;
  options: string[];
}

export default function PsychAssessment({ onComplete }: PsychAssessmentProps) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [assessmentResult, setAssessmentResult] = useState<{ mood: string, action: string, explanation: string } | null>(null);
  const [showExercise, setShowExercise] = useState(false);
  const [timeLeft, setTimeLeft] = useState(180); // 3 minutes
  const [breathState, setBreathState] = useState<'In' | 'Out'>('In');

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (showExercise && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft(prev => prev - 1);
        if (timeLeft % 4 === 0) {
          setBreathState(prev => prev === 'In' ? 'Out' : 'In');
        }
      }, 1000);
    } else if (timeLeft === 0) {
      onComplete(assessmentResult?.mood || "Calm");
    }
    return () => clearInterval(timer);
  }, [showExercise, timeLeft]);

  useEffect(() => {
    async function load() {
      try {
        const q = await getPsychQuestions();
        setQuestions(q);
      } catch (e) {
        setQuestions([
          { question: "How have you been feeling lately?", options: ["Great", "Okay", "Stressed", "Very Low"] },
          { question: "How is your sleep pattern?", options: ["Normal", "Interrupted", "Hard to sleep", "Sleeping too much"] },
          { question: "How are your energy levels?", options: ["High", "Moderate", "Low", "None"] }
        ]);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const handleOptionSelect = async (option: string) => {
    const newAnswers = [...answers, option];
    setAnswers(newAnswers);
    
    if (currentStep < questions.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      setAnalyzing(true);
      try {
        const result = await analyzeMoodAndSuggestAction(newAnswers);
        setAssessmentResult(result);
        if (result.action === 'PSYCHIATRIST') {
          await api.notifyEmergency(result.mood, result.explanation);
        }
      } catch (e) {
        onComplete("Balanced");
      } finally {
        setAnalyzing(false);
      }
    }
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[100] flex items-center justify-center p-4">
        <div className="text-center">
          <Loader2 className="animate-spin mx-auto mb-4 text-white" size={48} />
          <p className="text-white font-serif italic text-xl">Initializing Mind Scan...</p>
        </div>
      </div>
    );
  }

  if (showExercise) {
    return (
      <div className="fixed inset-0 bg-[#5A5A40] z-[100] flex items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center text-white max-w-md"
        >
          <Wind size={80} className="mx-auto mb-8 animate-pulse" />
          <h2 className="text-4xl font-serif mb-4">Breathing Exercise</h2>
          <p className="text-xl opacity-80 mb-4 italic">"Focus on your breath. Let the stress melt away."</p>
          <div className="text-6xl font-serif font-bold mb-8 h-20 flex items-center justify-center">
            {breathState === 'In' ? 'Breathe In' : 'Breathe Out'}
          </div>
          <motion.div 
            animate={{ scale: breathState === 'In' ? 1.5 : 1 }}
            transition={{ duration: 4, ease: "easeInOut" }}
            className="w-32 h-32 border-4 border-white/20 rounded-full mx-auto mb-12 flex items-center justify-center"
          >
            <div className="w-16 h-16 bg-white/40 rounded-full" />
          </motion.div>
          <div className="text-2xl font-mono opacity-60">
            {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')} remaining
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/90 backdrop-blur-xl z-[100] flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-[40px] shadow-2xl max-w-2xl w-full overflow-hidden"
      >
        {!assessmentResult ? (
          <>
            <div className="bg-gradient-to-br from-[#5A5A40] to-[#3a3a2a] p-10 text-white relative overflow-hidden">
              <Brain className="absolute -right-4 -bottom-4 opacity-10" size={160} />
              <div className="relative z-10">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                    <Brain size={20} />
                  </div>
                  <span className="text-xs font-black uppercase tracking-[0.2em] opacity-70">Neural Assessment</span>
                </div>
                <h2 className="text-4xl font-serif font-bold mb-2">Daily Check-in</h2>
                <p className="text-white/60 italic">Step {currentStep + 1} of {questions.length}</p>
              </div>
            </div>

            <div className="p-10">
              <AnimatePresence mode="wait">
                {analyzing ? (
                  <motion.div
                    key="analyzing"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="py-12 text-center"
                  >
                    <Loader2 className="animate-spin mx-auto mb-6 text-[#5A5A40]" size={64} />
                    <h3 className="text-3xl font-serif font-bold mb-2">Analyzing Patterns</h3>
                    <p className="text-[#5A5A40] italic text-lg">Decoding your emotional signature...</p>
                  </motion.div>
                ) : (
                  <motion.div
                    key={currentStep}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-8"
                  >
                    <p className="text-2xl font-serif text-[#1a1a1a] leading-tight">{questions[currentStep].question}</p>
                    <div className="grid grid-cols-1 gap-4">
                      {questions[currentStep].options.map((option, i) => (
                        <button
                          key={i}
                          onClick={() => handleOptionSelect(option)}
                          className="w-full p-6 text-left bg-[#f5f2ed] rounded-3xl border border-black/5 hover:border-[#5A5A40] hover:bg-white transition-all group flex justify-between items-center"
                        >
                          <span className="font-bold text-lg text-[#1a1a1a]/70 group-hover:text-[#1a1a1a]">{option}</span>
                          <ArrowRight size={20} className="opacity-0 group-hover:opacity-100 transition-opacity text-[#5A5A40]" />
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </>
        ) : (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="p-12 text-center"
          >
            {assessmentResult.action === 'PSYCHIATRIST' ? (
              <div className="space-y-8">
                <div className="w-24 h-24 bg-red-100 rounded-full flex items-center justify-center mx-auto text-red-500">
                  <AlertTriangle size={48} />
                </div>
                <div>
                  <h3 className="text-4xl font-serif font-bold text-red-600 mb-4">We're here for you</h3>
                  <p className="text-xl text-[#1a1a1a]/70 italic mb-8 leading-relaxed">
                    {assessmentResult.explanation}
                  </p>
                  <div className="bg-red-50 p-8 rounded-[32px] border border-red-100 mb-10">
                    <p className="font-bold text-red-900 mb-2 uppercase tracking-widest text-xs">Recommended Action</p>
                    <p className="text-lg text-red-800">Please consult with a psychiatrist immediately. We can help you book an urgent appointment.</p>
                  </div>
                  <button 
                    onClick={() => onComplete(assessmentResult.mood, assessmentResult.action)}
                    className="w-full bg-red-500 text-white py-5 rounded-full font-bold text-xl hover:bg-red-600 transition-all shadow-xl shadow-red-500/20"
                  >
                    Book Urgent Consultation
                  </button>
                </div>
              </div>
            ) : assessmentResult.action === 'EXERCISE' ? (
              <div className="space-y-8">
                <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center mx-auto text-blue-500">
                  <Wind size={48} />
                </div>
                <div>
                  <h3 className="text-4xl font-serif font-bold text-blue-600 mb-4">Mindful Reset</h3>
                  <p className="text-xl text-[#1a1a1a]/70 italic mb-8 leading-relaxed">
                    {assessmentResult.explanation}
                  </p>
                  <button 
                    onClick={() => setShowExercise(true)}
                    className="w-full bg-blue-500 text-white py-5 rounded-full font-bold text-xl hover:bg-blue-600 transition-all shadow-xl shadow-blue-500/20"
                  >
                    Start Breathing Exercise
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-8">
                <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto text-green-500">
                  <CheckCircle2 size={48} />
                </div>
                <div>
                  <h3 className="text-4xl font-serif font-bold text-green-600 mb-4">You're doing great</h3>
                  <p className="text-xl text-[#1a1a1a]/70 italic mb-12 leading-relaxed">
                    {assessmentResult.explanation}
                  </p>
                  <button 
                    onClick={() => onComplete(assessmentResult.mood, assessmentResult.action)}
                    className="w-full bg-[#5A5A40] text-white py-5 rounded-full font-bold text-xl hover:bg-[#4a4a35] transition-all shadow-xl shadow-[#5A5A40]/20"
                  >
                    Enter Dashboard
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
