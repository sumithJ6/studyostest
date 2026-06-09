import { useState, useEffect, useRef } from "react";
import { io, Socket } from "socket.io-client";
import { useAuth } from "../lib/AuthContext";
import { Users, Upload, PenTool, Eraser, Trash2, Download, Type, Paintbrush, Grid3X3, FileText, Send, Square } from "lucide-react";
import axios from "axios";

export default function CollaborativeCanvas() {
  const { user } = useAuth();
  const [socket, setSocket] = useState<Socket | null>(null);
  const [roomId, setRoomId] = useState("study-group-alpha");
  const [roomInput, setRoomInput] = useState("study-group-alpha");
  const [mode, setMode] = useState<"text" | "canvas">("canvas");
  
  // Text Notes State
  const [text, setText] = useState("");
  
  // Canvas State
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [color, setColor] = useState("#000000");
  const [bgColor, setBgColor] = useState("#ffffff");
  const [brushSize, setBrushSize] = useState(5);
  const [isEraser, setIsEraser] = useState(false);
  const [showGrid, setShowGrid] = useState(false);

  // Invite State
  const [friends, setFriends] = useState<{id: string, name: string}[]>([]);
  const [showInviteMenu, setShowInviteMenu] = useState(false);
  const [invitedStatus, setInvitedStatus] = useState<Record<string, boolean>>({});

  const fetchFriends = () => {
    if (user?.id) {
       axios.get(`/api/friends/${user.id}`).then(res => setFriends(res.data)).catch(e => console.error(e));
    }
  };

  useEffect(() => {
    fetchFriends();
  }, [user]);

  useEffect(() => {
    const newSocket = io(window.location.origin);
    setSocket(newSocket);

    newSocket.on("connect", () => {
      newSocket.emit("join-room", roomId);
    });

    newSocket.on("note-updated", (data) => {
      setText(data.content);
    });

    newSocket.on("canvas-draw", (data) => {
      drawOnCanvas(data.x0, data.y0, data.x1, data.y1, data.color, data.size, false);
    });

    newSocket.on("canvas-clear", () => {
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext("2d");
        ctx?.clearRect(0, 0, canvas.width, canvas.height);
      }
    });

    return () => {
      newSocket.disconnect();
    };
  }, [roomId]);

  const [directInviteId, setDirectInviteId] = useState("");

  const joinRoom = (e: React.FormEvent) => {
    e.preventDefault();
    if (roomInput.trim()) setRoomId(roomInput.trim());
  };

  const createRoom = () => {
    const newRoomId = Math.random().toString(36).substring(2, 9).toUpperCase();
    setRoomId(newRoomId);
    setRoomInput(newRoomId);
  };

  const inviteDirect = (e: React.FormEvent) => {
      e.preventDefault();
      if (!directInviteId.trim()) return;
      inviteFriend(directInviteId.trim());
      setDirectInviteId("");
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setText(val);
    if (socket && user) {
      socket.emit("note-update", { roomId, content: val, updatedBy: user.email });
    }
  };

  const inviteFriend = (friendId: string) => {
      setInvitedStatus(prev => ({ ...prev, [friendId]: true }));
      if (socket && user) {
          socket.emit("send-message", {
              from: user.id,
              to: friendId,
              content: `Come join my Live Collab! Room ID: ${roomId}`,
              senderName: user.name
          });
      }
      setTimeout(() => setShowInviteMenu(false), 2000);
  };

  const currentPos = useRef({ x: 0, y: 0 });

  const getCoordinates = (e: React.MouseEvent | React.TouchEvent | MouseEvent | TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    if ('touches' in e) {
        return {
            x: (e.touches[0].clientX - rect.left) * scaleX,
            y: (e.touches[0].clientY - rect.top) * scaleY
        };
    }
    return {
        x: ((e as React.MouseEvent).clientX - rect.left) * scaleX,
        y: ((e as React.MouseEvent).clientY - rect.top) * scaleY
    };
  };

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    setIsDrawing(true);
    const { x, y } = getCoordinates(e);
    currentPos.current = { x, y };
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;
    const { x, y } = getCoordinates(e);
    const drawColor = isEraser ? bgColor : color;
    
    drawOnCanvas(currentPos.current.x, currentPos.current.y, x, y, drawColor, brushSize, true);
    currentPos.current = { x, y };
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const drawOnCanvas = (x0: number, y0: number, x1: number, y1: number, strokeColor: string, size: number, emit: boolean) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = size;
    ctx.lineCap = "round";
    ctx.stroke();
    ctx.closePath();

    if (!emit || !socket) return;
    socket.emit("canvas-draw", { x0, y0, x1, y1, color: strokeColor, size, roomId });
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext("2d");
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
      socket?.emit("canvas-clear", { roomId });
    }
  };

  const downloadCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    // Create a temporary canvas to draw background color
    const tempCanvas = document.createElement("canvas");
    tempCanvas.width = canvas.width;
    tempCanvas.height = canvas.height;
    const ctx = tempCanvas.getContext("2d");
    if (ctx) {
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, tempCanvas.width, tempCanvas.height);
      ctx.drawImage(canvas, 0, 0);
      const dataUrl = tempCanvas.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = `whiteboard-${roomId}.png`;
      a.click();
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type === "application/pdf") {
      const formData = new FormData();
      formData.append("pdfFile", file);
      axios.post("/api/extract-pdf", formData)
        .then(res => {
           const newText = text + (text ? "\n\n" : "") + `[Uploaded ${file.name}]:\n${res.data.text}`;
           setText(newText);
           socket?.emit("note-update", { roomId, content: newText, updatedBy: user?.email });
        })
        .catch(err => alert("Failed to parse PDF"));
    } else {
      const reader = new FileReader();
      reader.onload = (event) => {
        const content = event.target?.result;
        if (typeof content === "string") {
            const newText = text + (text ? "\n\n" : "") + `[Uploaded ${file.name}]:\n${content}`;
            setText(newText);
            socket?.emit("note-update", { roomId, content: newText, updatedBy: user?.email });
        }
      };
      reader.readAsText(file);
    }
    e.target.value = '';
  };

  return (
    <div className="p-8 max-w-6xl mx-auto h-full flex flex-col w-full flex-1">
      {/* HEADER & ROOM SELECT (Feature 1) */}
      <div className="flex justify-between items-center bg-yellow-300 p-6 border-4 border-black shadow-[8px_8px_0px_#000] mb-8 shrink-0 flex-wrap gap-4">
        <div className="flex items-center space-x-4 text-black">
          <Users size={28} />
          <div>
            <h2 className="text-2xl font-black uppercase tracking-tighter">Live Collab</h2>
          </div>
        </div>
        
        <div className="flex items-center gap-2 flex-wrap">
            <button onClick={createRoom} type="button" className="bg-white text-black px-4 py-2 border-2 border-black font-black uppercase text-sm hover:bg-zinc-100 shadow-[4px_4px_0px_#000] hover:-translate-y-1 hover:-translate-x-1 transition">
                Create Room
            </button>
            <form onSubmit={joinRoom} className="flex items-center gap-2">
                <input 
                    type="text" 
                    value={roomInput}
                    onChange={e => setRoomInput(e.target.value)}
                    className="px-3 py-2 border-2 border-black font-bold uppercase text-sm w-48 shadow-[4px_4px_0px_#000]"
                    placeholder="SHAREPASS OR ROOM"
                />
                <button type="submit" className="bg-black text-white px-4 py-2 border-2 border-black font-black uppercase text-sm hover:bg-zinc-800 shadow-[4px_4px_0px_#000] hover:-translate-y-1 hover:-translate-x-1 transition">
                    Join
                </button>
            </form>
        </div>

        <div className="flex items-center gap-4 relative">
            <button 
                onClick={() => setShowInviteMenu(!showInviteMenu)}
                className="bg-purple-600 text-white font-black px-4 py-2 uppercase text-sm border-2 border-black hover:bg-purple-700 shadow-[4px_4px_0px_#000] hover:-translate-y-1 hover:-translate-x-1 transition"
            >
                Invite
            </button>
            {showInviteMenu && (
                <div className="absolute top-12 right-0 bg-white border-4 border-black p-2 shadow-[8px_8px_0px_#000] w-64 z-50">
                    <div className="flex justify-between items-center mb-1">
                        <h3 className="text-xs font-black uppercase">Direct Invite</h3>
                        <button onClick={fetchFriends} type="button" className="text-[10px] uppercase font-bold underline">Refresh</button>
                    </div>
                    <form onSubmit={inviteDirect} className="mb-2 pb-2 border-b-2 border-black">
                         <div className="flex gap-1">
                             <input 
                                 type="text" 
                                 value={directInviteId}
                                 onChange={e => setDirectInviteId(e.target.value)}
                                 placeholder="SHAREPASS ID..." 
                                 className="flex-1 w-full text-xs p-1 border-2 border-black font-bold uppercase"
                             />
                             <button type="submit" className="bg-black text-white p-1 border-2 border-black">
                                 <Send size={14} />
                             </button>
                         </div>
                    </form>
                    <h3 className="text-xs font-black uppercase mb-2 border-b-2 border-black pb-1">Or Pick Friend</h3>
                    {friends.length === 0 ? (
                        <p className="text-xs font-bold opacity-50 p-2">No friends found.</p>
                    ) : (
                        friends.map(f => (
                            <button 
                                key={f.id}
                                onClick={() => inviteFriend(f.id)}
                                disabled={invitedStatus[f.id]}
                                className="w-full text-left p-2 border-2 border-transparent hover:border-black hover:bg-yellow-100 font-bold uppercase text-xs transition disabled:opacity-50"
                            >
                                {f.name} {invitedStatus[f.id] && " (Invited)"}
                            </button>
                        ))
                    )}
                </div>
            )}
            <div className="text-xs flex items-center gap-2 font-black text-black bg-white px-4 py-2 border-2 border-black tracking-widest uppercase shadow-[4px_4px_0px_#000]">
                <span className="w-3 h-3 rounded-full bg-green-500 animate-pulse border border-black"></span>
                ROOM: {roomId}
            </div>
        </div>
      </div>

      {/* TOOLBAR (Features 2-11) */}
      <div className="bg-white border-4 border-black p-4 shadow-[8px_8px_0px_#000] mb-8 flex items-center justify-between shrink-0 overflow-x-auto">
         <div className="flex items-center gap-4">
            {/* Mode Toggle */}
            <div className="flex border-2 border-black font-black uppercase text-xs">
                <button 
                  onClick={() => setMode("canvas")}
                  className={`px-4 py-2 flex items-center gap-2 ${mode === 'canvas' ? 'bg-black text-white' : 'bg-white text-black hover:bg-zinc-100'}`}
                >
                    <Paintbrush size={16} /> Canvas
                </button>
                <button 
                  onClick={() => setMode("text")}
                  className={`px-4 py-2 flex items-center gap-2 border-l-2 border-black ${mode === 'text' ? 'bg-black text-white' : 'bg-white text-black hover:bg-zinc-100'}`}
                >
                    <FileText size={16} /> Notes
                </button>
            </div>
            
            <div className="h-8 w-1 bg-black"></div>

            {mode === 'canvas' && (
                <>
                    <input type="color" value={color} onChange={e => { setColor(e.target.value); setIsEraser(false); }} className="w-10 h-10 cursor-pointer border-2 border-black p-0" title="Pen Color" />
                    <input type="color" value={bgColor} onChange={e => setBgColor(e.target.value)} className="w-10 h-10 cursor-pointer border-2 border-black p-0" title="Background Color" />
                    
                    <input type="range" min="1" max="50" value={brushSize} onChange={e => setBrushSize(parseInt(e.target.value))} className="w-24 border-2 border-black h-2 bg-black appearance-none cursor-pointer" title="Brush Size" />
                    
                    <button onClick={() => setIsEraser(!isEraser)} className={`p-2 border-2 border-black ${isEraser ? 'bg-yellow-300' : 'bg-white hover:bg-zinc-100'}`} title="Eraser">
                        <Eraser size={20} />
                    </button>

                    <button onClick={() => setShowGrid(!showGrid)} className={`p-2 border-2 border-black ${showGrid ? 'bg-yellow-300' : 'bg-white hover:bg-zinc-100'}`} title="Toggle Grid">
                        <Grid3X3 size={20} />
                    </button>
                    
                    <button onClick={clearCanvas} className="p-2 border-2 border-black bg-red-500 hover:bg-red-600 text-white" title="Clear Canvas">
                        <Trash2 size={20} />
                    </button>

                    <button onClick={downloadCanvas} className="p-2 border-2 border-black bg-green-500 hover:bg-green-600 text-white" title="Download Canvas">
                        <Download size={20} />
                    </button>
                </>
            )}

            {mode === 'text' && (
                <label className="cursor-pointer text-xs flex items-center gap-2 font-black text-white bg-blue-600 px-4 py-2 border-2 border-black tracking-widest uppercase hover:-translate-y-1 hover:-translate-x-1 shadow-[4px_4px_0px_#000] transition">
                    <input type="file" className="hidden" accept=".txt,.md,.pdf" onChange={handleFileUpload} />
                    <Upload size={16} /> Device Notes Upload
                </label>
            )}
         </div>
      </div>
      
      {/* WORKSPACE */}
      <div className="flex-1 w-full bg-[#f4f4f4] border-4 border-black shadow-[8px_8px_0px_#000] relative overflow-hidden flex flex-col">
        {mode === 'canvas' ? (
            <div 
                className="flex-1 w-full h-full cursor-crosshair relative"
                style={{ backgroundColor: bgColor }}
            >
                {showGrid && (
                    <div className="absolute inset-0 pointer-events-none opacity-20" style={{ backgroundImage: `linear-gradient(${color} 1px, transparent 1px), linear-gradient(90deg, ${color} 1px, transparent 1px)`, backgroundSize: '40px 40px' }}></div>
                )}
                {/* 
                  Using fixed resolution for simplicity, could be dynamic 
                  but 1600x900 is enough for desktop. CSS scaling handles fit.
                */}
                <canvas
                    ref={canvasRef}
                    width={1600}
                    height={900}
                    style={{ width: '100%', height: '100%' }}
                    className="absolute top-0 left-0 touch-none"
                    onMouseDown={startDrawing}
                    onMouseMove={draw}
                    onMouseUp={stopDrawing}
                    onMouseLeave={stopDrawing}
                    onTouchStart={startDrawing}
                    onTouchMove={draw}
                    onTouchEnd={stopDrawing}
                    onTouchCancel={stopDrawing}
                />
            </div>
        ) : (
            <textarea
                value={text}
                onChange={handleTextChange}
                placeholder="START TYPING YOUR SHARED NOTES HERE..."
                className="flex-1 w-full p-8 text-black leading-relaxed focus:outline-none focus:bg-yellow-50 resize-none font-bold shadow-inner"
            />
        )}
      </div>
    </div>
  );
}
