import { useState } from "react";
import { useAuth } from "../lib/AuthContext";
import { BookOpen, CheckCircle2, Loader2, ArrowRight, ArrowLeft } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { supabase } from "../lib/supabase";

export default function Login() {
  const { loginUser } = useAuth();
  const [isRegistering, setIsRegistering] = useState(false);
  const [registrationStep, setRegistrationStep] = useState(0); 
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [verifyMessage, setVerifyMessage] = useState("");

  const [avatar, setAvatar] = useState("https://api.dicebear.com/7.x/notionists/svg?seed=Felix");
  const [theme, setTheme] = useState("light");
  const [clockFormat, setClockFormat] = useState("12h");
  const [fontFamily, setFontFamily] = useState("sans");
  const [primaryColor, setPrimaryColor] = useState("blue");
  const [backgroundStyle, setBackgroundStyle] = useState("solid");
  const [soundVolume, setSoundVolume] = useState(50);
  const [showWeather, setShowWeather] = useState(true);
  const [learningStyle, setLearningStyle] = useState("");
  const [subjects, setSubjects] = useState("");
  const [dailyGoal, setDailyGoal] = useState("");
  const [studyGoals, setStudyGoals] = useState("");
  const [weatherLocation, setWeatherLocation] = useState("New York");
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [showQuickNotes, setShowQuickNotes] = useState(true);
  const [showPomodoro, setShowPomodoro] = useState(true);

  const [completionProgress, setCompletionProgress] = useState(0);

  const avatars = [
    "https://api.dicebear.com/7.x/notionists/svg?seed=Felix",
    "https://api.dicebear.com/7.x/notionists/svg?seed=Aneka",
    "https://api.dicebear.com/7.x/notionists/svg?seed=Sheba",
    "https://api.dicebear.com/7.x/notionists/svg?seed=King",
    "https://api.dicebear.com/7.x/notionists/svg?seed=Jack",
  ];

  const TOTAL_STEPS = 5;

  const handleNextPersonalization = () => {
    setRegistrationStep((prev) => prev + 1);
  };

  const handlePrevPersonalization = () => {
    setRegistrationStep((prev) => prev - 1);
  };

  const handleStartRegistration = () => {
    if (!email || !password || !name) return setError("Please fill all details.");
    setError("");
    setRegistrationStep(1); 
  };

  const executeRegistrationFlow = async () => {
    setRegistrationStep(6); 
    setError("");
    
    let p = 0;
    const interval = setInterval(() => {
        p += Math.floor(Math.random() * 15) + 5;
        if (p > 90) p = 90;
        setCompletionProgress(p);
    }, 400);

    try {
      const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
              data: {
                  name,
                  profileCompleted: true,
                  avatar,
                  theme,
                  clockFormat,
                  fontFamily,
                  primaryColor,
                  backgroundStyle,
                  soundVolume,
                  showWeather,
                  learningStyle,
                  subjects,
                  dailyGoal,
                  studyGoals,
                  weatherLocation,
                  showQuickNotes,
                  showPomodoro,
                  isAdmin: false,
                  notificationsEnabled,
                  points: 0,
                  focusMode: false,
              }
          }
      });

      if (error) throw error;
      
      setCompletionProgress(100);
      clearInterval(interval);
      
      setTimeout(async () => {
          await supabase.auth.signOut();
          setRegistrationStep(0);
          setIsRegistering(false);
          setVerifyMessage("Registration successful! Please check your email to verify your account before logging in.");
          setEmail("");
          setPassword("");
      }, 1500);

    } catch (err: any) {
      clearInterval(interval);
      setError(err.message || "An error occurred");
      setRegistrationStep(0);
      setIsRegistering(true);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return setError("Please fill all required fields");
    setLoading(true);
    setError("");
    setVerifyMessage("");

    try {
      const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
      });

      if (error) {
          setError(error.message);
      }
    } catch (err: any) {
      setError("Invalid email or password");
    } finally {
      setLoading(false);
    }
  };

  if (isRegistering && registrationStep >= 1 && registrationStep <= TOTAL_STEPS) {
      return (
          <div className="min-h-screen bg-white flex flex-col font-sans">
              <div className="h-2 w-full bg-zinc-100">
                  <motion.div 
                     className="h-full bg-blue-600"
                     initial={{ width: `${((registrationStep - 1) / TOTAL_STEPS) * 100}%` }}
                     animate={{ width: `${(registrationStep / TOTAL_STEPS) * 100}%` }}
                  />
              </div>
              <div className="flex-1 flex flex-col items-center justify-center p-8 max-w-3xl mx-auto w-full text-center">
                  <AnimatePresence mode="wait">
                      <motion.div
                         key={registrationStep}
                         initial={{ opacity: 0, x: 20 }}
                         animate={{ opacity: 1, x: 0 }}
                         exit={{ opacity: 0, x: -20 }}
                         className="w-full space-y-12"
                      >
                         {registrationStep === 1 && (
                             <div className="space-y-8">
                                 <h2 className="text-4xl md:text-5xl font-black tracking-tight text-zinc-900">Choose your avatar</h2>
                                 <p className="text-zinc-500 font-medium">This will be your identity across the workspace.</p>
                                 <div className="flex flex-wrap justify-center gap-6">
                                     {avatars.map((a, i) => (
                                         <button 
                                             key={i} onClick={() => setAvatar(a)}
                                              className={`w-24 h-24 rounded-full border-4 transition-all ${avatar === a ? 'border-blue-600 scale-110 shadow-lg' : 'border-transparent hover:bg-zinc-50'} bg-zinc-100 flex items-center justify-center p-2`}
                                         >
                                             <img src={a} alt="avatar option" className="w-full h-full object-contain" />
                                         </button>
                                     ))}
                                 </div>
                             </div>
                         )}

                         {registrationStep === 2 && (
                             <div className="space-y-8">
                                 <h2 className="text-4xl md:text-5xl font-black tracking-tight text-zinc-900">Aesthetics & Vibe</h2>
                                 <p className="text-zinc-500 font-medium">Define your visual workspace.</p>
                                 <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-left">
                                     <div className="space-y-2">
                                        <label className="text-xs font-black uppercase tracking-widest text-zinc-500">Theme</label>
                                         <button onClick={() => setTheme("light")} className={`w-full p-4 rounded-xl border-2 transition ${theme === 'light' ? 'border-blue-600 bg-blue-50/50' : 'border-zinc-200 hover:border-zinc-300'}`}>Light Mode</button>
                                         <button onClick={() => setTheme("dark")} className={`w-full p-4 rounded-xl border-2 transition ${theme === 'dark' ? 'border-blue-600 bg-blue-50/50' : 'border-zinc-200 hover:border-zinc-300'}`}>Dark Mode</button>
                                     </div>
                                     <div className="space-y-2">
                                        <label className="text-xs font-black uppercase tracking-widest text-zinc-500">Primary Color</label>
                                         <select value={primaryColor} onChange={e => setPrimaryColor(e.target.value)} className="w-full p-4 rounded-xl border-2 border-zinc-200 uppercase font-bold focus:border-blue-600 outline-none">
                                             <option value="blue">Electric Blue</option>
                                             <option value="red">Alert Red</option>
                                             <option value="green">Focus Green</option>
                                             <option value="yellow">Sun Yellow</option>
                                         </select>
                                     </div>
                                     <div className="space-y-2">
                                        <label className="text-xs font-black uppercase tracking-widest text-zinc-500">Backdrop Style</label>
                                         <select value={backgroundStyle} onChange={e => setBackgroundStyle(e.target.value)} className="w-full p-4 rounded-xl border-2 border-zinc-200 uppercase font-bold focus:border-blue-600 outline-none">
                                             <option value="solid">Solid Color</option>
                                             <option value="grid">Technical Grid</option>
                                             <option value="dots">Subtle Dots</option>
                                         </select>
                                     </div>
                                 </div>
                             </div>
                         )}

                         {registrationStep === 3 && (
                             <div className="space-y-8">
                                 <h2 className="text-4xl md:text-5xl font-black tracking-tight text-zinc-900">Format & Typography</h2>
                                 <p className="text-zinc-500 font-medium">How should information be displayed?</p>
                                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-left">
                                     <div className="space-y-2">
                                        <label className="text-xs font-black uppercase tracking-widest text-zinc-500">Clock Format</label>
                                         <button onClick={() => setClockFormat("12h")} className={`w-full p-4 rounded-xl border-2 transition font-bold ${clockFormat === '12h' ? 'border-blue-600 bg-blue-50/50' : 'border-zinc-200 hover:border-zinc-300'}`}>12-Hour (AM/PM)</button>
                                         <button onClick={() => setClockFormat("24h")} className={`w-full p-4 rounded-xl border-2 transition font-bold ${clockFormat === '24h' ? 'border-blue-600 bg-blue-50/50' : 'border-zinc-200 hover:border-zinc-300'}`}>24-Hour (Military)</button>
                                     </div>
                                     <div className="space-y-2">
                                        <label className="text-xs font-black uppercase tracking-widest text-zinc-500">Font Family</label>
                                         <select value={fontFamily} onChange={e => setFontFamily(e.target.value)} className="w-full p-4 rounded-xl border-2 border-zinc-200 uppercase font-bold focus:border-blue-600 outline-none h-fit">
                                             <option value="sans">Sans Serif</option>
                                             <option value="serif">Serif</option>
                                             <option value="mono">Monospace</option>
                                         </select>
                                     </div>
                                 </div>
                             </div>
                         )}

                         {registrationStep === 4 && (
                             <div className="space-y-8">
                                 <h2 className="text-4xl md:text-5xl font-black tracking-tight text-zinc-900">Environment Details</h2>
                                 <p className="text-zinc-500 font-medium">Configure dashboard widgets and sound elements.</p>
                                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-left">
                                     <div className="space-y-3">
                                        <label className="text-xs font-black uppercase tracking-widest text-zinc-500">Dashboard Weather</label>
                                        <div className="flex gap-2">
                                             <button onClick={() => setShowWeather(true)} className={`flex-1 p-4 rounded-xl border-2 transition font-bold ${showWeather ? 'border-blue-600 bg-blue-50/50' : 'border-zinc-200 hover:border-zinc-300'}`}>Show</button>
                                             <button onClick={() => setShowWeather(false)} className={`flex-1 p-4 rounded-xl border-2 transition font-bold ${!showWeather ? 'border-blue-600 bg-blue-50/50' : 'border-zinc-200 hover:border-zinc-300'}`}>Hide</button>
                                        </div>
                                     </div>
                                     <div className="space-y-3">
                                        <label className="text-xs font-black uppercase tracking-widest text-zinc-500">Weather Location</label>
                                         <input value={weatherLocation} onChange={e => setWeatherLocation(e.target.value)} type="text" placeholder="e.g. New York" className="w-full p-4 rounded-xl border-2 border-zinc-200 uppercase font-bold focus:border-blue-600 outline-none" />
                                     </div>
                                     <div className="space-y-3">
                                        <label className="text-xs font-black uppercase tracking-widest text-zinc-500">Notification Volume ({soundVolume}%)</label>
                                        <input type="range" min="0" max="100" value={soundVolume} onChange={e => setSoundVolume(Number(e.target.value))} className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600 mt-4" />
                                     </div>
                                     <div className="space-y-3">
                                        <label className="text-xs font-black uppercase tracking-widest text-zinc-500">System Notifications</label>
                                        <div className="flex gap-2">
                                             <button onClick={() => setNotificationsEnabled(true)} className={`flex-1 p-4 rounded-xl border-2 transition font-bold ${notificationsEnabled ? 'border-blue-600 bg-blue-50/50' : 'border-zinc-200 hover:border-zinc-300'}`}>Enabled</button>
                                             <button onClick={() => setNotificationsEnabled(false)} className={`flex-1 p-4 rounded-xl border-2 transition font-bold ${!notificationsEnabled ? 'border-blue-600 bg-blue-50/50' : 'border-zinc-200 hover:border-zinc-300'}`}>Disabled</button>
                                        </div>
                                     </div>
                                     <div className="space-y-3">
                                        <label className="text-xs font-black uppercase tracking-widest text-zinc-500">Quick Notes Widget</label>
                                        <div className="flex gap-2">
                                             <button onClick={() => setShowQuickNotes(true)} className={`flex-1 p-4 rounded-xl border-2 transition font-bold ${showQuickNotes ? 'border-blue-600 bg-blue-50/50' : 'border-zinc-200 hover:border-zinc-300'}`}>Show</button>
                                             <button onClick={() => setShowQuickNotes(false)} className={`flex-1 p-4 rounded-xl border-2 transition font-bold ${!showQuickNotes ? 'border-blue-600 bg-blue-50/50' : 'border-zinc-200 hover:border-zinc-300'}`}>Hide</button>
                                        </div>
                                     </div>
                                     <div className="space-y-3">
                                        <label className="text-xs font-black uppercase tracking-widest text-zinc-500">Pomodoro Timer</label>
                                        <div className="flex gap-2">
                                             <button onClick={() => setShowPomodoro(true)} className={`flex-1 p-4 rounded-xl border-2 transition font-bold ${showPomodoro ? 'border-blue-600 bg-blue-50/50' : 'border-zinc-200 hover:border-zinc-300'}`}>Show</button>
                                             <button onClick={() => setShowPomodoro(false)} className={`flex-1 p-4 rounded-xl border-2 transition font-bold ${!showPomodoro ? 'border-blue-600 bg-blue-50/50' : 'border-zinc-200 hover:border-zinc-300'}`}>Hide</button>
                                        </div>
                                     </div>
                                 </div>
                             </div>
                         )}

                         {registrationStep === 5 && (
                             <div className="space-y-8">
                                 <h2 className="text-4xl md:text-5xl font-black tracking-tight text-zinc-900">Learning Profile</h2>
                                 <p className="text-zinc-500 font-medium">What are your focus areas?</p>
                                 <div className="grid grid-cols-1 gap-6 text-left">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                         <div className="space-y-2">
                                            <label className="text-xs font-black uppercase tracking-widest text-zinc-500">Daily Goal</label>
                                             <input value={dailyGoal} onChange={e => setDailyGoal(e.target.value)} type="text" placeholder="e.g. Study 2 hours" className="w-full p-4 rounded-xl border-2 border-zinc-200 uppercase font-bold focus:border-blue-600 outline-none" />
                                         </div>
                                         <div className="space-y-2">
                                            <label className="text-xs font-black uppercase tracking-widest text-zinc-500">Study Goals</label>
                                             <input value={studyGoals} onChange={e => setStudyGoals(e.target.value)} type="text" placeholder="e.g. Pass exam" className="w-full p-4 rounded-xl border-2 border-zinc-200 uppercase font-bold focus:border-blue-600 outline-none" />
                                         </div>
                                         <div className="space-y-2">
                                            <label className="text-xs font-black uppercase tracking-widest text-zinc-500">Focus Subjects</label>
                                             <input value={subjects} onChange={e => setSubjects(e.target.value)} type="text" placeholder="e.g. Math, History" className="w-full p-4 rounded-xl border-2 border-zinc-200 uppercase font-bold focus:border-blue-600 outline-none" />
                                         </div>
                                         <div className="space-y-2">
                                            <label className="text-xs font-black uppercase tracking-widest text-zinc-500">Learning Category</label>
                                            <select value={learningStyle} onChange={e => setLearningStyle(e.target.value)} className="w-full p-4 rounded-xl border-2 border-zinc-200 uppercase font-bold focus:border-blue-600 outline-none">
                                                 <option value="" disabled>Select Style...</option>
                                                 <option value="visual">Visual (Images, Spatial)</option>
                                                 <option value="auditory">Auditory (Sound, Music)</option>
                                                 <option value="reading">Reading/Writing (Text)</option>
                                                 <option value="kinesthetic">Kinesthetic (Physical)</option>
                                            </select>
                                         </div>
                                    </div>
                                 </div>
                             </div>
                         )}
                      </motion.div>
                  </AnimatePresence>

                  <div className="mt-16 flex items-center justify-between w-full">
                      <button 
                         onClick={handlePrevPersonalization}
                         className="flex items-center gap-2 text-zinc-500 hover:text-zinc-900 font-medium transition px-4 py-2"
                      >
                         <ArrowLeft size={16} /> Back
                      </button>
                      <button 
                         onClick={registrationStep === TOTAL_STEPS ? executeRegistrationFlow : handleNextPersonalization}
                         className="flex items-center gap-2 bg-zinc-900 text-white px-8 py-4 rounded-xl font-medium hover:bg-zinc-800 transition"
                      >
                         {registrationStep === TOTAL_STEPS ? "Complete Setup" : "Next Step"} <ArrowRight size={16} />
                      </button>
                  </div>
              </div>
          </div>
      );
  }

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 flex items-center justify-center font-sans p-4">
      
      <AnimatePresence>
        {registrationStep >= 6 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 z-50 bg-white flex flex-col items-center justify-center p-8"
          >
              {completionProgress < 100 ? (
                <div className="w-full max-w-md space-y-8 text-center flex flex-col items-center">
                  <div className="w-16 h-16 border-4 border-zinc-200 border-t-blue-600 rounded-full animate-spin mb-4" />
                  <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
                    Provisioning Workspace
                  </h1>
                  <div className="w-full bg-zinc-100 h-3 rounded-full overflow-hidden">
                      <motion.div className="h-full bg-blue-600" animate={{ width: `${completionProgress}%` }} transition={{ duration: 0.5 }} />
                  </div>
                  <p className="text-zinc-500 font-medium">Configuring resources... {completionProgress}%</p>
                </div>
              ) : (
                <div className="w-full max-w-md space-y-8 text-center flex flex-col items-center">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: [1.2, 1] }}
                    className="bg-green-100 rounded-full p-6 text-green-600"
                  >
                    <CheckCircle2 size={48} />
                  </motion.div>
                  <h1 className="text-3xl font-bold tracking-tight text-zinc-900">
                    Setup Complete
                  </h1>
                  <p className="text-zinc-500 font-medium text-lg">Verification email sent.</p>
                </div>
              )}
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white p-8 sm:p-12 max-w-md w-full rounded-2xl shadow-sm border border-zinc-200"
      >
          <div className="flex flex-col items-center text-center mb-8">
            <div className="bg-blue-600 text-white w-14 h-14 rounded-xl flex items-center justify-center mb-6 shadow-md shadow-blue-600/20">
              <BookOpen size={28} />
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-zinc-900 mb-2">
              Study OS
            </h1>
            <p className="text-zinc-500 font-medium text-sm">
              {isRegistering ? "Create your account" : "Welcome back"}
            </p>
          </div>

          {error && (
            <div className="bg-red-50 text-red-600 border border-red-200 p-3 rounded-lg text-sm font-medium text-center mb-6">
              {error}
            </div>
          )}

          {verifyMessage && (
            <div className="bg-green-50 text-green-700 border border-green-200 p-4 rounded-lg text-sm font-medium text-center mb-6">
              {verifyMessage}
            </div>
          )}

          <form
            onSubmit={!isRegistering ? handleSubmit : (e) => { e.preventDefault(); handleStartRegistration(); }}
            className="space-y-4"
          >
                {isRegistering && (
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-zinc-700">Name</label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl font-medium text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition"
                      placeholder="Jane Doe"
                      required={isRegistering}
                    />
                  </div>
                )}
                
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-zinc-700">Email Address</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl font-medium text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition"
                    placeholder="name@example.com"
                    required
                  />
                </div>
                
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                     <label className="text-sm font-medium text-zinc-700">Password</label>
                     {!isRegistering && (
                       <button
                         type="button"
                         onClick={async () => {
                           if (!email) return setError("Please enter your email address to reset password.");
                           try {
                             await supabase.auth.resetPasswordForEmail(email);
                             setVerifyMessage("Password reset email sent! Check your inbox.");
                             setError("");
                           } catch (e: any) {
                             setError(`Failed to send reset email: ${e.message}`);
                           }
                         }}
                         className="text-xs font-semibold text-blue-600 hover:text-blue-700"
                       >
                         Forgot password?
                       </button>
                     )}
                  </div>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl font-medium text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition"
                    placeholder="••••••••"
                    required
                  />
                </div>

                <div className="pt-2">
                   <button
                     type="submit"
                     disabled={loading}
                     className="w-full bg-zinc-900 text-white px-8 py-3.5 rounded-xl text-sm font-semibold hover:bg-zinc-800 focus:ring-4 focus:ring-zinc-900/10 transition disabled:opacity-50 flex items-center justify-center gap-2"
                   >
                     {loading ? <Loader2 size={18} className="animate-spin" /> : null}
                     {loading ? "Please wait..." : isRegistering ? "Continue" : "Sign In"}
                   </button>
                </div>
          </form>

          <div className="text-center mt-8 pt-6 border-t border-zinc-100">
            <button
              onClick={() => {
                setIsRegistering(!isRegistering);
                setRegistrationStep(0);
                setError("");
              }}
              className="text-sm font-semibold text-zinc-500 hover:text-zinc-900 transition"
            >
              {isRegistering
                ? "Already have an account? Sign in"
                : "Don't have an account? Sign up"}
            </button>
          </div>
      </motion.div>
    </div>
  );
}
