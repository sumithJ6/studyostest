import { useState, useRef, useEffect } from "react";
import { Mic, MicOff } from "lucide-react";
import { useAuth } from "../lib/AuthContext";

interface MicrophoneButtonProps {
  onTranscription: (text: string) => void;
  className?: string;
}

export default function MicrophoneButton({ onTranscription, className = "" }: MicrophoneButtonProps) {
  const { user } = useAuth();
  const [isRecording, setIsRecording] = useState(false);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      
      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        onTranscription(transcript);
      };
      
      recognition.onerror = (event: any) => {
        console.error("Speech recognition error", event.error);
        setIsRecording(false);
      };

      recognition.onend = () => {
        setIsRecording(false);
      };
      
      recognitionRef.current = recognition;
    }
  }, [onTranscription]);

  const handleToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!recognitionRef.current) {
      alert("Speech Recognition API is not supported in this browser.");
      return;
    }
    
    if (isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
    } else {
      try {
        recognitionRef.current.start();
        setIsRecording(true);
      } catch (err) {
        console.error(err);
      }
    }
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      title={isRecording ? "Stop recording" : "Start Voice Typing"}
      className={`p-3 border-4 flex items-center justify-center transition hover:-translate-y-1 hover:-translate-x-1 hover:shadow-[4px_4px_0px_#000] focus:outline-none ${
        isRecording 
          ? 'bg-red-500 border-black text-white shadow-[4px_4px_0px_#000]' 
          : user?.theme === 'dark' 
            ? 'border-zinc-700 bg-zinc-800 hover:bg-zinc-700 text-white' 
            : 'border-black bg-white hover:bg-yellow-100 text-black'
      } ${className}`}
    >
      {isRecording ? <MicOff size={20} className="animate-pulse" /> : <Mic size={20} />}
    </button>
  );
}
