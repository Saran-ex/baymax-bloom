import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { LogOut, MessageCircle, Mic, MicOff, Sparkles, Send, Mail, X, Info, Heart } from "lucide-react";
import BaymaxScene from "@/components/BaymaxScene";

const baymaxQuotes = [
  '"Hello. I am Baymax, your personal healthcare companion."',
  '"On a scale of 1 to 10, how would you rate your pain?"',
  '"I will scan you now."',
  '"Are you satisfied with your care?"',
];

// Photo collage - using actual photos from assets
import photo1 from "@/components/assets/1.jpg";
import photo2 from "@/components/assets/2.jpg";
import photo3 from "@/components/assets/3.jpg";
import photo4 from "@/components/assets/4.jpg";
import photo5 from "@/components/assets/5.jpg";
import photo6 from "@/components/assets/6.jpg";
import photo7 from "@/components/assets/7.jpeg";
import photo8 from "@/components/assets/8.jpeg";

const collagePhotos = [
  { src: photo1, rotation: -6, x: "2%", y: "5%", size: "medium" },
  { src: photo2, rotation: 4, x: "78%", y: "3%", size: "medium" },
  { src: photo3, rotation: -5, x: "5%", y: "28%", size: "large" },
  { src: photo4, rotation: 8, x: "75%", y: "25%", size: "medium" },
  { src: photo5, rotation: -7, x: "3%", y: "55%", size: "medium" },
  { src: photo6, rotation: 5, x: "77%", y: "52%", size: "medium" },
  { src: photo7, rotation: -4, x: "6%", y: "78%", size: "small" },
  { src: photo8, rotation: 6, x: "73%", y: "75%", size: "large" },
];

type InteractionStatus = "idle" | "listening_to_user" | "processing" | "speaking";

const HomePage = () => {
  const navigate = useNavigate();
  const [currentQuote, setCurrentQuote] = useState(0);
  const [isListening, setIsListening] = useState(false);
  const [interactionStatus, setInteractionStatus] = useState<InteractionStatus>("idle");
  const [userTranscript, setUserTranscript] = useState("");
  const [aiResponse, setAiResponse] = useState("");
  const [textInput, setTextInput] = useState("");
  const [showExitModal, setShowExitModal] = useState(false);
  const [showMailbox, setShowMailbox] = useState(false);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    const handleMouseOut = (e: MouseEvent) => { 
      if (e.clientY <= 0) setShowExitModal(true); 
    };
    document.addEventListener("mouseleave", handleMouseOut);
    return () => document.removeEventListener("mouseleave", handleMouseOut);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      if (interactionStatus === "idle" && !textInput) {
        setCurrentQuote((prev) => (prev + 1) % baymaxQuotes.length);
      }
    }, 6000);
    return () => clearInterval(interval);
  }, [interactionStatus, textInput]);

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) return;
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = "en-US";
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript.toLowerCase().trim();
      if (interactionStatus === "idle") { 
        if (transcript.includes("baymax")) activateBaymax(); 
      } else if (interactionStatus === "listening_to_user") { 
        setUserTranscript(transcript); 
        if (transcript.length > 0) handleUserQuery(transcript); 
      }
    };
    recognition.onerror = (event: any) => {
      const ignorable = ["no-speech", "aborted"];
      if (!ignorable.includes(event.error)) {
        console.error("SpeechRecognition error:", event.error);
        setIsListening(false);
        setInteractionStatus("idle");
      }
    };
    recognition.onend = () => { if (isListening) recognition.start(); };
    recognitionRef.current = recognition;
  }, [interactionStatus, isListening]);

  const toggleMic = () => {
    if (isListening) { 
      recognitionRef.current?.stop(); 
      setIsListening(false); 
      setInteractionStatus("idle"); 
    } else {
      try {
        recognitionRef.current?.start();
        setIsListening(true);
      } catch (err) {
        console.error("Failed to start speech recognition:", err);
      }
    }
  };

  const activateBaymax = () => { 
    setInteractionStatus("listening_to_user"); 
    setUserTranscript(""); 
    speak("I am listening."); 
  };

  const handleUserQuery = async (query: string) => {
    if (!query.trim()) return;
    setInteractionStatus("processing"); 
    setTextInput("");
    try {
      const response = await fetch('https://baymax-bloom.onrender.com/api/chat', { 
        method: "POST", 
        headers: { "Content-Type": "application/json" }, 
        body: JSON.stringify({ message: query }) 
      });
      if (!response.ok) {
        throw new Error(`Server responded with ${response.status}`);
      }
      const data = await response.json();
      if (!data.reply) {
        throw new Error("Empty reply from server");
      }
      setAiResponse(data.reply); 
      speak(data.reply);
    } catch (error) {
      console.error("Chat request failed:", error);
      setAiResponse("System error."); 
      speak("I cannot connect to my healthcare database."); 
    }
  };

  const speak = (text: string) => {
    if (!("speechSynthesis" in window)) {
      console.warn("speechSynthesis not supported in this browser");
      return;
    }
    setInteractionStatus("speaking");
    const utter = new SpeechSynthesisUtterance(text);
    utter.onend = () => { 
      setInteractionStatus("idle"); 
      setUserTranscript(""); 
    };
    utter.onerror = (event) => {
      console.error("Speech synthesis error:", event.error);
      setInteractionStatus("idle");
      setUserTranscript("");
    };
    window.speechSynthesis.speak(utter);
  };

  // Get photo size class
  const getPhotoSize = (size: string) => {
    switch(size) {
      case "small": return "w-32 h-40";
      case "large": return "w-52 h-60";
      default: return "w-40 h-48";
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden baymax-gradient select-none">
      <BaymaxScene />

      {/* HEADER */}
      <motion.header className="absolute top-0 left-0 right-0 z-20 flex items-center justify-between p-6">
        <div className="font-bold text-slate-800 text-xl">Baymax</div>
        <div className="flex gap-4 items-center">
          <motion.button 
            animate={{ y: [0, -8, 0] }} 
            transition={{ duration: 2, repeat: Infinity }} 
            onClick={() => setShowMailbox(true)} 
            className="p-3 rounded-full bg-blue-500 text-white shadow-xl relative"
          >
            <Mail className="w-6 h-6" />
            <motion.div 
              className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-white"
              animate={{ scale: [1, 1.3, 1] }}
              transition={{ duration: 1, repeat: Infinity }}
            />
          </motion.button>
          <button onClick={toggleMic} className="p-2 rounded-full bg-white/50 backdrop-blur-md">
            {isListening ? <Mic className="w-6 h-6" /> : <MicOff className="w-6 h-6 text-slate-500" />}
          </button>
        </div>
      </motion.header>

      {/* EXIT MODAL */}
      <AnimatePresence>
        {showExitModal && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }} 
            className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-md"
          >
            <div className="bg-white rounded-[2rem] p-10 max-w-md text-center shadow-2xl">
              <Info className="w-16 h-16 text-blue-500 mx-auto mb-6" />
              <h2 className="text-2xl font-bold mb-4">Wait a moment...</h2>
              <p className="text-slate-600 mb-8 italic">
                "I cannot deactivate until you are satisfied with your care. Steve has a message for you."
              </p>
              <button 
                onClick={() => { setShowExitModal(false); setShowMailbox(true); }} 
                className="w-full py-4 bg-blue-600 text-white rounded-2xl font-bold text-lg mb-4 shadow-lg hover:bg-blue-700 transition-colors"
              >
                Open Message 📧
              </button>
              <button 
                onClick={() => setShowExitModal(false)} 
                className="w-full py-4 bg-slate-100 text-slate-600 rounded-2xl font-bold"
              >
                I'll Stay
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ============================================ */}
      {/* MAILBOX PAGE - PHOTO COLLAGE LETTER */}
      {/* ============================================ */}
      <AnimatePresence>
        {showMailbox && (
          <motion.div 
            initial={{ y: '100%' }} 
            animate={{ y: 0 }} 
            exit={{ y: '100%' }} 
            transition={{ type: "spring", damping: 25, stiffness: 120 }} 
            className="fixed inset-0 z-[90] overflow-y-auto"
            style={{
              background: 'linear-gradient(135deg, #f5f5f0 0%, #ffffff 50%, #f5f5f0 100%)'
            }}
          >
            {/* Close Button */}
            <motion.button 
              onClick={() => setShowMailbox(false)} 
              className="fixed top-6 right-6 p-4 bg-white rounded-full shadow-2xl z-[100] border-2 border-slate-200 hover:scale-110 transition-transform"
              whileHover={{ rotate: 90 }}
              whileTap={{ scale: 0.9 }}
            >
              <X className="w-6 h-6 text-slate-800" />
            </motion.button>

            <div className="max-w-5xl mx-auto p-6 md:p-12 pt-24 pb-24 min-h-screen relative">
              
              {/* ============================================ */}
              {/* PHOTO COLLAGE BACKGROUND - POLAROIDS */}
              {/* ============================================ */}
              <div className="absolute inset-0 overflow-hidden pointer-events-none">
                {collagePhotos.map((photo, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, scale: 0.8, rotate: 0 }}
                    animate={{ 
                      opacity: 1, 
                      scale: 1, 
                      rotate: photo.rotation 
                    }}
                    transition={{ 
                      delay: 0.15 * index,
                      type: "spring",
                      stiffness: 100,
                      damping: 12
                    }}
                    className={`absolute ${getPhotoSize(photo.size)} bg-white shadow-2xl`}
                    style={{
                      left: photo.x,
                      top: photo.y,
                      transform: `rotate(${photo.rotation}deg)`,
                      padding: '12px',
                      boxShadow: '0 10px 30px rgba(0,0,0,0.2), 0 1px 8px rgba(0,0,0,0.1)'
                    }}
                  >
                    {/* Polaroid photo area */}
                    <div className="w-full h-[80%] bg-gradient-to-br from-slate-100 to-slate-200 overflow-hidden">
                      <img 
                        src={photo.src} 
                        alt={`Memory ${index + 1}`}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          // Fallback placeholder if image fails to load
                          e.currentTarget.src = "https://via.placeholder.com/300x400/e2e8f0/64748b?text=Photo+" + (index + 1);
                        }}
                      />
                    </div>
                    {/* Polaroid white bottom strip */}
                    <div className="h-[20%] bg-white flex items-center justify-center">
                      <div className="w-16 h-0.5 bg-slate-300 rounded-full"></div>
                    </div>
                  </motion.div>
                ))}

                {/* Floating autumn leaves - decorative elements */}
                <motion.div
                  animate={{ 
                    y: [0, 30, 0],
                    rotate: [0, 10, -10, 0]
                  }}
                  transition={{ 
                    duration: 5, 
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                  className="absolute"
                  style={{ top: '15%', left: '48%', fontSize: '3rem' }}
                >
                  🍂
                </motion.div>
                <motion.div
                  animate={{ 
                    y: [0, -25, 0],
                    rotate: [0, -8, 8, 0]
                  }}
                  transition={{ 
                    duration: 6, 
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                  className="absolute"
                  style={{ top: '65%', right: '12%', fontSize: '2.5rem' }}
                >
                  🍁
                </motion.div>
                <motion.div
                  animate={{ 
                    y: [0, 20, 0],
                    rotate: [0, 5, -5, 0]
                  }}
                  transition={{ 
                    duration: 4.5, 
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                  className="absolute"
                  style={{ bottom: '20%', left: '15%', fontSize: '2rem' }}
                >
                  🍂
                </motion.div>
              </div>

              {/* ============================================ */}
              {/* MAIN MESSAGE CARD - CENTER */}
              {/* ============================================ */}
              <motion.div 
                initial={{ opacity: 0, scale: 0.85 }} 
                animate={{ opacity: 1, scale: 1 }} 
                transition={{ delay: 1, type: "spring", stiffness: 100 }}
                className="relative z-10 bg-white rounded-[2rem] shadow-[0_40px_80px_-20px_rgba(0,0,0,0.3)] border-[10px] border-white max-w-2xl mx-auto p-8 md:p-14"
                style={{
                  boxShadow: '0 40px 80px -20px rgba(0,0,0,0.25), 0 0 0 1px rgba(0,0,0,0.05)'
                }}
              >
                {/* Corner decorations */}
                <div className="absolute top-5 left-5 w-12 h-12 border-t-4 border-l-4 border-amber-200 rounded-tl-xl opacity-60"></div>
                <div className="absolute top-5 right-5 w-12 h-12 border-t-4 border-r-4 border-amber-200 rounded-tr-xl opacity-60"></div>
                <div className="absolute bottom-5 left-5 w-12 h-12 border-b-4 border-l-4 border-amber-200 rounded-bl-xl opacity-60"></div>
                <div className="absolute bottom-5 right-5 w-12 h-12 border-b-4 border-r-4 border-amber-200 rounded-br-xl opacity-60"></div>

                <div className="text-center mb-10">
                  {/* Title - Elegant Typography */}
                  <motion.h1 
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 1.2 }}
                    className="text-5xl md:text-6xl font-serif italic mb-3 text-slate-900"
                    style={{ fontFamily: "'Playfair Display', 'Georgia', serif" }}
                  >
                    For Stella
                  </motion.h1>

                  {/* Subtitle */}
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1.3 }}
                    className="text-slate-500 text-sm tracking-[0.3em] mb-6"
                  >
                    A MESSAGE FROM THE HEART
                  </motion.p>

                  {/* Decorative divider */}
                  <motion.div
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ delay: 1.4 }}
                    className="w-32 h-px bg-gradient-to-r from-transparent via-amber-300 to-transparent mx-auto"
                  ></motion.div>
                </div>

                {/* Message Content */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1.5 }}
                  className="text-slate-800 leading-relaxed text-base md:text-lg space-y-5 text-left px-2"
                >
                  <p className="font-semibold">Hey Stella,</p>
                  
                  <p>
                    I hope you're doing okay, and that you'll take a moment to read this.
                  </p>
                  
                  <p>
                    There's something I've been wanting to tell you for a long time. I know you have many friends 
                    and that you're loved and respected by everyone around you. Maybe you're wondering why I want 
                    to talk to you so much — but the truth is, it's because you mean something special to me.
                  </p>
                  
                  <p>
                    I don't expect anything big. Sometimes I just wish I could talk to you about small things — 
                    like how your day went, or show you a new artwork I made, or share a dish I learned to cook. 
                    Every time I discover or create something new, my first thought is that I want to show it to you. 
                    I guess that's what happens when someone becomes a quiet part of your world.
                  </p>
                  
                  <p>
                    I also know you've been through a lot — pain from old friendships and memories that still hurt. 
                    I understand that. But I need you to know something real: you helped me survive my own pain.
                  </p>
                  
                  <p>
                    Before I met you, I was struggling deeply — heartbroken, distant from my dad, and carrying 
                    things I never really talked about. I felt like I was slowly disappearing, like I didn't matter. 
                    There were days I didn't want to keep going. But when you spoke to me — when you simply asked 
                    why I was sitting alone — it changed something. For the first time, I felt seen.
                  </p>
                  
                  <p>
                    Talking to you made me feel alive again. When I talk to you, that dark, heavy feeling fades 
                    for a while. You make me feel good, peaceful… happy. You remind me that maybe I still have 
                    reasons to stay, to try, to live.
                  </p>
                  
                  <p>
                    This isn't emotional blackmail — it's just the truth. You cared when no one else did, and 
                    that's something I'll never forget.
                  </p>
                  
                  <p>
                    I know you have your life, your dreams, and your battles to face. If someday you decide to 
                    walk your own way, I'll understand. But still, I hope — truly — that you'll stay, even as 
                    a friend. Because your presence brings light into places I thought would always stay dark.
                  </p>
                  
                  <p className="italic">
                    And… I'll be waiting for your call, whenever you feel ready.
                  </p>

                  {/* Signature */}
                  <div className="pt-6 text-right">
                    <p className="text-slate-600 font-semibold">— Steve</p>
                  </div>

                  {/* Creator signature */}
                  <div className="pt-8 mt-8 border-t border-slate-100 text-center">
                    <p className="text-xs text-slate-400 italic tracking-wide">
                      created by wirdanzln_14
                    </p>
                  </div>
                </motion.div>

                {/* Bottom sparkle decoration */}
                <motion.div
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 1.7, type: "spring" }}
                  className="mt-8 flex items-center justify-center gap-3"
                >
                  <Sparkles className="w-5 h-5 text-amber-400" />
                  <div className="h-px w-20 bg-gradient-to-r from-transparent via-amber-200 to-transparent"></div>
                  <Sparkles className="w-5 h-5 text-amber-400" />
                </motion.div>
              </motion.div>

            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* BOTTOM INTERACTION BAR */}
      <div className="absolute bottom-0 left-0 right-0 z-20 p-8">
        <div className="max-w-lg mx-auto">
          <motion.div className="bg-white/60 backdrop-blur-lg rounded-3xl p-5 mb-4 border border-white/40 shadow-2xl flex items-center gap-4">
            <MessageCircle className="text-blue-500" />
            <p className="text-slate-900 font-semibold">
              {interactionStatus === "idle" ? baymaxQuotes[currentQuote] : aiResponse || "Listening..."}
            </p>
          </motion.div>
          <form 
            onSubmit={(e) => { 
              e.preventDefault(); 
              handleUserQuery(textInput); 
            }} 
            className="relative group"
          >
            <input 
              type="text" 
              value={textInput} 
              onChange={(e) => setTextInput(e.target.value)} 
              placeholder="Type a message..." 
              className="w-full h-16 pl-8 pr-16 rounded-full bg-white/80 backdrop-blur-xl outline-none border-2 border-white focus:border-blue-400 shadow-2xl text-slate-900 font-medium transition-all" 
            />
            <button 
              type="submit" 
              className="absolute right-3 top-3 p-3 bg-slate-900 text-white rounded-full hover:scale-110 transition-transform"
            >
              <Send size={20} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default HomePage;