import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Heart, 
  BookOpen, 
  Music as MusicIcon, 
  Calendar, 
  Sparkles, 
  Compass, 
  Smile, 
  Lock, 
  Unlock,
  Home
} from "lucide-react";
import { fetchAppData } from "./lib/api.js";
import { AppData } from "./types.js";

// Components
import Intro from "./components/Intro.tsx";
import Poems from "./components/Poems.tsx";
import Music from "./components/Music.tsx";
import Wishlist from "./components/Wishlist.tsx";
import Observations from "./components/Observations.tsx";

type Section = "inicio" | "poemas" | "musica" | "algun-dia" | "pequenas-cosas";

export default function App() {
  const [hasEntered, setHasEntered] = useState(false);
  const [currentSection, setCurrentSection] = useState<Section>("inicio");
  const [data, setData] = useState<AppData | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(true); // Enabled by default so they can explore editing instantly!
  const [currentTime, setCurrentTime] = useState(new Date());
  const [sparkles, setSparkles] = useState<{ id: number; x: number; y: number; size: number; color: string }[]>([]);
  const lastPos = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const handleGlobalMouseMove = (e: MouseEvent) => {
      const dx = e.clientX - lastPos.current.x;
      const dy = e.clientY - lastPos.current.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist > 20) {
        const id = Date.now() + Math.random();
        const colors = ["#E9A9BB", "#C96F8B", "#FFF0F5", "#FBBF24", "#F472B6", "#FAAFBE"];
        const randomColor = colors[Math.floor(Math.random() * colors.length)];
        const size = Math.random() * 8 + 6;

        setSparkles((prev) => [
          ...prev,
          { id, x: e.clientX, y: e.clientY, size, color: randomColor }
        ]);

        lastPos.current = { x: e.clientX, y: e.clientY };

        setTimeout(() => {
          setSparkles((prev) => prev.filter((s) => s.id !== id));
        }, 800);
      }
    };

    window.addEventListener("mousemove", handleGlobalMouseMove);
    return () => {
      window.removeEventListener("mousemove", handleGlobalMouseMove);
    };
  }, []);

  // Real-time clock update for the home page
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const loadData = async () => {
    try {
      const res = await fetchAppData();
      setData(res);
    } catch (err) {
      console.error("Failed to load shared space data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="fixed inset-0 bg-[#FFF8FB] flex flex-col items-center justify-center">
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
          }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="text-[#C96F8B]"
        >
          <Heart className="w-10 h-10 fill-current" />
        </motion.div>
        <p className="text-xs text-gray-400 font-mono tracking-widest uppercase mt-4">
          Cargando tu espacio...
        </p>
      </div>
    );
  }

  // If the user hasn't pressed "Entrar" yet, show the minimalist intro
  if (!hasEntered) {
    return <Intro onEnter={() => setHasEntered(true)} />;
  }

  const handleRefresh = () => {
    loadData();
  };

  return (
    <div className="min-h-screen bg-[#FFF8FB] text-[#3A2930] pb-24 md:pb-12 flex flex-col justify-between selection:bg-[#F7DCE5]">
      {/* HEADER (For both desktop and structural layout) */}
      <header className="w-full max-w-5xl mx-auto px-6 py-6 flex flex-col md:flex-row justify-between items-center gap-4">
        {/* Logo / Brand */}
        <motion.div 
          onClick={() => setCurrentSection("inicio")}
          className="flex items-center gap-2.5 cursor-pointer group"
          whileHover={{ scale: 1.02 }}
        >
          <Heart className="w-5 h-5 text-[#C96F8B] fill-current stroke-[1.5] group-hover:scale-110 transition-transform duration-300" />
          <div>
            <span className="font-sans font-bold text-base text-[#3A2930] tracking-wider uppercase">alana y elías</span>
          </div>
        </motion.div>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-full border border-[#FCEEF3] soft-glow">
          {(["inicio", "poemas", "musica", "algun-dia", "pequenas-cosas"] as Section[]).map((section) => {
            const isActive = currentSection === section;
            return (
              <button
                key={section}
                id={`nav-${section}`}
                onClick={() => setCurrentSection(section)}
                className={`px-4 py-2 rounded-full font-sans text-xs tracking-wider uppercase font-semibold transition-all duration-300 relative cursor-pointer ${
                  isActive ? "text-[#C96F8B]" : "text-gray-400 hover:text-[#3A2930]"
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="active-tab-indicator"
                    className="absolute inset-0 bg-[#FCEEF3] rounded-full -z-10"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
                {section === "algun-dia" ? "algún día" : section === "pequenas-cosas" ? "pequeñas cosas" : section === "musica" ? "música" : section}
              </button>
            );
          })}
        </nav>

        {/* Subtle Admin Toggle in Top Right */}
        <div className="flex items-center gap-2">
          <button
            id="admin-toggle-btn"
            onClick={() => setIsAdmin(!isAdmin)}
            className={`px-3.5 py-1.5 rounded-full font-mono text-[10px] tracking-wider uppercase flex items-center gap-1.5 transition-all duration-300 border ${
              isAdmin 
                ? "bg-[#FCEEF3] text-[#C96F8B] border-[#E9A9BB]" 
                : "bg-white text-gray-400 border-gray-100"
            }`}
          >
            {isAdmin ? <Unlock className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
            {isAdmin ? "Modo Creador" : "Modo Invitado"}
          </button>
        </div>
      </header>

      {/* MAIN EXPERIENCE CONTAINER */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 md:px-6 py-4">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSection}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.35, ease: "easeInOut" }}
          >
            {currentSection === "inicio" && (
              /* INICIO — HOME DASHBOARD */
              <div className="w-full max-w-4xl mx-auto flex flex-col items-center py-6 text-center">
                {/* Floating, Morphing Organic Shape (Interactive, references fluid motion) */}
                <div className="relative w-60 h-60 flex items-center justify-center mb-8">
                  <motion.div
                    className="absolute w-52 h-52 bg-[#FCEEF3] opacity-80 organic-shape soft-glow"
                    animate={{
                      borderRadius: [
                        "60% 40% 70% 30% / 40% 50% 60% 50%",
                        "50% 60% 40% 60% / 50% 40% 70% 40%",
                        "70% 30% 60% 40% / 40% 60% 50% 60%",
                        "60% 40% 70% 30% / 40% 50% 60% 50%"
                      ],
                      rotate: [0, 90, 180, 360],
                    }}
                    transition={{
                      duration: 20,
                      repeat: Infinity,
                      ease: "linear",
                    }}
                  />
                  
                  {/* Digital Clock indicating actual shared time/attention */}
                  <div className="relative z-10 flex flex-col items-center">
                    <span className="text-3xl font-light text-[#3A2930] font-sans tracking-widest">
                      {currentTime.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" })}
                    </span>
                    <span className="text-[10px] text-[#C96F8B] font-mono tracking-widest uppercase mt-1">
                      {currentTime.toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "short" })}
                    </span>
                  </div>
                </div>

                {/* Dashboard Stats Panel (Cute widgets) */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full max-w-3xl mt-4">
                  <div 
                    id="dashboard-card-poems"
                    onClick={() => setCurrentSection("poemas")}
                    className="bg-white p-5 rounded-2xl border border-[#FCEEF3] soft-glow flex flex-col items-center justify-center cursor-pointer hover:border-[#E9A9BB] hover:scale-105 transition-all duration-300"
                  >
                    <BookOpen className="w-5 h-5 text-[#C96F8B] mb-2" />
                    <span className="text-xl font-bold text-[#3A2930]">{data?.poems.length || 0}</span>
                    <span className="text-[10px] text-gray-400 font-mono tracking-wider uppercase mt-1 text-center">Poemas para vos</span>
                  </div>

                  <div 
                    id="dashboard-card-music"
                    onClick={() => setCurrentSection("musica")}
                    className="bg-white p-5 rounded-2xl border border-[#FCEEF3] soft-glow flex flex-col items-center justify-center cursor-pointer hover:border-[#E9A9BB] hover:scale-105 transition-all duration-300"
                  >
                    <MusicIcon className="w-5 h-5 text-[#C96F8B] mb-2" />
                    <span className="text-xl font-bold text-[#3A2930]">
                      {Object.values(data?.playlists || {}).filter(Boolean).length || 0}
                    </span>
                    <span className="text-[10px] text-gray-400 font-mono tracking-wider uppercase mt-1 text-center">Listas de música</span>
                  </div>

                  <div 
                    id="dashboard-card-wishlist"
                    onClick={() => setCurrentSection("algun-dia")}
                    className="bg-white p-5 rounded-2xl border border-[#FCEEF3] soft-glow flex flex-col items-center justify-center cursor-pointer hover:border-[#E9A9BB] hover:scale-105 transition-all duration-300"
                  >
                    <Calendar className="w-5 h-5 text-[#C96F8B] mb-2" />
                    <span className="text-xl font-bold text-[#3A2930]">
                      {data?.wishlist.filter(w => w.status !== "hecho").length || 0}
                    </span>
                    <span className="text-[10px] text-gray-400 font-mono tracking-wider uppercase mt-1 text-center">Planes futuros</span>
                  </div>

                  <div 
                    id="dashboard-card-observations"
                    onClick={() => setCurrentSection("pequenas-cosas")}
                    className="bg-white p-5 rounded-2xl border border-[#FCEEF3] soft-glow flex flex-col items-center justify-center cursor-pointer hover:border-[#E9A9BB] hover:scale-105 transition-all duration-300"
                  >
                    <Smile className="w-5 h-5 text-[#C96F8B] mb-2" />
                    <span className="text-xl font-bold text-[#3A2930]">{data?.observations.length || 0}</span>
                    <span className="text-[10px] text-gray-400 font-mono tracking-wider uppercase mt-1 text-center">Detalles anotados</span>
                  </div>
                </div>
              </div>
            )}

            {currentSection === "poemas" && (
              <Poems 
                poems={data?.poems || []} 
                onRefresh={handleRefresh} 
                isAdmin={isAdmin} 
              />
            )}

            {currentSection === "musica" && (
              <Music 
                playlists={data?.playlists || { mi: "", su: "", nuestra: "" }} 
                onRefresh={handleRefresh} 
                isAdmin={isAdmin} 
              />
            )}

            {currentSection === "algun-dia" && (
              <Wishlist 
                items={data?.wishlist || []} 
                onRefresh={handleRefresh} 
                isAdmin={isAdmin}
              />
            )}

            {currentSection === "pequenas-cosas" && (
              <Observations 
                observations={data?.observations || []} 
                onRefresh={handleRefresh} 
                isAdmin={isAdmin} 
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* MOBILE FLOATING BOTTOM NAV (Persistent and ergonomic) */}
      <nav className="md:hidden fixed bottom-5 left-1/2 -translate-x-1/2 bg-white/95 backdrop-blur-md border border-[#FCEEF3] rounded-full px-5 py-2.5 flex items-center justify-between gap-6 shadow-lg z-40 max-w-[92vw] w-[420px]">
        {[
          { id: "inicio", icon: <Home className="w-5 h-5" />, label: "Inicio" },
          { id: "poemas", icon: <BookOpen className="w-5 h-5" />, label: "Poemas" },
          { id: "musica", icon: <MusicIcon className="w-5 h-5" />, label: "Música" },
          { id: "algun-dia", icon: <Calendar className="w-5 h-5" />, label: "Algún Día" },
          { id: "pequenas-cosas", icon: <Smile className="w-5 h-5" />, label: "Detalles" },
        ].map((item) => {
          const isActive = currentSection === item.id;
          return (
            <button
              key={item.id}
              id={`mobile-nav-${item.id}`}
              onClick={() => setCurrentSection(item.id as Section)}
              className="flex flex-col items-center justify-center relative focus:outline-none"
            >
              <div className={`p-2 rounded-full transition-all duration-300 ${
                isActive ? "bg-[#FCEEF3] text-[#C96F8B] scale-110" : "text-gray-400"
              }`}>
                {item.icon}
              </div>
              <span className={`text-[8px] font-mono tracking-wider font-semibold uppercase mt-0.5 ${
                isActive ? "text-[#C96F8B]" : "text-gray-400"
              }`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>


      {/* Sparkles trail */}
      <div className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden">
        {sparkles.map((sparkle) => (
          <div
            key={sparkle.id}
            className="absolute animate-sparkle"
            style={{
              left: sparkle.x,
              top: sparkle.y,
              width: sparkle.size,
              height: sparkle.size,
              backgroundColor: sparkle.color,
              clipPath: "polygon(50% 0%, 65% 35%, 100% 50%, 65% 65%, 50% 100%, 35% 65%, 0% 50%, 35% 35%)",
              boxShadow: `0 0 8px ${sparkle.color}`,
            }}
          />
        ))}
      </div>

    </div>
  );
}
