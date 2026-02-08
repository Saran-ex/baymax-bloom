import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { LogOut, Heart, MessageCircle } from "lucide-react";
import BaymaxScene from "@/components/BaymaxScene";

const baymaxQuotes = [
  '"Hello. I am Baymax, your personal healthcare companion."',
  '"On a scale of 1 to 10, how would you rate your pain?"',
  '"I will scan you now."',
  '"Are you satisfied with your care?"',
  '"There, there."',
  '"It is okay to cry."',
  '"Flying makes me a better healthcare companion."',
  '"I am not fast."',
  '"Tadashi is here."',
  '"Hairy baby!"',
];

const HomePage = () => {
  const navigate = useNavigate();
  const [currentQuote, setCurrentQuote] = useState(0);
  const [showQuote, setShowQuote] = useState(true);
  const [showGreeting, setShowGreeting] = useState(true);

  useEffect(() => {
    const hideGreeting = setTimeout(() => setShowGreeting(false), 4000);
    return () => clearTimeout(hideGreeting);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setShowQuote(false);
      setTimeout(() => {
        setCurrentQuote((prev) => (prev + 1) % baymaxQuotes.length);
        setShowQuote(true);
      }, 500);
    }, 6000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative min-h-screen overflow-hidden baymax-gradient select-none">
      {/* Three.js Baymax Scene */}
      <BaymaxScene />

      {/* Top bar */}
      <motion.header
        className="absolute top-0 left-0 right-0 z-20 flex items-center justify-between p-6"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.5 }}
      >
        <div className="flex items-center gap-3">
          <Heart className="w-5 h-5 text-primary fill-primary" />
          <span className="font-bold text-foreground text-lg tracking-tight">
            BaymaxOS
          </span>
        </div>
        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </motion.header>

      {/* Greeting overlay */}
      <AnimatePresence>
        {showGreeting && (
          <motion.div
            className="absolute inset-0 z-30 flex items-center justify-center bg-background"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2, ease: "easeInOut" }}
          >
            <motion.div
              className="text-center"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            >
              <motion.div
                className="text-6xl mb-4"
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 2, repeat: 1, ease: "easeInOut" }}
              >
                👋
              </motion.div>
              <h1 className="text-3xl font-bold text-foreground mb-2">
                Hello!
              </h1>
              <p className="text-muted-foreground">
                I am Baymax, your personal healthcare companion.
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom quote bar */}
      <motion.div
        className="absolute bottom-0 left-0 right-0 z-20 p-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 4.5 }}
      >
        <div className="max-w-lg mx-auto">
          <div className="login-card-glass rounded-2xl p-4 flex items-start gap-3">
            <MessageCircle className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
            <AnimatePresence mode="wait">
              {showQuote && (
                <motion.p
                  key={currentQuote}
                  className="text-sm text-foreground/80 italic leading-relaxed"
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  transition={{ duration: 0.4 }}
                >
                  {baymaxQuotes[currentQuote]}
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>

      {/* Subtle instruction */}
      <motion.p
        className="absolute bottom-24 left-1/2 -translate-x-1/2 z-20 text-xs text-muted-foreground/60"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 5 }}
      >
        Move your mouse to interact with Baymax
      </motion.p>
    </div>
  );
};

export default HomePage;
