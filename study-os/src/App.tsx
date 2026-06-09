import { Routes, Route, Link, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  BookOpen,
  Calendar,
  HardDrive,
  BrainCircuit,
  LogOut,
  MessageSquare,
  Settings,
  ShieldAlert,
  Library,
  Volume2,
  VolumeX,
  Edit3,
  Maximize,
  Star,
  GripHorizontal,
  ChevronLeft,
  ChevronRight,
  Menu,
  LayoutDashboard,
} from "lucide-react";
import CollaborativeCanvas from "./components/CollaborativeCanvas";
import AiTutor from "./components/AiTutor";
import Chat from "./components/Chat";
import StudyLibrary from "./components/StudyLibrary";
import SettingsPage from "./components/Settings";
import AdminPanel from "./components/AdminPanel";
import Login from "./components/Login";
import PomodoroTimer from "./components/PomodoroTimer";
import FocusDashboard from "./components/FocusDashboard";
import { useAuth } from "./lib/AuthContext";

import AiHub from "./components/AiHub";

export default function App() {
  const { user, loading, logout, updateUserContext } = useAuth();
  const location = useLocation();
  const [showNotes, setShowNotes] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // Request Notification Permissions on App start
  useEffect(() => {
    if ("Notification" in window) {
      if (
        Notification.permission !== "granted" &&
        Notification.permission !== "denied"
      ) {
        Notification.requestPermission();
      }
    }
  }, []);

  const [loadingProgress, setLoadingProgress] = useState(0);

  useEffect(() => {
    if (loading) {
      let p = 0;
      const interval = setInterval(() => {
        p += Math.floor(Math.random() * 15) + 5;
        if (p > 90) p = 90;
        setLoadingProgress(p);
      }, 400);
      return () => clearInterval(interval);
    }
  }, [loading]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50 font-sans text-zinc-900">
        <div className="flex flex-col items-center gap-8 max-w-sm w-full p-8 text-center">
          <BookOpen size={48} className="text-blue-600 animate-pulse" />
          <h2 className="text-2xl font-black uppercase tracking-tight">Loading Workspace</h2>
          <div className="w-full h-3 bg-zinc-200 rounded-full overflow-hidden">
             <motion.div 
               className="h-full bg-blue-600"
               animate={{ width: `${loadingProgress}%` }}
               transition={{ duration: 0.5 }}
             />
          </div>
          <p className="font-bold uppercase tracking-widest text-xs opacity-50">
             Retrieving your progress... {loadingProgress}%
          </p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  const navLinks = [
    { name: "Dashboard", path: "/", icon: <LayoutDashboard size={22} /> },
    { name: "Chat", path: "/chat", icon: <MessageSquare size={22} /> },
    { name: "Collab Notes", path: "/canvas", icon: <BookOpen size={22} /> },
    { name: "AI Hub", path: "/ai-hub", icon: <BrainCircuit size={22} /> },
    { name: "AI Chat", path: "/ai", icon: <MessageSquare size={22} /> },
    { name: "Library", path: "/library", icon: <Library size={22} /> },
    { name: "Settings", path: "/settings", icon: <Settings size={22} /> },
  ];

  // Admin navlink is intentionally excluded from visual navigation.
  // It can only be accessed by directly typing '/admin' into the URL constraints.

  const PageWrapper = ({ children }: { children: React.ReactNode }) => (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="w-full h-full flex"
    >
      {children}
    </motion.div>
  );

  return (
    <div
      className={`min-h-screen ${user.theme === "dark" ? "bg-zinc-900 text-white" : "bg-[#F8F9FA] text-black"} flex flex-row font-sans overflow-hidden h-screen relative`}
    >
      {/* Sidebar Nav */}
      <motion.nav
        animate={{
          width: isSidebarOpen ? 64 : 0,
        }}
        className={`w-16 ${user.theme === "dark" ? "bg-black text-white" : "bg-black text-white"} flex flex-col items-center py-6 gap-8 shrink-0 shadow-[8px_0px_0px_rgba(0,0,0,0.1)] z-10 relative overflow-visible`}
      >
        <motion.div 
           className="w-full flex-1 flex flex-col items-center overflow-y-auto no-scrollbar"
           animate={{ opacity: isSidebarOpen ? 1 : 0 }}
        >
          <div className="text-2xl font-black italic whitespace-nowrap overflow-hidden mb-8">
            OS.
          </div>

          <div className="flex flex-col gap-4 opacity-80 flex-1 w-full px-2">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                title={link.name}
                className={`flex items-center justify-center py-3 rounded-xl transition duration-200 border-2 ${location.pathname === link.path ? "border-white bg-white text-black shadow-[2px_2px_0px_rgba(255,255,255,0.4)] hover:shadow-none translate-x-[1px] translate-y-[1px]" : "border-transparent hover:border-white/30 text-white"}`}
              >
                {link.icon}
              </Link>
            ))}
          </div>

          <div className="mt-8 mb-4 flex flex-col items-center gap-6 px-2 w-full whitespace-nowrap">
            <button
              onClick={logout}
              className="hover:text-red-400 text-white opacity-60 hover:opacity-100 transition duration-200 p-2"
              title="Log out"
            >
              <LogOut size={20} />
            </button>
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center font-black text-sm border-2 ${user.theme === "dark" ? "border-zinc-800 bg-zinc-700" : "border-white bg-blue-600"} shadow-[2px_2px_0px_#ccc] overflow-hidden`}
            >
              {user.avatar ? (
                <img
                  src={user.avatar}
                  alt="avatar"
                  className="w-full h-full object-cover bg-gray-100"
                />
              ) : (
                user.name?.charAt(0) || user.email?.charAt(0) || "U"
              )}
            </div>
          </div>
        </motion.div>

        <button
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="absolute -right-8 top-12 bg-black text-white p-1.5 rounded-lg z-50 border-2 border-zinc-800 hover:bg-zinc-800 shadow-md"
        >
          <Menu size={20} />
        </button>
      </motion.nav>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden relative">
        <div
          className={`flex-1 overflow-hidden ${user.theme === "dark" ? "bg-zinc-950" : "bg-[#F8F9FA]"} p-0 flex relative`}
        >
          <AnimatePresence mode="wait">
            <Routes location={location} key={location.pathname}>
              <Route
                path="/"
                element={
                  <PageWrapper>
                    <FocusDashboard />
                  </PageWrapper>
                }
              />
              <Route
                path="/canvas"
                element={
                  <PageWrapper>
                    <CollaborativeCanvas />
                  </PageWrapper>
                }
              />
              <Route
                path="/ai-hub"
                element={
                  <PageWrapper>
                    <AiHub />
                  </PageWrapper>
                }
              />
              <Route
                path="/ai"
                element={
                  <PageWrapper>
                    <AiTutor />
                  </PageWrapper>
                }
              />
              <Route
                path="/chat"
                element={
                  <PageWrapper>
                    <Chat />
                  </PageWrapper>
                }
              />
              <Route
                path="/library"
                element={
                  <PageWrapper>
                    <StudyLibrary />
                  </PageWrapper>
                }
              />
              <Route
                path="/settings"
                element={
                  <PageWrapper>
                    <SettingsPage />
                  </PageWrapper>
                }
              />
              <Route
                path="/admin"
                element={
                  <PageWrapper>
                    <AdminPanel />
                  </PageWrapper>
                }
              />
            </Routes>
          </AnimatePresence>
        </div>

        {/* Floating Utilities */}
        {(user?.showQuickNotes !== false) && (
          <motion.div
            drag
            dragConstraints={{ left: -500, right: 0, top: 0, bottom: 500 }}
            dragMomentum={false}
            className="absolute top-4 right-4 flex gap-3 z-50 p-2 bg-white/50 backdrop-blur-sm border-2 border-black/10 rounded-xl cursor-grab active:cursor-grabbing hover:bg-white/80 transition-colors"
          >
            <div className="flex items-center justify-center px-1 opacity-50">
              <GripHorizontal size={20} />
            </div>
            <button
              onClick={() => setShowNotes(!showNotes)}
              className={`p-3 border-4 border-black transition shadow-[4px_4px_0px_#000] hover:-translate-y-1 hover:-translate-x-1 flex items-center justify-center ${showNotes ? "bg-yellow-400 text-black" : "bg-white text-black"}`}
              title="Quick Notes"
            >
              <Edit3 size={24} />
            </button>
          </motion.div>
        )}

        {(user?.showQuickNotes !== false) && <QuickNotes showNotes={showNotes} setShowNotes={setShowNotes} />}

        {(user?.showPomodoro !== false) && <PomodoroTimer />}
      </main>
    </div>
  );
}

function QuickNotes({ showNotes, setShowNotes }: { showNotes: boolean, setShowNotes: (show: boolean) => void }) {
  const [quickNote, setQuickNote] = useState(
    () => localStorage.getItem("studyos_quicknote") || "",
  );

  useEffect(() => {
    localStorage.setItem("studyos_quicknote", quickNote);
  }, [quickNote]);

  return (
    <AnimatePresence>
          {showNotes && (
            <motion.div
              drag
              dragConstraints={{ left: -800, right: 0, top: -500, bottom: 0 }}
              dragMomentum={false}
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              className="absolute top-20 right-4 w-80 h-96 bg-yellow-100 border-4 border-black shadow-[8px_8px_0px_#000] flex flex-col z-50 p-4 cursor-grab active:cursor-grabbing"
            >
              <div className="font-black uppercase tracking-widest text-sm border-b-4 border-black pb-2 mb-2 flex justify-between items-center bg-yellow-100 cursor-grab active:cursor-grabbing pb-[clamp]">
                <span className="flex items-center gap-2">
                  <GripHorizontal size={16} /> Quick Scratchpad
                </span>
                <button
                  type="button"
                  onClick={() => setShowNotes(false)}
                  className="hover:text-red-500 font-bold px-2 border-2 border-transparent hover:border-red-500"
                >
                  X
                </button>
              </div>
              <textarea
                value={quickNote}
                onChange={(e) => setQuickNote(e.target.value)}
                onPointerDownCapture={(e) => e.stopPropagation()}
                className="flex-1 bg-transparent resize-none outline-none font-bold placeholder-black/30"
                placeholder="Jot down quick ideas, formulas, or things to remember later..."
              />
            </motion.div>
          )}
        </AnimatePresence>
  );
}
