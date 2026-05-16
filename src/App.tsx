import React, { useState, useEffect, ReactNode, FC } from 'react';
import { 
  Calendar, 
  Clock, 
  RotateCcw, 
  ChevronDown, 
  Check, 
  Copy, 
  Info, 
  ArrowRight,
  ShieldCheck,
  Award,
  Zap,
  Smartphone,
  FileText,
  Gift
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- Interface Definitions ---
interface AgeResult {
  years: number;
  months: number;
  days: number;
  totalDays: number;
  totalWeeks: number;
  totalMonths: number;
  totalHours: number;
  nextBirthday: Date;
  daysToNextBirthday: number;
}



export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [dobDay, setDobDay] = useState('');
  const [dobMonth, setDobMonth] = useState('');
  const [dobYear, setDobYear] = useState('');
  
  const now = new Date();
  const [atDay, setAtDay] = useState(now.getDate().toString());
  const [atMonth, setAtMonth] = useState((now.getMonth() + 1).toString());
  const [atYear, setAtYear] = useState(now.getFullYear().toString());

  const [result, setResult] = useState<AgeResult | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [currentPage, setCurrentPage] = useState<'calculator' | 'privacy' | 'terms' | 'contact'>('calculator');

  const navigateTo = (page: 'calculator' | 'privacy' | 'terms' | 'contact') => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    setCurrentPage(page);
  };

  const months = [
    "January", "February", "March", "April", "May", "June", 
    "July", "August", "September", "October", "November", "December"
  ];

  const calculateAge = () => {
    if (!dobDay || !dobMonth || !dobYear || !atDay || !atMonth || !atYear) {
      alert("Please fill in all birth fields.");
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      const birthDate = new Date(parseInt(dobYear), parseInt(dobMonth) - 1, parseInt(dobDay));
      const targetDate = new Date(parseInt(atYear), parseInt(atMonth) - 1, parseInt(atDay));

      if (birthDate > targetDate) {
        alert("Birth date cannot be in the future!");
        setIsLoading(false);
        return;
      }

      let y = targetDate.getFullYear() - birthDate.getFullYear();
      let m = targetDate.getMonth() - birthDate.getMonth();
      let d = targetDate.getDate() - birthDate.getDate();

      if (d < 0) {
        m -= 1;
        const prevMonth = new Date(targetDate.getFullYear(), targetDate.getMonth(), 0);
        d += prevMonth.getDate();
      }
      if (m < 0) {
        y -= 1;
        m += 12;
      }

      // Next Birthday
      let nextBday = new Date(targetDate.getFullYear(), birthDate.getMonth(), birthDate.getDate());
      if (nextBday < targetDate) {
        nextBday.setFullYear(targetDate.getFullYear() + 1);
      }
      const diffTime = nextBday.getTime() - targetDate.getTime();
      const daysToNext = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      // Extra Stats
      const totalDays = Math.floor((targetDate.getTime() - birthDate.getTime()) / (1000 * 60 * 60 * 24));
      
      const newResult: AgeResult = {
        years: y,
        months: m,
        days: d,
        totalDays,
        totalWeeks: Math.floor(totalDays / 7),
        totalMonths: y * 12 + m,
        totalHours: totalDays * 24,
        nextBirthday: nextBday,
        daysToNextBirthday: daysToNext === 365 || daysToNext === 366 ? 0 : daysToNext
      };

      setResult(newResult);
      


      setIsLoading(false);
      window.scrollTo({ top: 400, behavior: 'smooth' });
    }, 600);
  };

  const resetCalculator = () => {
    setDobDay('');
    setDobMonth('');
    setDobYear('');
    setResult(null);
  };

  const copyResult = () => {
    if (!result) return;
    const text = `Age Report from -FreeAgeCalculator by JAZ\nAge: ${result.years}Y ${result.months}M ${result.days}D\nNext Birthday: ${result.daysToNextBirthday} days left.\nCalculated At: ${atDay}/${atMonth}/${atYear}`;

    const doSucceed = () => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    };

    // Modern clipboard API (works on HTTPS / most desktop browsers)
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(doSucceed).catch(() => fallbackCopy(text, doSucceed));
    } else {
      fallbackCopy(text, doSucceed);
    }
  };

  const fallbackCopy = (text: string, onSuccess: () => void) => {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.cssText = 'position:fixed;top:-9999px;left:-9999px;opacity:0;';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    // For iOS Safari — select the entire text range
    textarea.setSelectionRange(0, text.length);
    try {
      document.execCommand('copy');
      onSuccess();
    } catch (_) {
      // silently fail
    }
    document.body.removeChild(textarea);
  };

  const renderContent = () => {
    switch (currentPage) {
      case 'privacy': return <PrivacyPolicy onBack={() => navigateTo('calculator')} />;
      case 'terms': return <TermsOfService onBack={() => navigateTo('calculator')} />;
      case 'contact': return <ContactUs onBack={() => navigateTo('calculator')} />;
      default:
        return (
          <>
            {/* Calculator Card */}
            <section className="bg-white rounded-2xl shadow-xl shadow-stone-200/60 overflow-hidden border border-[#E7E5E4] mb-8">
              <div className="p-6 sm:p-8 bg-[#0F766E] flex justify-between items-center">
                <h2 className="text-xl font-semibold text-white flex items-center gap-2 uppercase tracking-wide">
                  <Calendar className="w-5 h-5 text-teal-200" /> Calculate Age Now
                </h2>
                <button 
                  onClick={resetCalculator}
                  className="px-3 py-1.5 bg-white/10 hover:bg-white/20 rounded-lg transition-all text-white flex items-center gap-1.5 border border-white/10"
                  title="Reset Calculator"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-red-400" />
                  <span className="text-[10px] font-black uppercase tracking-widest">Reset</span>
                </button>
              </div>

              <div className="p-6 sm:p-10 space-y-12">
                <div className="grid gap-8 sm:grid-cols-2">
                  {/* Date of Birth Section */}
                  <div className="space-y-4">
                    <label className="text-sm font-bold text-[#1C1917] block flex items-center gap-2 uppercase tracking-tighter">
                      Date of Birth (DOB) <span className="text-red-500">*</span>
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      <div className="space-y-1">
                        <span className="text-[10px] uppercase font-bold text-stone-400">Day</span>
                        <div className="relative">
                          <select
                            value={dobDay}
                            onChange={(e) => setDobDay(e.target.value)}
                            className="w-full pl-3 pr-8 py-3 bg-stone-50 border border-[#E7E5E4] rounded-lg focus:ring-2 focus:ring-[#14B8A6] outline-none appearance-none cursor-pointer font-bold"
                          >
                            <option value="">DD</option>
                            {Array.from({ length: 31 }, (_, i) => i + 1).map(d => (
                              <option key={d} value={d.toString()}>{d}</option>
                            ))}
                          </select>
                          <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400 pointer-events-none" />
                        </div>
                      </div>
                      <div className="space-y-1 col-span-1">
                        <span className="text-[10px] uppercase font-bold text-stone-400">Month</span>
                        <div className="relative">
                          <select
                            value={dobMonth}
                            onChange={(e) => setDobMonth(e.target.value)}
                            className="w-full pl-3 pr-8 py-3 bg-stone-50 border border-[#E7E5E4] rounded-lg focus:ring-2 focus:ring-[#14B8A6] outline-none appearance-none cursor-pointer font-bold"
                          >
                            <option value="">MM</option>
                            {months.map((m, i) => (
                              <option key={i} value={(i + 1).toString()}>{m.substring(0, 3)}</option>
                            ))}
                          </select>
                          <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400 pointer-events-none" />
                        </div>
                      </div>
                      <div className="space-y-1">
                        <span className="text-[10px] uppercase font-bold text-stone-400">Year</span>
                        <input
                          type="number"
                          placeholder="YYYY"
                          value={dobYear}
                          onChange={(e) => setDobYear(e.target.value)}
                          className="w-full px-3 py-3 bg-stone-50 border border-[#E7E5E4] rounded-lg focus:ring-2 focus:ring-[#14B8A6] outline-none hover:border-teal-300 transition-colors font-bold"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Age At Date Section */}
                  <div className="space-y-4">
                    <label className="text-sm font-bold text-[#1C1917] block flex items-center gap-2 uppercase tracking-tighter">
                      Age at Date
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      <div className="space-y-1">
                        <span className="text-[10px] uppercase font-bold text-stone-400">Day</span>
                        <div className="relative">
                          <select
                            value={atDay}
                            onChange={(e) => setAtDay(e.target.value)}
                            className="w-full pl-3 pr-8 py-3 bg-stone-50 border border-[#E7E5E4] rounded-lg focus:ring-2 focus:ring-[#14B8A6] outline-none appearance-none cursor-pointer font-bold"
                          >
                            <option value="">DD</option>
                            {Array.from({ length: 31 }, (_, i) => i + 1).map(d => (
                              <option key={d} value={d.toString()}>{d}</option>
                            ))}
                          </select>
                          <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400 pointer-events-none" />
                        </div>
                      </div>
                      <div className="space-y-1">
                        <span className="text-[10px] uppercase font-bold text-stone-400">Month</span>
                        <div className="relative">
                          <select
                            value={atMonth}
                            onChange={(e) => setAtMonth(e.target.value)}
                            className="w-full pl-3 pr-8 py-3 bg-stone-50 border border-[#E7E5E4] rounded-lg focus:ring-2 focus:ring-[#14B8A6] outline-none appearance-none cursor-pointer font-bold"
                          >
                            <option value="">MM</option>
                            {months.map((m, i) => (
                              <option key={i} value={(i + 1).toString()}>{m.substring(0, 3)}</option>
                            ))}
                          </select>
                          <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400 pointer-events-none" />
                        </div>
                      </div>
                      <div className="space-y-1">
                        <span className="text-[10px] uppercase font-bold text-stone-400">Year</span>
                        <input
                          type="number"
                          placeholder="YYYY"
                          value={atYear}
                          onChange={(e) => setAtYear(e.target.value)}
                          className="w-full px-3 py-3 bg-stone-50 border border-[#E7E5E4] rounded-lg focus:ring-2 focus:ring-[#14B8A6] outline-none hover:border-teal-300 transition-all font-bold"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-6 pt-4">
                  <motion.button
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={calculateAge}
                    disabled={isLoading}
                    className="w-full py-4 px-6 bg-[#0F766E] hover:bg-[#14B8A6] text-white font-bold rounded-xl shadow-lg shadow-teal-200 transition-all flex items-center justify-center gap-2 text-lg sticky bottom-4 sm:relative sm:bottom-0 z-10 disabled:opacity-70 disabled:cursor-not-allowed uppercase"
                  >
                    {isLoading ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                        Processing Precision...
                      </>
                    ) : (
                      <>
                        Calculate Exact Age <ArrowRight className="w-5 h-5 text-teal-200" />
                      </>
                    )}
                  </motion.button>


                </div>

                <AnimatePresence>
                {result && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="mt-12 space-y-12"
                  >
                    <div className="text-center mb-6">
                      <h2 className="text-2xl font-black text-[#1C1917] uppercase tracking-tighter">Your Detailed Age Results</h2>
                      <div className="h-1 w-20 bg-[#0F766E] mx-auto mt-2 rounded-full"></div>
                    </div>

                    {/* Main Result Card */}
                    <div className="bg-white rounded-2xl shadow-2xl border border-stone-100 overflow-hidden">
                      <div className="p-5 bg-[#1C1917] text-white flex justify-between items-center">
                        <div className="flex items-center gap-2">
                          <Clock className="w-5 h-5 text-teal-400" />
                          <span className="font-bold uppercase tracking-wider text-xs">Official Age Summary</span>
                        </div>
                        <button
                          onClick={copyResult}
                          className="flex items-center gap-2 px-3 py-1.5 bg-stone-800 hover:bg-stone-700 rounded-md transition-colors text-xs font-bold border border-stone-700"
                        >
                          {copied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                          {copied ? 'Copied!' : 'Copy Result'}
                        </button>
                      </div>
                      
                      <div className="p-8">
                        <div className="grid gap-6 sm:grid-cols-3 mb-10">
                          <CountUpItem label="Years" value={result.years} colorClass="text-[#0F766E]" bgColorClass="bg-teal-50" borderColorClass="border-teal-100" />
                          <CountUpItem label="Months" value={result.months} colorClass="text-[#0F766E]" bgColorClass="bg-teal-50" borderColorClass="border-teal-100" />
                          <CountUpItem label="Days" value={result.days} colorClass="text-[#0F766E]" bgColorClass="bg-teal-50" borderColorClass="border-teal-100" />
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                          <ResultItem label="Total Months" value={`${result.totalMonths} Months`} />
                          <ResultItem label="Total Weeks" value={`${result.totalWeeks} Weeks`} />
                          <ResultItem label="Total Days" value={`${result.totalDays} Days`} />
                          <ResultItem label="Total Hours" value={`${result.totalHours.toLocaleString()} Hours`} />
                        </div>
                      </div>
                    </div>



                    {/* Next Birthday Card */}
                    <div className="bg-[#0F766E] rounded-3xl shadow-xl p-8 text-white relative overflow-hidden group">
                      <div className="absolute top-0 right-0 p-8 text-white/5 group-hover:scale-110 transition-transform duration-500">
                         <Gift className="w-32 h-32 rotate-12" />
                      </div>
                      <div className="relative z-10 flex flex-col sm:flex-row items-center gap-8">
                        <div className="bg-white/10 p-5 rounded-2xl backdrop-blur-md border border-white/20 shadow-inner">
                          <Gift className="w-10 h-10 text-teal-200" />
                        </div>
                        <div className="flex-1 text-center sm:text-left space-y-1">
                          <h3 className="text-xl font-black uppercase tracking-tight">Next Birthday Anniversary</h3>
                          <p className="text-stone-100 font-bold">Coming up on <span className="font-bold text-white underline underline-offset-4 decoration-white/40">{result.nextBirthday.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</span></p>
                        </div>
                        <div className="text-center sm:text-right bg-white/5 px-6 py-4 rounded-xl border border-white/10 backdrop-blur-sm">
                          <div className="text-4xl font-black tabular-nums text-white">{result.daysToNextBirthday}</div>
                          <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-stone-300 mt-1">Days Remaining</div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
                </AnimatePresence>
              </div>
            </section>

            <div className="mt-20 space-y-16">
              {/* FAQ Section */}
              <section id="faq" className="space-y-8">
                <h2 className="text-3xl font-black text-center text-[#1C1917] uppercase tracking-tighter">Your Questions Answered</h2>
                <div className="grid gap-4 max-w-3xl mx-auto">
                  <AccordionItem 
                    question="How accurate is the Exam Eligibility checker?" 
                    answer="It uses standard mathematics used by recruitment boards like SSC, UPSC, and IBPS based on your age at the calculated date. However, always refer to the official notification for cutoff dates." 
                  />
                  <AccordionItem 
                    question="Does this tool calculate for leap years?" 
                    answer="Yes, our logic accounts for leap years and different month lengths automatically to provide down-to-the-day accuracy." 
                  />
                  <AccordionItem 
                    question="Is my data safe?" 
                    answer="Absolutely. JobsAlertZone doesn't store any input data. All calculations happen in your browser securely." 
                  />
                </div>
              </section>



              {/* Informational Text */}
              <div className="prose prose-slate max-w-none grid gap-12 lg:grid-cols-2">
                <article className="space-y-4">
                  <div className="flex items-center gap-2 text-[#1C1917] mb-2">
                    <Info className="w-6 h-6 text-[#0F766E]" />
                    <h3 className="m-0 text-xl font-black text-[#1C1917] uppercase tracking-wide">JobsAlertZone Crafts</h3>
                  </div>
                  <p className="text-[#475569] leading-relaxed text-lg font-medium">
                    Our team built this upgraded tool specifically for the millions of students preparing for Sarkari Naukri. Precision matters when your career is at stake. This tool calculates not just your age, but your potential to join the Indian workforce.
                  </p>
                </article>

                <article className="space-y-4">
                  <div className="flex items-center gap-2 text-[#1C1917] mb-2">
                    <FileText className="w-6 h-6 text-[#0F766E]" />
                    <h3 className="m-0 text-xl font-black text-[#1C1917] uppercase tracking-wide">Calculator Guide</h3>
                  </div>
                  <ol className="list-decimal list-inside space-y-4 text-[#475569] text-lg font-medium">
                    <li><span className="text-[#1C1917]">Birth Info:</span> Select Day/Month and Enter Year.</li>
                    <li><span className="text-[#1C1917]">Reference:</span> Select the target eligibility date.</li>
                    <li><span className="text-[#1C1917]">Results:</span> Instantly view detailed age and eligibility badges.</li>
                    <li><span className="text-[#1C1917]">Management:</span> Reset or Copy results as needed.</li>
                  </ol>
                </article>
              </div>
            </div>
          </>
        );
    }
  };

  return (
    <>
      <AnimatePresence>
        {showSplash && <SplashScreen onComplete={() => setShowSplash(false)} />}
      </AnimatePresence>
      <div className="min-h-screen flex flex-col bg-[#FAFAF9] font-sans text-[#1C1917] selection:bg-teal-100">
      {/* Header Section */}
      <header className="bg-white border-b border-[#E7E5E4] cursor-pointer shadow-sm sticky top-0 z-50 transition-all" onClick={() => navigateTo('calculator')}>
        <div className="max-w-4xl mx-auto px-4 py-6 text-center sm:py-8">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-center gap-3"
          >
            <div className="hidden sm:flex bg-[#0F766E] p-2.5 rounded-xl text-white shadow-lg">
              <Calendar className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-black tracking-tighter text-[#1C1917] sm:text-3xl lg:text-4xl uppercase">
              Free <span className="text-[#14B8A6]">Age Calculator</span>
            </h1>
          </motion.div>
        </div>
      </header>

      <main className="flex-grow max-w-4xl mx-auto px-4 py-8 relative w-full">
        {renderContent()}
      </main>

      {/* Footer */}
      <footer className="bg-[#1C1917] text-stone-100 mt-12 border-t border-[#E7E5E4]">
        <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-8">
          <div className="space-y-4">
            <div className="space-y-2">
              <p className="text-xl font-black tracking-tight cursor-pointer hover:text-teal-400 transition-colors uppercase" onClick={() => navigateTo('calculator')}>
                FREE <span className="text-[#14B8A6]">AGE CALCULATOR</span>
              </p>
              <div className="h-1 w-12 bg-[#0F766E] mx-auto rounded-full"></div>
            </div>
            <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#475569]">
              POWERED BY <a href="https://jobsalertzone.in" target="_blank" rel="noopener noreferrer" className="text-[#14B8A6] hover:underline">JobsAlertZone</a>
            </p>
          </div>
          
          <p className="text-stone-400 text-sm max-w-xl mx-auto leading-relaxed">
            Crafted for accuracy. We provide accessible, 
            high-speed, and reliable tools for every student across India. 
            Join thousands of successful aspirants today.
          </p>

          <div className="flex justify-center gap-8 pt-4 flex-wrap text-sm font-bold uppercase tracking-widest text-[#475569]">
            <button onClick={() => navigateTo('privacy')} className="hover:text-teal-400 hover:scale-105 transition-all">Privacy</button>
            <button onClick={() => navigateTo('terms')} className="hover:text-teal-400 hover:scale-105 transition-all">Terms</button>
            <button onClick={() => navigateTo('contact')} className="hover:text-teal-400 hover:scale-105 transition-all">Contact</button>
          </div>

            </div>
      </footer>
    </div>
    </>
  );
}

// --- Splash Screen ---

function SplashScreen({ onComplete }: { onComplete: () => void }) {
  const pages = [
    { date: 14, day: 'Thu', dayIndex: 4 },
    { date: 15, day: 'Fri', dayIndex: 5 },
    { date: 16, day: 'Sat', dayIndex: 6 },
    { date: 17, day: 'Sun', dayIndex: 0 },
  ];
  const [pageIndex, setPageIndex] = useState(0);
  const [showBrand, setShowBrand] = useState(false);

  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];
    timers.push(setTimeout(() => setPageIndex(1), 380));
    timers.push(setTimeout(() => setPageIndex(2), 710));
    timers.push(setTimeout(() => setPageIndex(3), 1040));
    timers.push(setTimeout(() => setShowBrand(true), 1200));
    timers.push(setTimeout(onComplete, 2300));
    return () => timers.forEach(clearTimeout);
  }, []);

  const dayLabels = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  const current = pages[pageIndex];
  const isToday = pageIndex === pages.length - 1;

  return (
    <motion.div
      className="fixed inset-0 z-[100] bg-[#FAFAF9] flex flex-col items-center justify-center gap-10"
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.45, ease: 'easeInOut' }}
    >
      {/* Calendar Card */}
      <motion.div
        initial={{ opacity: 0, y: 40, rotate: -5, scale: 0.8 }}
        animate={{ opacity: 1, y: 0, rotate: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.34, 1.4, 0.64, 1] }}
        className="relative"
      >
        {/* Glow behind card */}
        <motion.div
          className="absolute inset-0 rounded-3xl bg-teal-400/20 blur-2xl"
          animate={{ scale: [1, 1.08, 1], opacity: [0.5, 0.8, 0.5] }}
          transition={{ repeat: Infinity, duration: 2.5, ease: 'easeInOut' }}
        />

        <div className="relative w-44 bg-white rounded-3xl shadow-2xl shadow-teal-100/60 border border-stone-100 overflow-hidden">
          {/* Binding rings */}
          <div className="absolute top-0 left-0 right-0 flex justify-around px-10 z-10">
            <div className="w-3.5 h-6 bg-white border-2 border-stone-200 rounded-b-full shadow-sm" />
            <div className="w-3.5 h-6 bg-white border-2 border-stone-200 rounded-b-full shadow-sm" />
          </div>

          {/* Header */}
          <div className="bg-[#0F766E] pt-4 pb-3 text-center">
            <p className="text-teal-300 text-[9px] font-black uppercase tracking-[0.4em]">2026</p>
            <p className="text-white text-base font-black uppercase tracking-widest">May</p>
          </div>

          {/* Date flip area */}
          <div className="h-32 flex flex-col items-center justify-center relative overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.div
                key={pageIndex}
                initial={{ y: 50, opacity: 0, rotate: -2 }}
                animate={{ y: 0, opacity: 1, rotate: 0 }}
                exit={{ y: -50, opacity: 0, rotate: 2 }}
                transition={{ duration: 0.22, ease: [0.4, 0, 0.2, 1] }}
                className="absolute flex flex-col items-center gap-1"
              >
                <span className={`text-7xl font-black tabular-nums leading-none ${
                  isToday ? 'text-[#0F766E]' : 'text-[#1C1917]'
                }`}>
                  {current.date}
                </span>
                <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-stone-400">
                  {current.day}
                </span>
              </motion.div>
            </AnimatePresence>

            {/* Pulsing ring on today */}
            {isToday && (
              <motion.div
                className="absolute w-20 h-20 rounded-full border-2 border-[#0F766E] pointer-events-none"
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: [1, 1.3, 1.6], opacity: [0.7, 0.35, 0] }}
                transition={{ duration: 0.9, repeat: 3, ease: 'easeOut' }}
              />
            )}
          </div>

          {/* Day header row */}
          <div className="flex justify-center gap-2 pb-4 px-3">
            {dayLabels.map((d, i) => (
              <span
                key={i}
                className={`text-[9px] font-black transition-colors duration-300 ${
                  i === current.dayIndex ? 'text-[#0F766E]' : 'text-stone-300'
                }`}
              >
                {d}
              </span>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Brand reveal */}
      <AnimatePresence>
        {showBrand && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            className="text-center space-y-1.5"
          >
            <p className="text-xl font-black tracking-tighter text-[#1C1917] uppercase">
              Free <span className="text-[#14B8A6]">Age Calculator</span>
            </p>
            <p className="text-[10px] font-bold uppercase tracking-[0.35em] text-stone-400">
              by JobsAlertZone
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// --- Sub Components ---

const CountUpItem: FC<{ label: string; value: number; colorClass: string; bgColorClass: string; borderColorClass: string }> = ({ label, value, colorClass, bgColorClass, borderColorClass }) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className={`${bgColorClass} p-6 rounded-3xl border-2 ${borderColorClass} text-center shadow-lg transition-transform hover:scale-105`}
  >
    <div className="text-[10px] font-black uppercase tracking-[0.2em] mb-2 opacity-60">{label}</div>
    <div className={`text-5xl font-black tabular-nums ${colorClass}`}>{value}</div>
  </motion.div>
);



function PrivacyPolicy({ onBack }: { onBack: () => void }) {
  return (
    <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="space-y-6">
      {/* Header Card */}
      <div className="bg-white rounded-2xl shadow-xl border border-[#E7E5E4] overflow-hidden">
        <div className="p-5 bg-[#0F766E] flex items-center gap-3">
          <ShieldCheck className="w-5 h-5 text-teal-200" />
          <span className="font-bold uppercase tracking-wider text-xs text-white">Privacy Policy</span>
        </div>
        <div className="p-8 sm:p-10 space-y-1">
          <button onClick={onBack} className="text-[#0F766E] font-black flex items-center gap-2 mb-6 hover:translate-x-[-4px] transition-transform uppercase tracking-widest text-xs">
            <ArrowRight className="w-4 h-4 rotate-180" /> Back to Calculator
          </button>
          <h2 className="text-3xl font-black text-[#1C1917] tracking-tighter uppercase">Privacy Policy</h2>
          <p className="text-stone-500 font-bold uppercase tracking-widest text-[10px]">Last Verified: May 2026 — JobsAlertZone India</p>
        </div>
      </div>

      {/* Sections */}
      <div className="grid gap-4">
        <div className="bg-white rounded-2xl border border-[#E7E5E4] shadow-sm p-6 sm:p-8 space-y-3">
          <div className="flex items-center gap-2 mb-1">
            <div className="h-1 w-6 bg-[#0F766E] rounded-full" />
            <h3 className="font-black text-[#1C1917] uppercase tracking-wide text-sm">1. Zero-Storage Policy</h3>
          </div>
          <p className="text-[#475569] leading-relaxed font-medium">This Age Calculator operates 100% locally on your device. We <strong className="text-[#1C1917]">never</strong> store, record, or see your Date of Birth. All calculations happen within your browser's memory using JavaScript — no data is ever sent to our servers.</p>
        </div>

        <div className="bg-white rounded-2xl border border-[#E7E5E4] shadow-sm p-6 sm:p-8 space-y-3">
          <div className="flex items-center gap-2 mb-1">
            <div className="h-1 w-6 bg-[#0F766E] rounded-full" />
            <h3 className="font-black text-[#1C1917] uppercase tracking-wide text-sm">2. Use of Cookies</h3>
          </div>
          <p className="text-[#475569] leading-relaxed font-medium">We use minimal technical cookies solely to track site performance and improve user experience. We do not use persistent tracking pixels or share your data with third parties for advertising purposes.</p>
        </div>

        <div className="bg-white rounded-2xl border border-[#E7E5E4] shadow-sm p-6 sm:p-8 space-y-3">
          <div className="flex items-center gap-2 mb-1">
            <div className="h-1 w-6 bg-[#0F766E] rounded-full" />
            <h3 className="font-black text-[#1C1917] uppercase tracking-wide text-sm">3. Contact & Concerns</h3>
          </div>
          <p className="text-[#475569] leading-relaxed font-medium">For any privacy-related queries, reach us at <a href="mailto:contact@jobsalertzone.in" className="text-[#0F766E] font-bold hover:underline">contact@jobsalertzone.in</a>. We are committed to addressing all concerns within 24 business hours.</p>
        </div>
      </div>

      <div className="bg-[#1C1917] p-5 rounded-2xl border border-stone-800 text-center">
        <p className="text-teal-400 font-bold text-sm tracking-wide uppercase">Your privacy is our priority — zero data stored, zero tracking.</p>
      </div>
    </motion.div>
  );
}

function TermsOfService({ onBack }: { onBack: () => void }) {
  return (
    <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="space-y-6">
      {/* Header Card */}
      <div className="bg-white rounded-2xl shadow-xl border border-[#E7E5E4] overflow-hidden">
        <div className="p-5 bg-[#1C1917] flex items-center gap-3">
          <FileText className="w-5 h-5 text-teal-400" />
          <span className="font-bold uppercase tracking-wider text-xs text-white">Terms of Service</span>
        </div>
        <div className="p-8 sm:p-10 space-y-1">
          <button onClick={onBack} className="text-[#0F766E] font-black flex items-center gap-2 mb-6 hover:translate-x-[-4px] transition-transform uppercase tracking-widest text-xs">
            <ArrowRight className="w-4 h-4 rotate-180" /> Back to Calculator
          </button>
          <h2 className="text-3xl font-black text-[#1C1917] tracking-tighter uppercase">Terms of Service</h2>
          <p className="text-stone-500 font-bold uppercase tracking-widest text-[10px]">Effective: May 2026 — JobsAlertZone India</p>
        </div>
      </div>

      {/* Sections */}
      <div className="grid gap-4">
        <div className="bg-white rounded-2xl border border-[#E7E5E4] shadow-sm p-6 sm:p-8 space-y-3">
          <div className="flex items-center gap-2 mb-1">
            <div className="h-1 w-6 bg-[#0F766E] rounded-full" />
            <h3 className="font-black text-[#1C1917] uppercase tracking-wide text-sm">1. Professional Disclaimer</h3>
          </div>
          <p className="text-[#475569] leading-relaxed font-medium">The JobsAlertZone Age Calculator is a utility to assist in preliminary age verification. While it uses precise mathematical logic, final eligibility is always subject to the scrutiny of the respective recruitment board (SSC, UPSC, IBPS, etc.). Always refer to the official notification for cutoff dates.</p>
        </div>

        <div className="bg-white rounded-2xl border border-[#E7E5E4] shadow-sm p-6 sm:p-8 space-y-3">
          <div className="flex items-center gap-2 mb-1">
            <div className="h-1 w-6 bg-[#0F766E] rounded-full" />
            <h3 className="font-black text-[#1C1917] uppercase tracking-wide text-sm">2. Intellectual Property</h3>
          </div>
          <p className="text-[#475569] leading-relaxed font-medium">All UI elements, design systems, and proprietary content on this platform are the intellectual property of JobsAlertZone. Reproduction or redistribution without written consent is strictly prohibited and protected under Indian IP laws.</p>
        </div>

        <div className="bg-white rounded-2xl border border-[#E7E5E4] shadow-sm p-6 sm:p-8 space-y-3">
          <div className="flex items-center gap-2 mb-1">
            <div className="h-1 w-6 bg-[#0F766E] rounded-full" />
            <h3 className="font-black text-[#1C1917] uppercase tracking-wide text-sm">3. Accuracy & Liability</h3>
          </div>
          <p className="text-[#475569] leading-relaxed font-medium">JobsAlertZone provides this tool in good faith for informational purposes only. We shall not be held liable for any decisions made based on the results produced by this calculator. Users are solely responsible for verifying eligibility with official sources.</p>
        </div>
      </div>

      <div className="bg-[#1C1917] p-5 rounded-2xl border border-stone-800 text-center">
        <p className="text-teal-400 font-bold text-sm tracking-wide uppercase">By using this tool, you agree to these terms.</p>
      </div>
    </motion.div>
  );
}

function ContactUs({ onBack }: { onBack: () => void }) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white p-8 sm:p-12 rounded-2xl shadow-xl space-y-8 border border-[#E7E5E4]">
      <button onClick={onBack} className="text-[#0F766E] font-black flex items-center gap-2 mb-4 hover:translate-x-[-4px] transition-transform uppercase tracking-widest text-sm">
        <ArrowRight className="w-4 h-4 rotate-180" /> BACK TO TOOL
      </button>
      <div className="text-center space-y-2">
        <h2 className="text-4xl font-black text-[#1C1917] tracking-tight uppercase">Support Center</h2>
        <p className="text-stone-500 font-bold uppercase tracking-widest text-xs">Aspirant Support Division</p>
      </div>
      <div className="flex justify-center">
          <div className="w-full max-w-sm p-8 bg-teal-50/50 rounded-[2rem] border border-teal-100 text-center hover:scale-[1.03] transition-transform">
            <div className="bg-[#0F766E] w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-4 text-white shadow-lg shadow-teal-200">
              <Zap className="w-6 h-6" />
            </div>
            <h4 className="font-black text-[#1C1917] mb-1 uppercase text-sm tracking-wide">Technical Help</h4>
            <p className="text-[#0F766E] font-bold text-lg">contact@jobsalertzone.in</p>
          </div>
      </div>
      <div className="bg-[#1C1917] p-6 rounded-2xl border border-stone-800 text-center shadow-inner">
          <p className="text-teal-400 font-bold text-sm tracking-wide uppercase">Response Time Guarantee: All queries addressed within 24 business hours.</p>
      </div>
    </motion.div>
  );
}

const ResultItem: FC<{ label: string; value: string }> = ({ label, value }) => {
  return (
    <div className="bg-stone-50 p-4 rounded-xl border border-stone-100 hover:bg-white hover:border-teal-200 transition-all shadow-sm">
      <div className="text-[10px] font-black text-stone-400 uppercase tracking-[0.2em] mb-1">{label}</div>
      <div className="text-base font-black text-stone-800">{value}</div>
    </div>
  );
}

function FeatureCard({ icon, title, desc }: { icon: ReactNode; title: string; desc: string }) {
  return (
    <div className="bg-white p-8 rounded-3xl shadow-sm border border-[#E7E5E4] hover:shadow-xl hover:translate-y-[-4px] transition-all group">
      <div className="bg-stone-50 w-14 h-14 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-[#0F766E] group-hover:text-white transition-colors">
        {icon}
      </div>
      <h3 className="font-black text-[#1C1917] mb-2 uppercase tracking-wide text-sm">{title}</h3>
      <p className="text-sm text-[#475569] leading-relaxed font-medium">{desc}</p>
    </div>
  );
}

const AccordionItem: FC<{ question: string; answer: string }> = ({ question, answer }) => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className="bg-white border border-stone-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-8 py-5 flex items-center justify-between text-left hover:bg-stone-50 transition-colors"
      >
        <span className="font-black text-stone-800 pr-4">{question}</span>
        <ChevronDown className={`w-5 h-5 text-stone-400 transition-transform flex-shrink-0 ${isOpen ? 'rotate-180 text-teal-600' : ''}`} />
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="px-8 pb-6 text-[#475569] text-sm leading-relaxed border-t border-stone-100 pt-5 font-medium">
              {answer}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
