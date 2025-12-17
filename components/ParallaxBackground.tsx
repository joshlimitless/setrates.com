import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

export const ParallaxBackground: React.FC = () => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"]
  });

  const y1 = useTransform(scrollYProgress, [0, 1], [0, -200]);
  const y2 = useTransform(scrollYProgress, [0, 1], [0, -500]);
  
  // Grid Zoom Effect
  const gridScale = useTransform(
    scrollYProgress, 
    [0, 0.15, 0.35, 0.55, 0.75, 1], 
    [0.6, 1.8, 0.6, 2.0, 0.6, 3.0] 
  );

  const gridRotateY = useTransform(
    scrollYProgress,
    [0, 0.25, 0.5, 0.75, 1],
    [0, 25, -25, 15, 45]
  );
  
  const gridRotateX = useTransform(
    scrollYProgress,
    [0, 1],
    [10, 60] 
  );
  
  // Opacity fluctuation for grid - consistent throughout
  const gridOpacity = useTransform(
    scrollYProgress, 
    [0, 0.15, 0.35, 0.55, 0.75, 1], 
    [0.08, 0.2, 0.08, 0.2, 0.08, 0.2]
  );

  const xLinesRotateY = useTransform(scrollYProgress, [0, 1], [0, 360]);

  const symbols = [
    { char: "HTTP 402", top: "15%", left: "15%", speed: 1.5, delay: 0 },
    { char: "©", top: "25%", left: "85%", speed: 0.5, delay: 1 },
    { char: "§", top: "60%", left: "5%", speed: 2, delay: 2 },
    { char: "ID", top: "75%", left: "90%", speed: 1, delay: 0.5 },
    { char: "AI", top: "85%", left: "20%", speed: 0.8, delay: 1.5 },
  ];

  const particles = Array.from({ length: 15 }).map(() => ({
    top: Math.random() * 100 + "%",
    left: Math.random() * 100 + "%",
    size: Math.random() * 3 + 1,
    duration: Math.random() * 10 + 10,
  }));

  return (
    <div ref={ref} className="fixed inset-0 z-0 pointer-events-none overflow-hidden" style={{ perspective: '1000px' }}>
      
      {/* Base Grid Pattern */}
      <motion.div 
        className="absolute inset-0 origin-center" 
        style={{ 
          opacity: gridOpacity,
          scale: gridScale,
          rotateY: gridRotateY,
          rotateX: gridRotateX,
          backgroundImage: `linear-gradient(rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.08) 1px, transparent 1px)`,
          backgroundSize: '40px 40px' 
        }} 
      />

      {/* Deep Background Noise */}
      <div className="absolute inset-0 opacity-20 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] mix-blend-overlay"></div>
      
      {/* Floating Orbs */}
      <motion.div 
        style={{ y: y1, x: -100 }} 
        animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.6, 0.3] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-[10%] left-[10%] w-[30vw] h-[30vw] rounded-full bg-brand-accent/5 blur-[120px]" 
      />
      <motion.div 
        style={{ y: y2, x: 100 }} 
        animate={{ scale: [1.2, 1, 1.2], opacity: [0.3, 0.6, 0.3] }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-[40%] right-[10%] w-[40vw] h-[40vw] rounded-full bg-brand-bot/5 blur-[120px]" 
      />
      
      {/* Geometric Lines */}
      <motion.div style={{ rotateY: xLinesRotateY, transformStyle: 'preserve-3d' }} className="absolute inset-0 w-full h-full origin-center">
        <svg className="absolute inset-0 w-full h-full opacity-30">
          <motion.line 
            x1="0" y1="0" x2="100%" y2="100%" 
            stroke="url(#grad1)" 
            strokeWidth="1" 
            strokeDasharray="10, 20"
            animate={{ strokeDashoffset: [0, 100] }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          />
          <motion.line 
            x1="100%" y1="0" x2="0" y2="100%" 
            stroke="url(#grad2)" 
            strokeWidth="1" 
            strokeDasharray="15, 25"
            animate={{ strokeDashoffset: [0, -100] }}
            transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
          />
          
          <defs>
            <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#00FF94" stopOpacity="0" />
              <stop offset="50%" stopColor="#00FF94" stopOpacity="0.5" />
              <stop offset="100%" stopColor="#00FF94" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="grad2" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#00D1FF" stopOpacity="0" />
              <stop offset="50%" stopColor="#00D1FF" stopOpacity="0.5" />
              <stop offset="100%" stopColor="#00D1FF" stopOpacity="0" />
            </linearGradient>
          </defs>
        </svg>
      </motion.div>

      {/* Floating Code Symbols */}
      {symbols.map((item, i) => (
        <motion.div
            key={`sym-${i}`}
            className="absolute text-white/10 font-mono text-xl font-bold select-none"
            style={{ 
                top: item.top, 
                left: item.left,
                y: useTransform(scrollYProgress, [0, 1], [0, -300 * item.speed])
            }}
        >
            <motion.div
              animate={{ y: [0, -15, 0], opacity: [0.1, 0.4, 0.1] }}
              transition={{ duration: 3 + item.speed, repeat: Infinity, ease: "easeInOut", delay: item.delay }}
            >
              {item.char}
            </motion.div>
        </motion.div>
      ))}
      
      {/* Background Particles */}
      {particles.map((p, i) => (
        <motion.div
          key={`part-${i}`}
          className="absolute bg-white/20 rounded-full"
          style={{ 
            top: p.top, 
            left: p.left, 
            width: p.size, 
            height: p.size 
          }}
          animate={{ 
            y: [0, -50, 0], 
            opacity: [0, 0.5, 0] 
          }}
          transition={{ 
            duration: p.duration, 
            repeat: Infinity, 
            ease: "easeInOut" 
          }}
        />
      ))}

      {/* Vertical Data Lines */}
      <div className="absolute top-0 left-[10%] w-[1px] h-full bg-white/5 overflow-hidden">
        <motion.div 
            style={{ y: useTransform(scrollYProgress, [0, 1], ["0%", "50%"]) }}
            animate={{ y: ["-100%", "100%"] }}
            transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
            className="w-[2px] h-[300px] bg-gradient-to-b from-transparent via-brand-accent to-transparent -ml-[0.5px] opacity-70"
        />
      </div>
      <div className="absolute top-0 right-[20%] w-[1px] h-full bg-white/5 overflow-hidden">
        <motion.div 
            style={{ y: useTransform(scrollYProgress, [0, 1], ["-50%", "0%"]) }}
            animate={{ y: ["-100%", "100%"] }}
            transition={{ duration: 4, repeat: Infinity, ease: "linear", delay: 1 }}
            className="w-[2px] h-[400px] bg-gradient-to-b from-transparent via-brand-bot to-transparent -ml-[0.5px] opacity-70"
        />
      </div>

    </div>
  );
};