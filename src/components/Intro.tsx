import React, { useState, useEffect, useRef } from "react";
import { motion } from "motion/react";
import { Heart } from "lucide-react";

interface IntroProps {
  onEnter: () => void;
}

export default function Intro({ onEnter }: IntroProps) {
  const [sparkles, setSparkles] = useState<{ id: number; x: number; y: number; size: number; color: string }[]>([]);
  const lastPos = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const dx = e.clientX - lastPos.current.x;
      const dy = e.clientY - lastPos.current.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist > 18) {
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

    window.addEventListener("mousemove", handleMouseMove);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, []);

  return (
    <div className="fixed inset-0 bg-[#FFF8FB] flex flex-col items-center justify-center z-50 px-6 overflow-hidden select-none cursor-default">
      {/* Decorative ambient floating blob behind */}
      <motion.div
        className="absolute w-80 h-80 rounded-full bg-[#FCEEF3] blur-3xl opacity-60 pointer-events-none"
        animate={{
          scale: [1, 1.2, 0.9, 1.1, 1],
          x: [0, 10, -10, 5, 0],
          y: [0, -20, 15, -5, 0],
        }}
        transition={{
          duration: 12,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />

      <div className="relative z-10 flex flex-col items-center justify-center">
        {/* Soft glowing pulse aura behind the main clickable heart */}
        <motion.div
          className="absolute w-52 h-52 rounded-full bg-[#FCEEF3] blur-2xl opacity-80"
          animate={{
            scale: [1, 1.25, 1],
            opacity: [0.5, 0.85, 0.5],
          }}
          transition={{
            duration: 2.4,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />

        {/* Large clickable, pulsating heart */}
        <motion.button
          id="intro-heart-clickable"
          onClick={onEnter}
          className="relative z-10 cursor-pointer text-[#C96F8B] hover:text-[#b85b78] transition-colors duration-300 drop-shadow-[0_15px_35px_rgba(233,169,187,0.5)] focus:outline-none"
          animate={{
            scale: [1, 1.06, 1],
          }}
          transition={{
            duration: 2.2,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          whileHover={{ scale: 1.15 }}
          whileTap={{ scale: 0.92 }}
        >
          <Heart className="w-40 h-40 fill-current stroke-[1]" />
        </motion.button>
      </div>

      {/* Sparkles trail for the intro view */}
      <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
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
