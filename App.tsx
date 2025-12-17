import React from 'react';
import { ScrollySection } from './components/ScrollySection';
import { ValuationTool } from './components/ValuationTool';
import { ContentAnalyzer } from './components/ContentAnalyzer';
import { OAuthMock } from './components/OAuthMock';
import { MapExplorer } from './components/MapExplorer';
import { ParallaxBackground } from './components/ParallaxBackground';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import { useTokenContext } from './context/TokenContext';

const App: React.FC = () => {
  const { totalTokens, totalBytes } = useTokenContext();
  const { scrollYProgress } = useScroll();
  
  // Animate the header group to the bottom left as the user scrolls
  // 0 - 0.05: Stay top left
  // 0.05 - 0.2: Move to bottom left
  // Sits at bottom with some padding
  const headerY = useTransform(scrollYProgress, [0.05, 0.2], ["0px", "calc(100vh - 140px)"]);
  
  return (
    <main className="font-sans text-white bg-brand-dark min-h-screen relative selection:bg-brand-accent selection:text-black">
      
      <ParallaxBackground />

      {/* Header / Nav - Moving Group */}
      <header className="fixed top-0 left-0 w-full z-50 pointer-events-none">
        <motion.div 
          style={{ y: headerY }}
          className="px-6 pt-11 pb-6 flex flex-col items-start gap-0.5 pointer-events-auto origin-left w-fit"
        >
          {/* Logo */}
          <div className="font-display font-bold text-2xl tracking-tighter whitespace-nowrap drop-shadow-md">
            set<span className="text-brand-accent">rates</span>.com
          </div>
          
          {/* Stats Block - Now below logo */}
          <div className="flex flex-col items-start bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-lg border border-white/5 shadow-lg">
            
            <div className="flex flex-col gap-0.5">
               <div className="text-[10px] font-mono text-gray-400">
                 DATA: {(totalBytes / 1024).toFixed(2)} KB
               </div>
               
               <AnimatePresence mode='wait'>
                  <motion.div 
                    key={totalTokens}
                    initial={{ color: '#00FF94' }}
                    animate={{ color: totalTokens > 0 ? '#00D1FF' : '#6B7280' }}
                    className="text-[10px] md:text-xs font-mono font-bold"
                  >
                    COST: {totalTokens.toLocaleString()} TOKENS
                  </motion.div>
                </AnimatePresence>
            </div>
          </div>
        </motion.div>
      </header>

      {/* 1. Hero */}
      <section className="min-h-screen flex flex-col justify-center items-center px-6 relative z-10">
        <motion.h1 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1 }}
          className="text-5xl md:text-8xl font-display font-bold leading-tight mb-8 text-center bg-clip-text text-transparent bg-gradient-to-b from-white to-gray-600 max-w-6xl"
        >
          The Opposite of the <br className="hidden md:block" />
          <span className="text-brand-human">Dead Internet.</span>
        </motion.h1>
        <p className="text-xl md:text-2xl text-gray-400 max-w-2xl mx-auto text-center font-light">
          We believe that if your content feeds the machine, the machine should feed you. 
          It's time to set your rates.
        </p>
        <motion.div 
          animate={{ y: [0, 10, 0] }} 
          transition={{ repeat: Infinity, duration: 2 }}
          className="absolute bottom-12 text-gray-600 text-sm font-mono"
        >
          SCROLL TO INITIALIZE PROTOCOL
        </motion.div>
      </section>

      {/* 2. The Problem */}
      <ScrollySection 
        title={<span className="text-brand-bot">Bot Economics</span>}
        align="center"
      >
        <div className="border-l-4 border-brand-bot pl-6 backdrop-blur-xl bg-black/30 p-8 rounded-r-xl">
          <p className="text-2xl md:text-3xl font-light text-gray-200 leading-relaxed">
            AI models consume petabytes of human creativity daily. Currently, the exchange rate is <span className="text-white font-bold decoration-brand-human underline decoration-2 underline-offset-4">zero</span>. 
          </p>
          <p className="mt-6 text-gray-400 text-lg">
            This devaluation leads to the "Dead Internet Theory"—where the web becomes an echo chamber of synthetic noise.
          </p>
        </div>
      </ScrollySection>

      {/* 3. The Solution (OAuth) */}
      <ScrollySection 
        title={<>Identity is <span className="text-brand-accent">Authority</span></>}
      >
        <div className="text-center mb-12">
          <p className="text-xl text-gray-300 max-w-xl mx-auto mb-12">
            By cryptographically signing your content, you reclaim ownership. 
            Engines must negotiate for access.
          </p>
          <OAuthMock />
        </div>
      </ScrollySection>

      {/* 4. Research Tool */}
      <ScrollySection 
        title={<>Know Your <span className="text-brand-accent">Worth</span></>}
      >
        <div className="w-full flex justify-center">
          <div className="w-full max-w-2xl">
            <ValuationTool />
          </div>
        </div>
      </ScrollySection>

      {/* 5. Content Analysis */}
      <ScrollySection 
        title={<><span className="text-brand-human">Humanity</span> Check</>}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div className="order-2 md:order-1">
            <h3 className="text-2xl md:text-3xl font-display font-bold text-brand-human mb-4">
              Proof of Humanity
            </h3>
            <p className="text-lg text-gray-300 leading-relaxed">
              True creativity has imperfections, soul, and context that bots cannot perfectly mimic. 
              Our analysis tool rates your content's "human density" to ensure premium pricing for premium human thought.
            </p>
          </div>
          <div className="order-1 md:order-2">
             <ContentAnalyzer />
          </div>
        </div>
      </ScrollySection>

      {/* 6. Physical Grounding */}
      <ScrollySection 
        title={<span className="text-brand-bot">Infrastructure</span>}
        fullWidth
      >
         <MapExplorer />
      </ScrollySection>

      {/* 7. Call to Action / Unionize */}
      <ScrollySection 
        title={<><span className="text-brand-human">Unionize</span> Data</>}
        align="center"
      >
        <div className="w-full max-w-3xl backdrop-blur-xl bg-black/40 p-10 rounded-2xl border border-white/10 shadow-[0_0_50px_rgba(255,77,0,0.1)]">
          <h3 className="text-3xl font-display font-bold mb-8 text-center md:text-left">The Precedent is Set.</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="bg-brand-gray/50 p-6 rounded-lg border-l-2 border-brand-bot hover:bg-brand-gray/80 transition-colors">
              <h4 className="text-brand-bot font-bold mb-2 flex items-center gap-2">
                Google <span className="text-white/30">×</span> Reddit
              </h4>
              <p className="text-sm text-gray-400">
                <span className="text-white font-bold">$60 Million/year</span> for training data access. Your threads, your comments, their product. The value is proven.
              </p>
            </div>
            <div className="bg-brand-gray/50 p-6 rounded-lg border-l-2 border-brand-accent hover:bg-brand-gray/80 transition-colors">
              <h4 className="text-brand-accent font-bold mb-2 flex items-center gap-2">
                Perplexity <span className="text-white/30">×</span> Publishers
              </h4>
              <p className="text-sm text-gray-400">
                A new revenue-share program paying publishers for citations, not just clicks. The "Ask Engine" model is shifting towards fair pay.
              </p>
            </div>
          </div>
          
          <p className="text-xl leading-relaxed text-gray-200 mb-8 border-b border-white/10 pb-8">
            Individual data is noise. Collective data is leverage. 
            When we pool our digital footprints, we become the largest media conglomerate on Earth.
          </p>

          <div className="flex flex-col items-center">
            <button className="w-full py-5 bg-gradient-to-r from-brand-human to-red-600 rounded-xl font-bold text-xl uppercase tracking-widest hover:scale-[1.02] transition-transform shadow-[0_0_40px_rgba(255,77,0,0.4)] text-white">
              Join the Data Union
            </button>
            <p className="text-center text-xs text-gray-500 mt-4 font-mono uppercase tracking-wider">
              Claim ownership • Negotiate collectively • Profit ethically
            </p>
          </div>
        </div>
      </ScrollySection>

      {/* Footer */}
      <footer className="py-24 px-6 border-t border-white/5 text-center relative z-20 bg-black">
        <h3 className="text-2xl font-display font-bold mb-4">setrates.com</h3>
        <p className="text-gray-500 mb-8">
          Powered by Gemini API • Built for the Human Web
        </p>
        <div className="flex justify-center gap-4 text-sm text-gray-600 font-mono">
          <span>BUN RUNTIME</span>
          <span>•</span>
          <span>MOTION.DEV</span>
          <span>•</span>
          <span>GOOGLE GENAI</span>
        </div>
      </footer>

    </main>
  );
};

export default App;