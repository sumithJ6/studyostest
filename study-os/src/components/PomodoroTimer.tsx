import { useState, useEffect } from "react";
import { Timer, Play, Pause, RotateCcw, X, Target } from "lucide-react";
import { useAuth } from "../lib/AuthContext";

export default function PomodoroTimer() {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [mode, setMode] = useState<'focus' | 'break'>('focus'); // focus, break

  useEffect(() => {
    let interval: any;
    if (isRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
        setIsRunning(false);
        // Play sound if possible, then switch mode automatically or wait for user
        const newMode = mode === 'focus' ? 'break' : 'focus';
        setMode(newMode);
        setTimeLeft(newMode === 'focus' ? 25 * 60 : 5 * 60);
    }
    return () => clearInterval(interval);
  }, [isRunning, timeLeft, mode]);

  const toggleTimer = () => setIsRunning(!isRunning);

  const resetTimer = () => {
    setIsRunning(false);
    setTimeLeft(mode === 'focus' ? 25 * 60 : 5 * 60);
  };

  const setTimerMode = (newMode: 'focus' | 'break') => {
      setMode(newMode);
      setIsRunning(false);
      setTimeLeft(newMode === 'focus' ? 25 * 60 : 5 * 60);
  }

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  if (!user) return null;

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className={`fixed bottom-8 right-8 p-4 rounded-full border-4 shadow-[8px_8px_0px_#000] hover:translate-y-1 hover:translate-x-1 hover:shadow-[4px_4px_0px_#000] transition-all z-50 flex items-center gap-3 font-black uppercase tracking-widest ${
          user.theme === 'dark' ? 'bg-zinc-800 border-zinc-700 text-white' : 'bg-yellow-300 border-black text-black'
        }`}
      >
        <Timer size={24} />
        <span className="hidden sm:inline">{formatTime(timeLeft)}</span>
      </button>
    );
  }

  return (
    <div className={`fixed bottom-8 right-8 w-80 border-4 shadow-[12px_12px_0px_#000] flex flex-col z-50 transition-all ${
        user.theme === 'dark' ? 'bg-zinc-900 border-zinc-700 text-white' : 'bg-white border-black text-black'
    }`}>
      {/* Header */}
      <div className={`flex justify-between items-center p-4 border-b-4 ${user.theme === 'dark' ? 'border-zinc-700 bg-zinc-800' : 'border-black bg-yellow-300'}`}>
        <div className="flex items-center gap-2 font-black uppercase tracking-widest">
            <Target size={20} /> Focus Timer
        </div>
        <button onClick={() => setIsOpen(false)} className="hover:scale-110 transition">
          <X size={24} />
        </button>
      </div>

      {/* Body */}
      <div className="p-6 flex flex-col items-center gap-6">
        {/* Modes */}
        <div className="flex gap-2 w-full">
            <button 
                onClick={() => setTimerMode('focus')}
                className={`flex-1 py-2 border-4 font-black text-xs uppercase tracking-widest transition ${mode === 'focus' ? (user.theme === 'dark' ? 'border-white bg-zinc-700 text-white' : 'border-black bg-black text-white') : (user.theme === 'dark' ? 'border-zinc-700 bg-transparent text-white' : 'border-transparent bg-gray-100 text-black hover:border-black/30')}`}
            >
                Focus
            </button>
            <button 
                onClick={() => setTimerMode('break')}
                className={`flex-1 py-2 border-4 font-black text-xs uppercase tracking-widest transition ${mode === 'break' ? (user.theme === 'dark' ? 'border-white bg-zinc-700 text-white' : 'border-black bg-black text-white') : (user.theme === 'dark' ? 'border-zinc-700 bg-transparent text-white' : 'border-transparent bg-gray-100 text-black hover:border-black/30')}`}
            >
                Break
            </button>
        </div>

        {/* Time Display */}
        <div className="text-7xl font-black tracking-tighter">
            {formatTime(timeLeft)}
        </div>

        {/* Controls */}
        <div className="flex flex-col items-center gap-4 w-full">
            <div className="flex items-center gap-4">
                <button 
                    onClick={toggleTimer}
                    className={`p-4 border-4 rounded-full transition shadow-[4px_4px_0px_#000] hover:translate-y-1 hover:translate-x-1 hover:shadow-none ${
                        user.theme === 'dark' ? 'bg-zinc-800 border-white text-white' : 'bg-white border-black text-black'
                    }`}
                >
                    {isRunning ? <Pause size={32} /> : <Play size={32} className="ml-1" />}
                </button>
                <button 
                    onClick={resetTimer}
                    className={`p-4 border-4 rounded-full transition shadow-[4px_4px_0px_#000] hover:translate-y-1 hover:translate-x-1 hover:shadow-none ${
                        user.theme === 'dark' ? 'bg-zinc-800 border-zinc-700 text-white hover:border-white' : 'bg-gray-200 border-black text-black hover:bg-white'
                    }`}
                >
                    <RotateCcw size={24} />
                </button>
            </div>
            
            <button 
                onClick={() => setTimeLeft(prev => prev + 5 * 60)}
                className={`py-2 px-6 border-4 font-black text-xs uppercase tracking-widest transition shadow-[4px_4px_0px_#000] hover:translate-y-1 hover:translate-x-1 hover:shadow-none ${
                    user.theme === 'dark' ? 'bg-zinc-800 border-zinc-700 text-white hover:border-white' : 'bg-white border-black text-black hover:bg-yellow-300'
                }`}
            >
                +5 MIN SNOOZE
            </button>
        </div>
      </div>
    </div>
  );
}
