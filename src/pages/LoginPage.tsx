import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";

const LoginPage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    setTimeout(() => {
      setIsLoading(false);
      toast({
        title: "Hello! I am Baymax 👋",
        description: "Your personal healthcare companion is ready.",
      });
      navigate("/home");
    }, 1200);
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden">
      {/* Video Background */}
      <video
        autoPlay
        loop
        muted
        playsInline
        className="absolute inset-0 w-full h-full object-cover"
      >
        <source src="/videos/baymax-bg.mp4" type="video/mp4" />
      </video>

      {/* Optional: Light overlay for better text contrast - you can remove this if you want pure video */}
      <div className="absolute inset-0 bg-black/20" />

      {/* Login Form - No Card Background */}
      <motion.div
        className="relative z-10 w-full max-w-sm mx-4"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
      >
        <div className="space-y-8">
          <motion.div
            className="text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            <MiniBaymaxFace />
            <h1 className="text-3xl font-bold text-white mt-4 mb-1 drop-shadow-lg">
              Welcome Back
            </h1>
            <p className="text-white/80 text-sm drop-shadow-md">
              Your personal healthcare companion
            </p>
          </motion.div>

          <form onSubmit={handleLogin} className="space-y-4">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
            >
              <Input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-12 rounded-xl bg-white/10 backdrop-blur-md border-white/30 text-white placeholder:text-white/50 focus:border-white/60 focus:ring-white/30 shadow-lg"
                required
              />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 }}
            >
              <div className="relative">
                <Input
                  type={showPassword ? "text" : "password"}
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-12 rounded-xl bg-white/10 backdrop-blur-md border-white/30 text-white placeholder:text-white/50 focus:border-white/60 focus:ring-white/30 pr-12 shadow-lg"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/60 hover:text-white transition-colors"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
            >
              <Button
                type="submit"
                disabled={isLoading}
                className="w-full h-12 rounded-xl bg-primary text-primary-foreground font-bold text-base hover:bg-primary/90 transition-all shadow-xl"
              >
                {isLoading ? (
                  <motion.div
                    className="flex items-center gap-2"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    <motion.div
                      className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    />
                    Scanning...
                  </motion.div>
                ) : (
                  "Sign In"
                )}
              </Button>
            </motion.div>
          </form>

          <motion.p
            className="text-center text-xs text-white/60 mt-6 drop-shadow-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
          >
            "I cannot deactivate until you say you are satisfied with your care."
          </motion.p>
        </div>
      </motion.div>
    </div>
  );
};

const MiniBaymaxFace = () => (
  <svg width="60" height="40" viewBox="0 0 60 40" className="mx-auto opacity-90 drop-shadow-lg">
    <ellipse cx="30" cy="20" rx="28" ry="18" fill="none" stroke="white" strokeWidth="1" opacity="0.3" />
    <circle cx="20" cy="16" r="4" fill="white" />
    <circle cx="40" cy="16" r="4" fill="white" />
    <line x1="24" y1="16" x2="36" y2="16" stroke="white" strokeWidth="1.5" />
    <path d="M22 26 Q30 28 38 26" fill="none" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

export default LoginPage;