import React, { useRef, useState, useEffect } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

interface ScrollySectionProps {
  children: React.ReactNode;
  title?: React.ReactNode;
  align?: 'left' | 'center' | 'right';
  className?: string;
  fullWidth?: boolean;
}

export const ScrollySection: React.FC<ScrollySectionProps> = ({ 
  children, 
  title,
  align = 'center',
  className = '',
  fullWidth = false
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    // Check for desktop width to adjust animation
    const media = window.matchMedia('(min-width: 768px)');
    const update = () => setIsDesktop(media.matches);
    update(); // Initial check
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  
  // Track scroll progress within this specific section container
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"]
  });

  const alignClass = align === 'left' ? 'items-start text-left' : 
                     align === 'right' ? 'items-end text-right' : 
                     'items-center text-center';

  // --- Animation Configuration ---

  // Scale: 
  // Desktop: Start 0.5 (small) -> Zoom to 1 -> Stay 1 (No shrink/shift during reading)
  // Mobile: Start 1 -> 1 -> 1 -> 0.5 (Shrink when docking)
  const titleScale = useTransform(
    scrollYProgress, 
    [0.0, 0.2, 0.35, 1.0], 
    isDesktop ? [0.5, 1, 1, 1] : [1, 1, 1, 0.5]
  );
  
  // Opacity: 
  // Both: Fade in quickly, stay fully visible while content scrolls, fade out at very end.
  const titleOpacity = useTransform(
    scrollYProgress, 
    [0.0, 0.15, 0.95, 1], 
    [0, 1, 1, 0]
  );

  // Y Position: 
  // Desktop: Center (-50%) -> Top Align (0%)
  // Moved earlier [0.15, 0.35] so it settles before content appears.
  const yVal = useTransform(
    scrollYProgress, 
    isDesktop ? [0.15, 0.35] : [0.45, 0.65], 
    ["-50%", "0%"]
  );
  
  // Top Position (Anchor):
  // Desktop: Center (50%) -> Top (140px - clears header)
  // Moved earlier [0.15, 0.35]
  const topVal = useTransform(
    scrollYProgress, 
    isDesktop ? [0.15, 0.35] : [0.45, 0.65], 
    isDesktop ? ["50%", "140px"] : ["50%", "50px"]
  );
  
  // Left Position (Anchor):
  // Desktop: Always Center (50%).
  // Mobile: Center (50%) initially -> Moves to Left (25px) when docking.
  const leftVal = useTransform(
    scrollYProgress, 
    [0.0, 0.45, 0.65], 
    isDesktop ? ["50%", "50%", "50%"] : ["50%", "50%", "25px"]
  );
  
  // X Translation:
  // Desktop: Always -50% to stay centered on anchor.
  // Mobile: Center (-50%) initially -> Aligns left (0%) when docking.
  const xVal = useTransform(
    scrollYProgress, 
    [0.0, 0.2, 0.45, 0.65], 
    isDesktop 
      ? ["-50%", "-50%", "-50%", "-50%"]
      : ["-50%", "-50%", "-50%", "0%"]
  );
  
  // Content Animations - Fade in
  // Delayed to [0.35, 0.55] so it appears AFTER title has moved up.
  const contentOpacity = useTransform(scrollYProgress, [0.35, 0.55], [0, 1]);
  const contentY = useTransform(scrollYProgress, [0.35, 0.55], [50, 0]);

  return (
    <div ref={containerRef} className={`relative min-h-[150vh] flex flex-col justify-center items-center ${className}`}>
      
      {/* Sticky Title Wrapper - Z-Index 99 to stay above header */}
      {title && (
        <div className="sticky top-0 h-screen w-full pointer-events-none z-[99] overflow-hidden">
          <motion.div 
            style={{ 
              position: 'absolute',
              opacity: titleOpacity, 
              scale: titleScale,
              top: topVal,
              left: leftVal,
              x: xVal,
              y: yVal,
              transformOrigin: 'top left',
              maxWidth: isDesktop ? 'calc(100vw - 100px)' : 'calc(100vw - 50px)'
            }}
            className="font-display font-bold text-4xl md:text-6xl text-right drop-shadow-2xl whitespace-nowrap"
          >
            {title}
          </motion.div>
        </div>
      )}

      {/* Content Content */}
      <motion.div 
        style={{ opacity: contentOpacity, y: contentY }}
        className={`relative z-20 mb-24 ${fullWidth ? 'w-full' : 'max-w-4xl w-full px-6'} flex flex-col ${alignClass}`}
      >
        {children}
      </motion.div>

    </div>
  );
};