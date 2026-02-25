import React, { useState, useEffect } from 'react';
import { 
  X, Briefcase, Sparkles, Target, 
  ChevronRight, CheckCircle2 
} from 'lucide-react';

const GettingStartedModal = ({ onComplete }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [step, setStep] = useState(1);

  useEffect(() => {
    const hasSeenGuide = localStorage.getItem('hasSeenJobSyncGuide');
    if (!hasSeenGuide) {
      setIsOpen(true);
    } else {
      // If guide is already seen in the past, notify parent immediately
      if (onComplete) onComplete();
    }
  }, []);

  const closeModal = () => {
    localStorage.setItem('hasSeenJobSyncGuide', 'true');
    setIsOpen(false);
    // Notify parent that guide is finished, so Tour can start
    if (onComplete) onComplete();
  };

  if (!isOpen) return null;

  const steps = [
    {
      title: "Track Your Pipeline",
      description: "Click '+ New Job' to add applications. Organize them by status—from 'Wishlist' to 'Offer Received'.",
      icon: <Briefcase className="text-indigo-600" size={24} />,
      color: "bg-indigo-50"
    },
    {
      title: "Master the Interview",
      description: "Use the 'Interview Prep' button on any job to store technical notes and STAR-method responses.",
      icon: <Sparkles className="text-violet-600" size={24} />,
      color: "bg-violet-50"
    },
    {
      title: "Stay Detailed",
      description: "Store recruiter contacts, specific resumes used, and interview timelines all in one place.",
      icon: <Target className="text-emerald-600" size={24} />,
      color: "bg-emerald-50"
    }
  ];

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in duration-300">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-2">
              <div className="bg-gray-600 p-1.5 rounded-lg">
                <Briefcase size={18} className="text-white" />
              </div>
              <h2 className="text-xl font-bold text-slate-800">Welcome to <span className='text-amber-400 '>job</span>Track</h2>
            </div>
            <button onClick={closeModal} className="text-slate-400 hover:text-slate-600 transition-colors">
              <X size={20} />
            </button>
          </div>

          <div className="space-y-6">
            {steps.map((s, idx) => (
              <div key={idx} className={`flex gap-4 p-4 rounded-xl transition-all ${step === idx + 1 ? 'ring-2 ring-gray-700 bg-white shadow-md' : 'opacity-50'}`}>
                <div className={`w-12 h-12 rounded-lg ${s.color} flex items-center justify-center shrink-0`}>
                  {s.icon}
                </div>
                <div>
                  <h3 className="font-bold text-slate-900">{s.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{s.description}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 flex items-center justify-between">
            <div className="flex gap-1">
              {[1, 2, 3].map(i => (
                <div key={i} className={`h-1.5 rounded-full transition-all ${step === i ? 'w-6 bg-gray-700' : 'w-2 bg-slate-200'}`} />
              ))}
            </div>
            <button 
              onClick={step < 3 ? () => setStep(step + 1) : closeModal}
              className="bg-slate-900 hover:bg-slate-800 text-white px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 transition-all active:scale-95"
            >
              {step < 3 ? 'Next' : 'Get Started'}
              {step < 3 ? <ChevronRight size={18} /> : <CheckCircle2 size={18} />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GettingStartedModal;