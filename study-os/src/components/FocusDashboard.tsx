import { useState, useEffect } from "react";
import { Cloud, Search, Play, GripHorizontal, Layout } from "lucide-react";
import axios from "axios";
import { useAuth } from "../lib/AuthContext";
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, rectSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

function SortableWidgetWrapper({ id, children, borderClass, shadowClass, widgetBg }: { id: string, children: any, borderClass: string, shadowClass: string, widgetBg: string }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : 1,
  };

  return (
    <div 
      ref={setNodeRef} 
      style={style} 
      className={`border-4 ${borderClass} p-6 ${widgetBg} ${isDragging ? "shadow-2xl scale-105" : shadowClass} flex flex-col bg-white relative transition-all`}
    >
        {children(listeners, attributes)}
    </div>
  );
}

export default function FocusDashboard() {
  const { user, updateUserContext } = useAuth();
  const [time, setTime] = useState(new Date());
  
  // YTMusic
  const [songQuery, setSongQuery] = useState("lofi hip hop");
  const [songs, setSongs] = useState<any[]>([]);
  const [activeSong, setActiveSong] = useState<any>(null);

   const [widgets, setWidgets] = useState<string[]>([]);
   const [weatherData, setWeatherData] = useState<{temp: number, desc: string, icon: any} | null>(null);

  const fetchWeather = async () => {
     if (!user?.lat || !user?.lon) return;
     try {
         const res = await axios.get(`https://api.open-meteo.com/v1/forecast?latitude=${user.lat}&longitude=${user.lon}&current_weather=true&temperature_unit=fahrenheit`);
         const { temperature, weathercode } = res.data.current_weather;
         
         const weatherDescriptions: Record<number, string> = {
            0: "Clear sky", 1: "Mainly clear", 2: "Partly cloudy", 3: "Overcast",
            45: "Fog", 48: "Depositing rime fog", 51: "Light drizzle", 53: "Moderate drizzle",
            55: "Dense drizzle", 61: "Slight rain", 63: "Moderate rain", 65: "Heavy rain",
            71: "Slight snow", 73: "Moderate snow", 75: "Heavy snow", 95: "Thunderstorm"
         };
         setWeatherData({
            temp: temperature,
            desc: weatherDescriptions[weathercode] || "Unknown",
            icon: <Cloud size={32} />
         });
     } catch(e) {
         console.error("Weather error", e);
     }
  };

  useEffect(() => {
     if (user?.showWeather) fetchWeather();
  }, [user?.lat, user?.lon, user?.showWeather]);

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!user) return;
    let base = user.dashboardWidgets || ['goal', 'music'];
    if (user.showWeather && !base.includes('weather')) base.push('weather');
    if (!user.showWeather) base = base.filter(w => w !== 'weather');
    
    // Ensure all existing widgets are valid
    base = base.filter(w => ['goal', 'music', 'weather'].includes(w));
    
    const currStr = widgets.join(',');
    const newStr = base.join(',');
    if (currStr !== newStr) {
      setWidgets(base);
    }
  }, [user, user?.showWeather, user?.dashboardWidgets]);

  const searchSongs = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
       const res = await axios.get(`/api/ytmusic/search?q=${encodeURIComponent(songQuery)}`);
       setSongs(res.data);
       if (res.data.length > 0 && !activeSong) {
          setActiveSong(res.data[0]);
       }
    } catch (err) {
       console.error(err);
    }
  };

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = (event: any) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      setWidgets((items) => {
        const oldIndex = items.indexOf(active.id as string);
        const newIndex = items.indexOf(over.id as string);
        const newArray = arrayMove(items, oldIndex, newIndex);
        updateUserContext({ dashboardWidgets: newArray });
        return newArray;
      });
    }
  };

  if (!user) return null;

  // Apply theme configs
  const bgClass = user.theme === 'dark' ? 'bg-zinc-950 text-white' : 'bg-[#F8F9FA] text-black';
  const borderClass = user.theme === 'dark' ? 'border-zinc-700' : 'border-black';
  const widgetBg = user.theme === 'dark' ? 'bg-zinc-900 text-white' : 'bg-white text-black';
  const shadowClass = user.theme === 'dark' ? 'shadow-[8px_8px_0px_#27272a]' : 'shadow-[8px_8px_0px_#000]';
  const inputBg = user.theme === 'dark' ? 'bg-black text-white focus:bg-zinc-800' : 'bg-yellow-50 text-black focus:bg-yellow-100';

  let patternClass = "";
  if (user.backgroundStyle === "grid") {
     patternClass = "bg-[length:40px_40px] bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)]";
  } else if (user.backgroundStyle === "dots") {
     patternClass = "bg-[radial-gradient(#80808033_2px,transparent_2px)] bg-[length:30px_30px]";
  }

  const fontFamily = user.fontFamily === "mono" ? "font-mono" : user.fontFamily === "serif" ? "font-serif" : "font-sans";

  const renderWidget = (id: string, listeners: any, attributes: any) => {
    if (id === 'goal') {
      return (
        <>
            <div className={`flex items-center gap-4 border-b-4 ${borderClass} pb-4 mb-4`}>
               <div {...listeners} {...attributes} className="cursor-grab active:cursor-grabbing p-1 opacity-50 hover:opacity-100 transition"><GripHorizontal /></div>
               <Layout size={32} />
               <h2 className="text-2xl font-black uppercase">Primary Goal</h2>
            </div>
            <div className="text-sm font-bold uppercase tracking-widest opacity-70 mb-4">Focus Goal set in Settings:</div>
            <textarea 
                className={`w-full flex-1 p-4 font-bold border-4 ${borderClass} resize-none h-32 outline-none ${inputBg}`}
                defaultValue={user.dailyGoal}
                placeholder="WRITE YOUR ONE GOAL HERE..."
            ></textarea>
        </>
      );
    }
    if (id === 'music') {
      return (
        <>
            <div className={`flex items-center gap-4 border-b-4 ${borderClass} pb-4 mb-4`}>
               <div {...listeners} {...attributes} className="cursor-grab active:cursor-grabbing p-1 opacity-50 hover:opacity-100 transition"><GripHorizontal /></div>
               <Play size={32} />
               <h2 className="text-2xl font-black uppercase">YT Music</h2>
            </div>
            
            {activeSong ? (
               <div className="flex flex-col gap-4 mb-4 border-b-4 pb-4">
                   <iframe 
                      width="100%" 
                      height="80" 
                      src={`https://www.youtube.com/embed/${activeSong.videoId}?autoplay=1`} 
                      title="YouTube Music" 
                      frameBorder="0" 
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                      allowFullScreen
                   ></iframe>
                   <div className="text-sm font-bold uppercase tracking-widest truncate">{activeSong.name}</div>
                   <button onClick={() => setActiveSong(null)} className="text-xs border-2 border-black p-1 hover:bg-black hover:text-white transition">Stop / Clear</button>
               </div>
            ) : null}

            <div className="flex-1 overflow-y-auto max-h-40 mb-4 space-y-2">
               {songs.map((song: any, i: number) => (
                  <div key={i} className={`flex items-center justify-between p-2 border-2 ${borderClass} cursor-pointer hover:bg-yellow-100 text-black ${activeSong?.videoId === song.videoId ? 'bg-yellow-300' : 'bg-zinc-100'}`} onClick={() => setActiveSong(song)}>
                      <div className="truncate text-xs font-bold w-3/4">{song.name}</div>
                      <Play size={16} />
                  </div>
               ))}
               {songs.length === 0 && !activeSong && (
                  <div className="text-sm font-bold opacity-50 uppercase tracking-widest text-center mt-4">
                     Search to play music
                  </div>
               )}
            </div>

            <form onSubmit={searchSongs} className="flex gap-2 mt-auto text-black">
               <input 
                  type="text" 
                  value={songQuery}
                  onChange={e => setSongQuery(e.target.value)}
                  className={`flex-1 px-3 py-2 border-4 ${borderClass} font-bold uppercase text-xs outline-none ${inputBg}`}
                  placeholder="Search Songs..."
               />
               <button type="submit" className={`p-2 border-4 ${borderClass} font-black focus:outline-none focus:bg-zinc-200 transition bg-white text-black`}>
                  <Search size={20} />
               </button>
            </form>
        </>
      );
    }
    if (id === 'weather') {
      return (
        <>
            <div className={`flex items-center gap-4 border-b-4 ${borderClass} pb-4 mb-4`}>
               <div {...listeners} {...attributes} className="cursor-grab active:cursor-grabbing p-1 opacity-50 hover:opacity-100 transition"><GripHorizontal /></div>
               <Cloud size={32} />
               <h2 className="text-2xl font-black uppercase">Weather & Vibe</h2>
            </div>
            
            {weatherData ? (
               <>
                  <div className="flex justify-between items-start">
                     <div className="text-4xl font-black mb-2">{weatherData.temp}°F</div>
                     <button onClick={fetchWeather} className="text-xs font-bold uppercase underline opacity-50 hover:opacity-100">Refresh</button>
                  </div>
                  <div className="text-sm font-bold uppercase tracking-widest opacity-70">{weatherData.desc} in {user.weatherLocation || 'Earth'}</div>
               </>
            ) : (
               <div className="text-sm font-bold uppercase tracking-widest opacity-70">
                  {user.lat ? "Loading Weather..." : "Set Location in Settings"}
               </div>
            )}
            
            <div className="mt-6 text-xl italic font-serif opacity-80">"The secret of getting ahead is getting started."</div>
            <div className="mt-4 text-xs font-bold uppercase tracking-widest bg-yellow-300 text-black p-2 border-4 border-black w-fit">
              Study Vibe: Optimal
            </div>
        </>
      );
    }
    return null;
  };

  return (
    <div className={`w-full h-full flex flex-col p-8 overflow-y-auto pointer-events-auto ${bgClass} ${patternClass} ${fontFamily}`}>
       
       <div className="flex flex-col items-center justify-center py-12">
          <div className="text-7xl md:text-9xl font-black tracking-tighter" style={{ fontFamily: 'JetBrains Mono' }}>
             {time.toLocaleTimeString([], { hour: '2-digit', minute:'2-digit', hour12: user.clockFormat !== '24h' })}
          </div>
          <div className="text-xl font-bold opacity-60 tracking-widest uppercase mt-4">
             {time.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })}
          </div>
       </div>

       <div className="max-w-7xl mx-auto w-full flex-1 mb-8 relative">
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={widgets} strategy={rectSortingStrategy}>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 w-full">
                {widgets.map((wId) => (
                   <SortableWidgetWrapper key={wId} id={wId} borderClass={borderClass} shadowClass={shadowClass} widgetBg={widgetBg}>
                      {(listeners: any, attributes: any) => renderWidget(wId, listeners, attributes)}
                   </SortableWidgetWrapper>
                ))}
              </div>
            </SortableContext>
          </DndContext>
       </div>
    </div>
  );
}
