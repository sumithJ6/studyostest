import { useState, useEffect } from "react";
import { ShieldAlert, Send, Lock } from "lucide-react";
import { io, Socket } from "socket.io-client";
import { useAuth } from "../lib/AuthContext";
import MicrophoneButton from "./MicrophoneButton";

export default function AdminPanel() {
   const { user } = useAuth();
   const [socket, setSocket] = useState<Socket | null>(null);
   const [input, setInput] = useState("");
   const [pin, setPin] = useState("");
   const [isAuthenticated, setIsAuthenticated] = useState(false);
   const [error, setError] = useState("");

   useEffect(() => {
     if (!user || !isAuthenticated) return;
     const newSocket = io(window.location.origin);
     setSocket(newSocket);
     return () => { newSocket.disconnect(); }
   }, [user, isAuthenticated]);

   const sendBroadcast = (e: React.FormEvent) => {
       e.preventDefault();
       if (!input.trim() || !socket || !user) return;
       
       socket.emit("send-message", {
          from: user.id,
          to: "all",
          content: input,
          senderName: "SYSTEM ADMIN"
       });
       setInput("");
       alert("System Broadcast Sent!");
   };

   const handlePinSubmit = (e: React.FormEvent) => {
       e.preventDefault();
       if (pin === "6902") {
           setIsAuthenticated(true);
           setError("");
       } else {
           setError("INCORRECT PIN");
       }
   };

   if (!isAuthenticated) {
       return (
           <div className="p-12 text-center border-4 border-black border-dashed mt-12 bg-white max-w-xl mx-auto shadow-[8px_8px_0px_#000]">
               <Lock size={64} className="mx-auto mb-6 text-black" />
               <h2 className="text-3xl font-black uppercase tracking-tighter text-black mb-6">Restricted Area</h2>
               <form onSubmit={handlePinSubmit} className="flex flex-col gap-4">
                   <input 
                       type="password" 
                       value={pin}
                       onChange={e => setPin(e.target.value)}
                       placeholder="ENTER PIN..."
                       className="px-4 py-3 border-4 border-black font-bold focus:outline-none focus:bg-yellow-100 text-center text-xl tracking-widest"
                   />
                   {error && <div className="text-red-500 font-bold uppercase text-xs">{error}</div>}
                   <button type="submit" className="bg-black text-white px-8 py-4 font-black uppercase tracking-widest border-4 border-black hover:bg-blue-600 transition shadow-[4px_4px_0px_#ccc]">
                       AUTHORIZE
                   </button>
               </form>
           </div>
       );
   }

   return (
       <div className="flex-1 w-full overflow-y-auto p-8 max-w-4xl mx-auto mt-8">
           <div className="p-8 border-4 border-black shadow-[8px_8px_0px_#000] bg-white space-y-8">
                <div className="flex items-center gap-4 border-b-4 border-black pb-6 text-blue-600">
                    <ShieldAlert size={48} />
                    <h2 className="text-4xl font-black uppercase tracking-tighter">Admin Command Center</h2>
                </div>

                <div className="space-y-4">
                    <div className="bg-yellow-100 border-4 border-black p-6 font-bold uppercase text-sm leading-relaxed shadow-[4px_4px_0px_#000]">
                        Use the module below to dispatch global system notifications to all connected peer clients. Notifications appear immediately in their active chat feeds.
                    </div>
                    
                    <form onSubmit={sendBroadcast} className="flex flex-col gap-4 mt-8 bg-[#F8F9FA] p-6 border-4 border-black">
                         <label className="text-xs font-black uppercase tracking-widest">Global Broadcast Content</label>
                         <div className="relative">
                           <textarea 
                               value={input} onChange={e => setInput(e.target.value)}
                               placeholder="PRIORITY UPDATE: ..."
                               className="w-full px-4 py-3 border-4 border-black font-bold uppercase focus:outline-none focus:bg-white shadow-[4px_4px_0px_#000] h-32 resize-none"
                           />
                           <MicrophoneButton 
                             onTranscription={(text) => setInput(prev => prev + (prev ? " " : "") + text)}
                             className="absolute bottom-4 right-4 !p-2 !border-2"
                           />
                         </div>
                         <button type="submit" className="w-fit self-end bg-black text-white px-8 py-4 font-black uppercase tracking-widest border-4 border-black hover:bg-blue-600 transition shadow-[4px_4px_0px_#ccc] flex items-center gap-3">
                             <Send size={20} /> DISPATCH ALERTS
                         </button>
                    </form>
                </div>
           </div>
       </div>
   );
}
