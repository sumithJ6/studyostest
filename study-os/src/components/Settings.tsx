import { useState, useEffect } from "react";
import { Settings as SettingsIcon, Share2, Copy, Save, UserMinus, Bell, Palette, Activity, Trash2, Key } from "lucide-react";
import axios from "axios";
import { useAuth } from "../lib/AuthContext";
import { supabase } from "../lib/supabase";

export default function Settings() {
    const { user, updateUserContext, logout } = useAuth();
    const [friendId, setFriendId] = useState("");
    const [friendError, setFriendError] = useState("");
    const [friendSuccess, setFriendSuccess] = useState("");
    
    const [name, setName] = useState(user?.name ?? "");
    const [notificationsEnabled, setNotifs] = useState(user?.notificationsEnabled ?? true);
    const [theme, setTheme] = useState(user?.theme ?? "light");
    const [avatar, setAvatar] = useState(user?.avatar ?? "https://api.dicebear.com/7.x/notionists/svg?seed=Felix");
    
    const [clockFormat, setClockFormat] = useState(user?.clockFormat ?? "12h");
    const [fontFamily, setFontFamily] = useState(user?.fontFamily ?? "sans");
    const [primaryColor, setPrimaryColor] = useState(user?.primaryColor ?? "blue");
    const [backgroundStyle, setBackgroundStyle] = useState(user?.backgroundStyle ?? "solid");
    const [soundVolume, setSoundVolume] = useState(user?.soundVolume ?? 50);
    const [showWeather, setShowWeather] = useState(user?.showWeather ?? true);
    const [showQuickNotes, setShowQuickNotes] = useState(user?.showQuickNotes ?? true);
    const [showPomodoro, setShowPomodoro] = useState(user?.showPomodoro ?? true);
    const [weatherLocation, setWeatherLocation] = useState(user?.weatherLocation ?? "New York");
    const [dailyGoal, setDailyGoal] = useState(user?.dailyGoal ?? "Study 2 hours");
    const [studyGoals, setStudyGoals] = useState(user?.studyGoals ?? "");
    const [subjects, setSubjects] = useState(user?.subjects ?? "");
    const [learningStyle, setLearningStyle] = useState(user?.learningStyle ?? "");

    const [activities, setActivities] = useState<any[]>([]);

    const [cityResults, setCityResults] = useState<any[]>([]);
    const [detectingLoc, setDetectingLoc] = useState(false);

    const searchCities = async (q: string) => {
        if (!q || q.length < 2) {
            setCityResults([]);
            return;
        }
        try {
            const res = await axios.get(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=5&language=en&format=json`);
            if (res.data && res.data.results) {
                setCityResults(res.data.results);
            } else {
                 setCityResults([]);
            }
        } catch (e) {
            console.error("City search failed", e);
        }
    };

    const detectLocation = () => {
        if (!navigator.geolocation) return alert("Geolocation not supported");
        setDetectingLoc(true);
        navigator.geolocation.getCurrentPosition(async (pos) => {
            const lat = pos.coords.latitude;
            const lon = pos.coords.longitude;
            try {
                setWeatherLocation("Current Location");
                updateUserContext({ weatherLocation: "Current Location", lat, lon });
            } catch (e) {
                console.error(e);
            }
            setDetectingLoc(false);
        }, () => {
            alert("Failed to get location");
            setDetectingLoc(false);
        });
    };

    useEffect(() => {
        // Fallback for mock activity
    }, [user]);

    const avatars = [
      "https://api.dicebear.com/7.x/notionists/svg?seed=Felix",
      "https://api.dicebear.com/7.x/notionists/svg?seed=Aneka",
      "https://api.dicebear.com/7.x/notionists/svg?seed=Sheba",
      "https://api.dicebear.com/7.x/notionists/svg?seed=King",
      "https://api.dicebear.com/7.x/notionists/svg?seed=Jack"
    ];

    const copyPasscode = () => {
        if (!user) return;
        navigator.clipboard.writeText(user.id);
        alert("Sharepass ID copied to clipboard!");
    };

    const addFriend = async (e: React.FormEvent) => {
        e.preventDefault();
        setFriendError(""); setFriendSuccess("");
        if (!friendId.trim()) return;
        // Mock
        setFriendSuccess(`Added peer!`);
        setFriendId("");
    };

    const saveSettings = async () => {
        if (!user) return;
        try {
            const updates = { 
                name,
                notificationsEnabled, theme, avatar,
                clockFormat, fontFamily, primaryColor, backgroundStyle,
                soundVolume, showWeather, showQuickNotes, showPomodoro, weatherLocation, dailyGoal,
                studyGoals, subjects, learningStyle,
                profileCompleted: true 
            };
            await updateUserContext(updates);
            alert("Settings saved!");
        } catch (e) {
            alert("Failed to save settings");
        }
    };

    const [systemMessage, setSystemMessage] = useState("");

    const handlePasswordReset = async () => {
        if (!user?.email) return;
        try {
            await supabase.auth.resetPasswordForEmail(user.email);
            setSystemMessage("Password reset email sent! Check your inbox.");
            setTimeout(() => setSystemMessage(""), 5000);
        } catch (e: any) {
            setSystemMessage(`Failed to send password reset email: ${e.message}`);
            setTimeout(() => setSystemMessage(""), 5000);
        }
    };

    const deleteAccount = async () => {
        if (!user) return;
        const confirmStr = prompt(`Are you sure? Type "DELETE" to confirm.`);
        if (confirmStr === "DELETE") {
             try {
                // Delete user from auth (Requires admin access, usually done backend)
                // Since this might fail locally, we will just try to delete the row
                await supabase.from('users').delete().eq('id', user.id);
                const { error } = await supabase.auth.admin.deleteUser(user.id);
                if (error) console.error("Couldn't delete auth user, please delete from Supabase Dashboard.", error);
                logout();
             } catch (e: any) {
                alert(`Failed to delete account: ${e.message}`);
             }
        }
    };

    if (!user) return null;

    return (
        <div className="flex-1 w-full overflow-y-auto p-8 max-w-5xl mx-auto space-y-12">
            {systemMessage && (
               <div className="bg-blue-100 border-4 border-blue-500 text-blue-900 px-6 py-4 font-black uppercase tracking-widest text-sm shadow-[4px_4px_0px_rgba(59,130,246,0.5)]">
                   {systemMessage}
               </div>
            )}
            <div className="flex items-center gap-4 border-b-4 border-black pb-6">
                <SettingsIcon size={40} className="text-black" />
                <h2 className="text-4xl font-black uppercase tracking-tighter">System Settings & Dashboard Config</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Profile & Identity */}
                <div className="p-8 border-4 border-black shadow-[8px_8px_0px_#000] bg-white space-y-6">
                    <h3 className="text-2xl font-black uppercase tracking-widest border-b-4 border-black pb-2">Identity</h3>
                    <div className="space-y-4">
                        <div>
                            <label className="text-xs font-black uppercase tracking-widest opacity-60">Full Name</label>
                            <input 
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="w-full mt-1 px-4 py-3 border-4 border-black font-bold uppercase focus:outline-none focus:bg-white shadow-[4px_4px_0px_#000]"
                            />
                        </div>
                        <div>
                            <label className="text-xs font-black uppercase tracking-widest opacity-60">Email Address</label>
                            <div className="text-lg font-bold uppercase">{user.email}</div>
                        </div>
                        <div>
                            <label className="text-xs font-black uppercase tracking-widest opacity-60">Sharepass ID</label>
                            <div className="flex gap-2 items-center mt-1">
                                <div className="flex-1 bg-yellow-100 border-4 border-black px-4 py-3 font-mono font-bold uppercase truncate">{user.id}</div>
                                <button onClick={copyPasscode} className="p-3 border-4 border-black bg-black text-white hover:bg-yellow-400 hover:text-black transition shadow-[4px_4px_0px_#ccc]" title="Copy ID">
                                    <Copy size={20} />
                                </button>
                            </div>
                            <p className="text-[10px] font-black uppercase opacity-50 mt-2">Give this ID to peers so they can connect with you.</p>
                        </div>
                    </div>
                </div>

                {/* Add Friends */}
                <div className="p-8 border-4 border-black shadow-[8px_8px_0px_#000] bg-[#F8F9FA] space-y-6">
                     <h3 className="text-2xl font-black uppercase tracking-widest border-b-4 border-black pb-2 flex items-center gap-2">
                        <Share2 size={24} /> Add Peers
                     </h3>
                     <p className="text-xs font-bold uppercase opacity-80 leading-relaxed">Enter a peer's Sharepass ID below to add them to your study network for chatting and direct sharing.</p>
                     
                     <form onSubmit={addFriend} className="flex flex-col gap-4">
                         <input 
                            type="text" 
                            value={friendId} onChange={(e) => setFriendId(e.target.value)}
                            placeholder="ENTER SHAREPASS ID..."
                            className="w-full px-4 py-3 border-4 border-black font-bold uppercase focus:outline-none focus:bg-white shadow-[4px_4px_0px_#000]"
                         />
                         <button type="submit" className="w-fit bg-blue-600 text-white px-6 py-3 font-black uppercase tracking-widest border-4 border-black hover:bg-blue-700 transition shadow-[4px_4px_0px_#ccc]">
                             CONNECT PEER
                         </button>
                         {friendError && <div className="text-red-500 text-xs font-black uppercase bg-red-100 border-4 border-red-500 p-2">{friendError}</div>}
                         {friendSuccess && <div className="text-green-600 text-xs font-black uppercase bg-green-100 border-4 border-green-600 p-2">{friendSuccess}</div>}
                     </form>
                </div>
                
                {/* Advanced Personalization & Dashboard Edit */}
                <div className="md:col-span-2 p-8 border-4 border-black shadow-[8px_8px_0px_#000] bg-white space-y-6">
                    <h3 className="text-2xl font-black uppercase tracking-widest border-b-4 border-black pb-2">Advanced Personalization & Dashboard</h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                          {/* Left Column Configs */}
                          <div className="space-y-6">
                              <div className="space-y-2">
                                   <label className="text-xs font-black uppercase tracking-widest">Interface Theme</label>
                                   <select value={theme} onChange={e => setTheme(e.target.value)} className="w-full px-4 py-3 border-4 border-black font-bold uppercase">
                                       <option value="light">LIGHT MODE</option>
                                       <option value="dark">DARK MODE</option>
                                   </select>
                              </div>

                              <div className="space-y-2">
                                   <label className="text-xs font-black uppercase tracking-widest">Clock Format</label>
                                   <select value={clockFormat} onChange={e => setClockFormat(e.target.value)} className="w-full px-4 py-3 border-4 border-black font-bold uppercase">
                                       <option value="12h">12-HOUR (AM/PM)</option>
                                       <option value="24h">24-HOUR</option>
                                   </select>
                              </div>

                              <div className="space-y-2">
                                   <label className="text-xs font-black uppercase tracking-widest">Base Font Family</label>
                                   <select value={fontFamily} onChange={e => setFontFamily(e.target.value)} className="w-full px-4 py-3 border-4 border-black font-bold uppercase">
                                       <option value="sans">SANS SERIF (MODERN)</option>
                                       <option value="serif">SERIF (ELEGANT)</option>
                                       <option value="mono">MONOSPACE (TECHNICAL)</option>
                                   </select>
                              </div>

                              <div className="space-y-2">
                                   <label className="text-xs font-black uppercase tracking-widest">System Notification Volume</label>
                                   <input type="range" min="0" max="100" value={soundVolume} onChange={e => setSoundVolume(Number(e.target.value))} className="w-full accent-black h-2 bg-gray-200 cursor-pointer" />
                                   <div className="text-xs font-bold">{soundVolume}%</div>
                              </div>
                          </div>

                          {/* Right Column Configs */}
                          <div className="space-y-6">
                              <div className="space-y-2">
                                   <label className="text-xs font-black uppercase tracking-widest">UI Accent Color</label>
                                   <select value={primaryColor} onChange={e => setPrimaryColor(e.target.value)} className="w-full px-4 py-3 border-4 border-black font-bold uppercase">
                                       <option value="blue">ELECTRIC BLUE</option>
                                       <option value="red">ALERT RED</option>
                                       <option value="green">FOCUS GREEN</option>
                                       <option value="yellow">SUN YELLOW</option>
                                   </select>
                              </div>

                              <div className="space-y-2">
                                   <label className="text-xs font-black uppercase tracking-widest">Dashboard Background Style</label>
                                   <select value={backgroundStyle} onChange={e => setBackgroundStyle(e.target.value)} className="w-full px-4 py-3 border-4 border-black font-bold uppercase">
                                       <option value="solid">SOLID COLOR</option>
                                       <option value="grid">TECHNICAL GRID</option>
                                       <option value="dots">SUBTLE DOTS</option>
                                   </select>
                              </div>

                              <div className="space-y-2">
                                   <label className="text-xs font-black uppercase tracking-widest">Show Weather Widget</label>
                                   <select value={showWeather ? "true" : "false"} onChange={e => setShowWeather(e.target.value === "true")} className="w-full px-4 py-3 border-4 border-black font-bold uppercase cursor-pointer focus:outline-none focus:bg-white shadow-[4px_4px_0px_#000]">
                                       <option value="true">YES, SHOW WEATHER</option>
                                       <option value="false">NO, HIDE IT</option>
                                   </select>
                              </div>

                              <div className="space-y-2">
                                   <label className="text-xs font-black uppercase tracking-widest">Show Quick Notes Widget</label>
                                   <select value={showQuickNotes ? "true" : "false"} onChange={e => setShowQuickNotes(e.target.value === "true")} className="w-full px-4 py-3 border-4 border-black font-bold uppercase cursor-pointer focus:outline-none focus:bg-white shadow-[4px_4px_0px_#000]">
                                       <option value="true">YES, SHOW QUICK NOTES</option>
                                       <option value="false">NO, HIDE IT</option>
                                   </select>
                              </div>

                              <div className="space-y-2">
                                   <label className="text-xs font-black uppercase tracking-widest">Show Pomodoro Timer</label>
                                   <select value={showPomodoro ? "true" : "false"} onChange={e => setShowPomodoro(e.target.value === "true")} className="w-full px-4 py-3 border-4 border-black font-bold uppercase cursor-pointer focus:outline-none focus:bg-white shadow-[4px_4px_0px_#000]">
                                       <option value="true">YES, SHOW POMODORO</option>
                                       <option value="false">NO, HIDE IT</option>
                                   </select>
                              </div>

                              {showWeather && (
                                  <div className="space-y-4">
                                       <label className="text-xs font-black uppercase tracking-widest">Weather Location</label>
                                       
                                       <div className="flex gap-2">
                                           <input 
                                               type="text" 
                                               value={weatherLocation} onChange={(e) => {
                                                  setWeatherLocation(e.target.value);
                                                  searchCities(e.target.value);
                                               }}
                                               className="flex-1 px-4 py-3 border-4 border-black font-bold uppercase"
                                               placeholder="SEARCH CITY..."
                                           />
                                           <button 
                                              type="button"
                                              onClick={detectLocation}
                                              className="px-4 py-3 border-4 border-black font-black uppercase hover:bg-yellow-100 transition shadow-[4px_4px_0px_#ccc]"
                                              disabled={detectingLoc}
                                           >
                                              {detectingLoc ? "Wait..." : "Detect"}
                                           </button>
                                       </div>
                                       
                                       {cityResults.length > 0 && (
                                           <div className="border-4 border-black bg-white max-h-40 overflow-y-auto mt-2">
                                              {cityResults.map((c: any, i: number) => (
                                                  <div 
                                                     key={i} 
                                                     className="p-3 border-b-2 border-black border-dashed hover:bg-yellow-100 cursor-pointer font-bold text-sm uppercase"
                                                     onClick={() => {
                                                        setWeatherLocation(`${c.name}, ${c.admin1 || c.country}`);
                                                        setCityResults([]);
                                                        updateUserContext({ weatherLocation: `${c.name}, ${c.admin1 || c.country}`, lat: c.latitude, lon: c.longitude });
                                                     }}
                                                  >
                                                     {c.name}, {c.admin1 ? `${c.admin1}, ` : ''}{c.country}
                                                  </div>
                                              ))}
                                           </div>
                                       )}
                                  </div>
                              )}
                          </div>
                    </div>

                    <div className="space-y-2 mt-4 pt-4 border-t-2 border-black border-dashed">
                         <label className="text-xs font-black uppercase tracking-widest">Primary Daily Goal</label>
                        <input 
                            type="text" 
                            value={dailyGoal} onChange={(e) => setDailyGoal(e.target.value)}
                            className="w-full px-4 py-3 border-4 border-black font-bold uppercase"
                        />
                    </div>
                </div>

                {/* Profile  Editor */}
                <div className="md:col-span-2 p-8 border-4 border-black shadow-[8px_8px_0px_#000] bg-[#F8F9FA] space-y-6">
                    <h3 className="text-2xl font-black uppercase tracking-widest border-b-4 border-black pb-2">Learning Profile</h3>
                    
                    <div className="space-y-4 pt-2 border-b-4 border-black pb-6 border-dashed">
                         <label className="text-xs font-black uppercase tracking-widest opacity-60">Profile Avatar</label>
                         <div className="flex gap-4">
                               {avatars.map((a, i) => (
                                   <div 
                                       key={i} 
                                       onClick={() => setAvatar(a)}
                                       className={`w-16 h-16 rounded-full cursor-pointer border-4 transition-transform ${avatar === a ? 'border-blue-600 scale-110 shadow-[4px_4px_0px_#ccc]' : 'border-black hover:scale-105'} bg-gray-100 flex items-center justify-center`}
                                   >
                                       <img src={a} alt="avatar option" className="w-12 h-12 object-contain" />
                                   </div>
                               ))}
                         </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                        <div className="space-y-2">
                             <label className="text-xs font-black uppercase tracking-widest opacity-60">Study Goals</label>
                            <input 
                                type="text" 
                                value={studyGoals} 
                                onChange={(e) => setStudyGoals(e.target.value)}
                                className="w-full px-4 py-3 border-4 border-black font-bold uppercase focus:outline-none focus:bg-white shadow-[4px_4px_0px_#000]"
                                placeholder="E.G., PASS BAR EXAM"
                            />
                        </div>
                        <div className="space-y-2">
                             <label className="text-xs font-black uppercase tracking-widest opacity-60">Current Subjects</label>
                            <input 
                                type="text" 
                                value={subjects} 
                                onChange={(e) => setSubjects(e.target.value)}
                                className="w-full px-4 py-3 border-4 border-black font-bold uppercase focus:outline-none focus:bg-white shadow-[4px_4px_0px_#000]"
                                placeholder="E.G., MATH, HISTORY"
                            />
                        </div>
                        <div className="space-y-2 md:col-span-2">
                             <label className="text-xs font-black uppercase tracking-widest opacity-60">Learning Style</label>
                             <select 
                                 value={learningStyle} 
                                 onChange={(e) => setLearningStyle(e.target.value)}
                                 className="w-full px-4 py-3 border-4 border-black font-bold uppercase focus:outline-none focus:bg-white shadow-[4px_4px_0px_#000] cursor-pointer"
                             >
                                 <option value="" disabled>SELECT A STYLE</option>
                                 <option value="visual">VISUAL (IMAGES, SPATIAL)</option>
                                 <option value="auditory">AUDITORY (SOUND, MUSIC)</option>
                                 <option value="reading">READING/WRITING (TEXT, LISTS)</option>
                                 <option value="kinesthetic">KINESTHETIC (PHYSICAL, TOUCH)</option>
                             </select>
                        </div>
                    </div>
                    
                    <div className="pt-6 flex justify-between items-center border-t-4 border-black border-dashed mt-6">
                         <div className="flex gap-4">
                             <button onClick={saveSettings} className="bg-black text-white px-6 py-4 font-black uppercase tracking-widest border-4 border-black hover:bg-yellow-400 hover:text-black transition shadow-[4px_4px_0px_#ccc] flex items-center gap-2">
                                 <Save size={20} /> SAVE
                             </button>
                             <button onClick={handlePasswordReset} className="bg-white text-black px-6 py-4 font-black uppercase tracking-widest border-4 border-black hover:bg-gray-200 transition shadow-[4px_4px_0px_#ccc] flex items-center gap-2">
                                 <Key size={20} /> RESET PASS
                             </button>
                         </div>

                         <button onClick={logout} className="bg-red-500 text-white px-8 py-4 font-black uppercase tracking-widest border-4 border-black hover:bg-red-600 transition shadow-[4px_4px_0px_#ccc] flex items-center gap-2">
                             <UserMinus size={20} /> LOGOUT
                         </button>
                    </div>
                </div>
            </div>

            {/* Account Activity View */}
            <div className="border-4 border-black bg-white shadow-[8px_8px_0px_#000]">
                <div className="p-6 border-b-4 border-black bg-blue-300 flex items-center gap-4">
                    <Activity size={28} className="text-black" />
                    <h3 className="text-2xl font-black uppercase tracking-tighter">Account Activity</h3>
                </div>
                <div className="p-6">
                     {activities.length === 0 ? (
                         <p className="text-sm font-bold opacity-60 uppercase">No recent activity.</p>
                     ) : (
                         <div className="space-y-4 max-h-64 overflow-y-auto pr-2">
                             {activities.map((act) => (
                                 <div key={act.id} className="flex justify-between items-center border-b-2 border-black border-dashed pb-2">
                                     <span className="font-bold text-sm uppercase">{act.action}</span>
                                     <span className="text-xs opacity-60 font-black uppercase">{new Date(act.timestamp).toLocaleString()}</span>
                                 </div>
                             ))}
                         </div>
                     )}
                </div>
            </div>

            {/* Danger Zone */}
            <div className="border-4 border-black bg-white shadow-[8px_8px_0px_#000]">
                <div className="p-6 border-b-4 border-black bg-red-400 flex items-center gap-4">
                    <Trash2 size={28} className="text-white" />
                    <h3 className="text-2xl font-black uppercase tracking-tighter text-white">Danger Zone</h3>
                </div>
                <div className="p-6 space-y-4">
                     <p className="text-sm font-bold uppercase opacity-80 leading-relaxed max-w-2xl">
                         Deleting your account will remove all of your tasks, friends, messages, and settings. This action cannot be undone.
                     </p>
                     <button onClick={deleteAccount} className="bg-red-500 text-white px-8 py-4 font-black uppercase tracking-widest border-4 border-black hover:bg-red-600 transition shadow-[4px_4px_0px_#ccc] flex items-center gap-2">
                         <Trash2 size={20} /> DELETE ACCOUNT
                     </button>
                </div>
            </div>
        </div>
    );
}
