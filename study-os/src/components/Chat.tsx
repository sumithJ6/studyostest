import { useState, useEffect, useRef } from "react";
import { Send, Users, ShieldAlert, BadgeInfo, Upload, Edit2, Trash2, X, Check } from "lucide-react";
import axios from "axios";
import { useAuth } from "../lib/AuthContext";
import { io, Socket } from "socket.io-client";
import MicrophoneButton from "./MicrophoneButton";

interface Message {
    id: string;
    from: string;
    to: string; // "all" or specific friend's ID
    content: string;
    senderName: string;
    timestamp: number;
    edited?: boolean;
}

export default function Chat() {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [friends, setFriends] = useState<{id: string, name: string}[]>([]);
  const [input, setInput] = useState("");
  const [activeChat, setActiveChat] = useState<string>("all"); // "all" for global admin updates, or friendId
  const [socket, setSocket] = useState<Socket | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  const fetchData = async () => {
    if (!user) return;
    try {
        const [friendsRes, msgsRes] = await Promise.all([
             axios.get(`/api/friends/${user.id}`),
             axios.get(`/api/messages/${user.id}`)
        ]);
        setFriends(friendsRes.data);
        setMessages(msgsRes.data);
    } catch (e) {
        console.error("Failed to fetch chat data:", e);
    }
  };

  useEffect(() => {
    if (!user) return;
    
    fetchData();

    const newSocket = io(window.location.origin);
    setSocket(newSocket);

    newSocket.on("new-message", (msg: Message) => {
        // filter out messages that are not relevant to user
        if (msg.to === 'all' || msg.to === user.id || msg.from === user.id) {
            setMessages(prev => [...prev, msg]);
        }
    });

    newSocket.on("message-updated", (updatedMsg: Message) => {
        setMessages(prev => prev.map(m => m.id === updatedMsg.id ? updatedMsg : m));
    });

    newSocket.on("message-deleted", (msgId: string) => {
        setMessages(prev => prev.filter(m => m.id !== msgId));
    });

    return () => { newSocket.disconnect(); }
  }, [user]);

  useEffect(() => {
     endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, activeChat]);

  const sendMessage = (e: React.FormEvent) => {
      e.preventDefault();
      if (!input.trim() || !socket || !user) return;

      socket.emit("send-message", {
          from: user.id,
          to: activeChat,
          content: input,
          senderName: user.name
      });
      setInput("");
  };

  const deleteMessage = (id: string) => {
      if (!socket || !user) return;
      if (confirm("Delete this message?")) {
          socket.emit("delete-message", { messageId: id, userId: user.id });
      }
  };

  const startEdit = (m: Message) => {
      setEditingId(m.id);
      setEditContent(m.content);
  };

  const saveEdit = (id: string) => {
      if (!socket || !user || !editContent.trim()) return;
      socket.emit("edit-message", { messageId: id, newContent: editContent, userId: user.id });
      setEditingId(null);
      setEditContent("");
  };

  const cancelEdit = () => {
      setEditingId(null);
      setEditContent("");
  };

  const filteredMessages = messages.filter(m => {
      if (activeChat === "all") return m.to === "all";
      return (m.from === user?.id && m.to === activeChat) || (m.from === activeChat && m.to === user?.id);
  });

  return (
    <div className="flex h-full w-full max-w-6xl mx-auto border-4 border-black bg-white shadow-[8px_8px_0px_#000] my-8 overflow-hidden">
        {/* Sidebar */}
        <div className="w-1/3 border-r-4 border-black flex flex-col bg-[#F8F9FA]">
            <div className="p-6 border-b-4 border-black bg-yellow-300 flex justify-between items-center">
                <h2 className="text-2xl font-black uppercase tracking-tighter flex items-center gap-2">
                    <Users size={24} /> CHATS
                </h2>
                <button onClick={fetchData} className="text-xs font-bold uppercase underline hover:opacity-70">Refresh</button>
            </div>
            <div className="flex-1 overflow-y-auto">
                <button 
                  onClick={() => setActiveChat("all")}
                  className={`w-full p-4 border-b-4 border-black flex flex-col items-start gap-1 transition group hover:bg-black hover:text-white ${activeChat === "all" ? 'bg-black text-white' : 'bg-white text-black'}`}
                >
                    <div className="font-black uppercase tracking-widest text-lg flex items-center gap-2">
                        <ShieldAlert size={20} /> System Updates
                    </div>
                    <div className="text-xs font-bold opacity-60 uppercase">Admin Broadcasts</div>
                </button>
                {friends.map(f => (
                    <button 
                        key={f.id}
                        onClick={() => setActiveChat(f.id)}
                        className={`w-full p-4 border-b-4 border-black flex flex-col items-start gap-1 transition group hover:bg-black hover:text-white ${activeChat === f.id ? 'bg-black text-white' : 'bg-white text-black'}`}
                    >
                        <div className="font-black uppercase tracking-widest text-lg">{f.name}</div>
                        <div className="text-xs font-bold opacity-60 uppercase">Direct Message</div>
                    </button>
                ))}
                {friends.length === 0 && (
                    <div className="p-6 text-xs font-black uppercase opacity-40 text-center">
                        Add friends in Settings via Sharepass ID to start chatting.
                    </div>
                )}
            </div>
        </div>

        {/* Chat Area */}
        <div className="w-2/3 flex flex-col bg-white">
            <div className="p-6 border-b-4 border-black flex items-center gap-3">
                <BadgeInfo size={24} className="text-black" />
                <h3 className="text-xl font-black uppercase tracking-widest">
                    {activeChat === "all" ? "System Updates" : friends.find(f => f.id === activeChat)?.name || "Chat"}
                </h3>
            </div>
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {filteredMessages.length === 0 && (
                     <div className="p-8 text-center border-4 border-black border-dashed font-black uppercase tracking-widest opacity-50">No messages yet.</div>
                )}
                {filteredMessages.map(m => {
                    const isGlobal = m.to === "all";
                    const isMine = m.from === user?.id;
                    return (
                        <div key={m.id} className={`flex flex-col gap-1 ${isGlobal ? 'items-center' : (isMine ? 'items-end' : 'items-start')} group`}>
                            {!isMine && <div className="text-[10px] font-black uppercase opacity-50 tracking-widest">{m.senderName}</div>}
                            
                            {editingId === m.id ? (
                                <div className="flex flex-col gap-2 bg-yellow-100 p-4 border-4 border-black shadow-[4px_4px_0px_#ccc] w-full max-w-[80%]">
                                    <input 
                                        type="text" 
                                        value={editContent} 
                                        onChange={e => setEditContent(e.target.value)} 
                                        className="px-2 py-1 border-2 border-black font-semibold text-sm w-full outline-none"
                                        autoFocus
                                    />
                                    <div className="flex gap-2 justify-end">
                                        <button onClick={cancelEdit} className="p-1 bg-white border-2 border-black hover:bg-gray-200">
                                            <X size={16} />
                                        </button>
                                        <button onClick={() => saveEdit(m.id)} className="p-1 bg-black text-white border-2 border-black hover:bg-zinc-800">
                                            <Check size={16} />
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <div className="flex items-center gap-2 max-w-[80%]">
                                    {isMine && !isGlobal && (
                                        <div className="opacity-0 group-hover:opacity-100 transition-opacity flex flex-col gap-1">
                                            <button onClick={() => startEdit(m)} className="p-1 text-gray-500 hover:text-black transition">
                                                <Edit2 size={14} />
                                            </button>
                                            <button onClick={() => deleteMessage(m.id)} className="p-1 text-gray-500 hover:text-red-600 transition">
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    )}
                                    <div className={`px-6 py-4 border-4 border-black font-semibold text-sm ${
                                        isGlobal 
                                           ? 'bg-blue-600 text-white w-full text-center shadow-[4px_4px_0px_#ccc]' 
                                           : (isMine ? 'bg-black text-white shadow-[4px_4px_0px_#ccc]' : 'bg-yellow-300 text-black shadow-[4px_4px_0px_#000]')
                                    }`}>
                                        {m.content}
                                        {m.edited && <span className="text-[10px] opacity-70 ml-2 italic">(edited)</span>}
                                    </div>
                                </div>
                            )}
                        </div>
                    );
                })}
                <div ref={endRef} />
            </div>
            
            {/* Input area */}
            <div className={`p-6 border-t-4 border-black ${user?.theme === 'dark' ? 'bg-zinc-800' : 'bg-[#F8F9FA]'}`}>
                <form onSubmit={sendMessage} className="flex gap-4">
                    <input 
                        type="text" 
                        value={input} onChange={(e) => setInput(e.target.value)}
                        placeholder={(activeChat === "all" && !user?.isAdmin) ? "ONLY ADMINS CAN BROADCAST" : "TYPE A MESSAGE..."}
                        disabled={activeChat === "all" && !user?.isAdmin}
                        className={`flex-1 px-4 py-3 border-4 ${user?.theme === 'dark' ? 'border-zinc-700 bg-zinc-900 text-white focus:bg-zinc-800' : 'border-black bg-white focus:bg-yellow-100'} font-semibold focus:outline-none shadow-[4px_4px_0px_#000] disabled:opacity-50`}
                    />
                    <MicrophoneButton 
                        onTranscription={(text) => setInput(prev => prev + (prev ? " " : "") + text)}
                        className="shadow-[4px_4px_0px_#ccc] disabled:opacity-50"
                    />
                    <button 
                        type="submit"
                        disabled={activeChat === "all" && !user?.isAdmin || !input.trim()}
                        className="bg-black text-white px-6 py-3 font-black uppercase tracking-widest border-4 border-black hover:bg-yellow-400 hover:text-black transition shadow-[4px_4px_0px_#ccc] disabled:opacity-50"
                    >
                        <Send size={24} />
                    </button>
                </form>
            </div>
        </div>
    </div>
  );
}
