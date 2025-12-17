import React, { useEffect, useRef, useState } from 'react';
import createGlobe from 'cobe';
import { motion, AnimatePresence, useInView } from 'framer-motion';
import { findLocalDataHubs } from '../services/geminiService';
import { AnalysisResult, HubLocation } from '../types';
import { useTokenContext } from '../context/TokenContext';

export const MapExplorer: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // Optimization: Only render when in view to save JS performance
  const isInView = useInView(containerRef, { margin: "200px" });

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string>('');
  
  // Globe State
  const focusRef = useRef({ phi: 0, theta: 0 });
  const [markers, setMarkers] = useState<{location: [number, number], size: number}[]>([]);
  const [userCurrency, setUserCurrency] = useState<{symbol: string, rate: number}>({ symbol: '$', rate: 1 });
  
  const { addUsage } = useTokenContext();

  // Heuristic to guess currency based on longitude
  const estimateCurrency = (lng: number) => {
    if (lng >= -170 && lng <= -30) return { symbol: '$', rate: 0.00000015 }; // Americas (USD estimate)
    if (lng > -30 && lng <= 60) return { symbol: '€', rate: 0.00000014 }; // Europe/Africa (EUR estimate)
    if (lng > 60 && lng <= 90) return { symbol: '₹', rate: 0.000012 }; // India
    if (lng > 90 && lng <= 150) return { symbol: '¥', rate: 0.00002 }; // Asia/Pacific
    return { symbol: '$', rate: 0.00000015 }; // Default
  };

  useEffect(() => {
    // Destroy globe if not in view
    if (!isInView || !canvasRef.current || !containerRef.current) return;

    let phi = 0;
    let width = 0;
    let height = 0;
    
    const onResize = () => {
      if (canvasRef.current && containerRef.current) {
         width = containerRef.current.offsetWidth;
         height = containerRef.current.offsetHeight;
      }
    }
    
    window.addEventListener('resize', onResize);
    onResize();

    const globe = createGlobe(canvasRef.current, {
      devicePixelRatio: 2,
      width: width * 2,
      height: height * 2,
      phi: 0,
      theta: 0,
      dark: 1,
      diffuse: 1.2,
      mapSamples: 16000,
      mapBrightness: 6,
      baseColor: [0.1, 0.1, 0.1],
      markerColor: [0, 1, 0.58], // Brand Accent #00FF94
      glowColor: [0.1, 0.1, 0.1],
      opacity: 0.8,
      markers: [],
      onRender: (state) => {
        // Spin slowly if no focus
        if (!focusRef.current.phi && !focusRef.current.theta) {
          state.phi = phi;
          phi += 0.005; // Faster spin
        } else {
          // Smooth transition to focus
          state.phi += (focusRef.current.phi - state.phi) * 0.03;
          state.theta += (focusRef.current.theta - state.theta) * 0.03;
        }
        // Ensure state dimensions match container for no cropping
        state.width = width * 2;
        state.height = height * 2;

        // Pulsating Markers Animation
        const time = performance.now() / 1000;
        state.markers = markers.map(m => ({
          location: m.location,
          // Oscillate size between 90% and 120%
          size: m.size * (1 + 0.15 * Math.sin(time * 4))
        }));
      },
    });

    return () => {
      globe.destroy();
      window.removeEventListener('resize', onResize);
    };
  }, [markers, isInView]); // Re-run effect when inView status changes

  const handleScan = () => {
    setLoading(true);
    setError('');
    
    if (!navigator.geolocation) {
      setError("Geolocation not supported");
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(async (pos) => {
      const { latitude, longitude } = pos.coords;
      
      setUserCurrency(estimateCurrency(longitude));

      focusRef.current = {
        phi: longitude * Math.PI / 180,
        theta: latitude * Math.PI / 180 
      };

      setMarkers([{ location: [latitude, longitude], size: 0.08 }]);

      const data = await findLocalDataHubs(latitude, longitude);
      setResult(data);
      if (data.tokenCost) {
        addUsage(data.tokenCost, data.byteSize || 0);
      }
      
      if (data.locations) {
        const newMarkers = data.locations.map((loc: HubLocation) => ({
          location: [loc.lat, loc.lng] as [number, number],
          size: 0.04
        }));
        setMarkers([{ location: [latitude, longitude], size: 0.08 }, ...newMarkers]);
      }

      setLoading(false);
    }, (err) => {
      console.error(err);
      setError("Location access denied.");
      setLoading(false);
    });
  };

  return (
    <div ref={containerRef} className="relative w-full h-screen flex flex-col justify-end pb-24 overflow-hidden">
      {/* Globe Background */}
      {isInView && (
        <div className="absolute inset-0 z-0 flex items-center justify-center pointer-events-none opacity-60 mix-blend-screen">
          <canvas
              ref={canvasRef}
              style={{ width: '100%', height: '100%', objectFit: 'contain' }}
            />
        </div>
      )}

      {/* Control / Scan Button */}
      {!result && (
        <div className="relative z-10 flex flex-col items-center justify-center h-full">
           <p className="text-brand-bot/70 max-w-md text-center mb-8 drop-shadow-md">
                "The Cloud" is physical. Scan to find the physical nodes of the AI network near you.
          </p>
          <button
              onClick={handleScan}
              disabled={loading}
              className="group relative bg-brand-bot/10 backdrop-blur-md border border-brand-bot text-brand-bot px-12 py-4 rounded-full font-bold uppercase tracking-wider text-lg overflow-hidden transition-all hover:bg-brand-bot hover:text-black hover:shadow-[0_0_50px_rgba(0,209,255,0.6)]"
          >
              <span className="relative z-10 flex items-center gap-3">
                {loading ? 'Triangulating Grid...' : 'Initiate Sector Scan'}
              </span>
          </button>
          {error && <p className="mt-4 text-red-400 bg-black/80 px-4 py-2 rounded">{error}</p>}
        </div>
      )}

      {/* Horizontal Results Scroll */}
      <AnimatePresence>
        {result && (
          <motion.div 
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative z-20 w-full"
          >
             {/* Cost Indicator */}
            <div className="container mx-auto px-6 mb-4 flex justify-between items-end">
              <div>
                <h4 className="text-brand-bot font-display font-bold text-xl uppercase tracking-widest">Local Nodes Detected</h4>
                <p className="text-xs text-brand-bot/50">Proximity Analysis Complete</p>
              </div>
              {result.tokenCost !== undefined && (
                <div className="text-right bg-black/60 backdrop-blur border border-brand-bot/20 px-4 py-2 rounded-lg">
                    <span className="block text-[10px] text-gray-400 uppercase tracking-widest mb-1">Compute Cost</span>
                    <span className="font-mono text-brand-bot text-lg leading-none">
                      {result.tokenCost} TOKENS
                    </span>
                    {result.byteSize && (
                      <span className="block text-[10px] text-gray-500 font-mono mt-1">
                        DATA: {(result.byteSize / 1024).toFixed(2)} KB
                      </span>
                    )}
                </div>
              )}
            </div>

            {/* Scroll Container */}
            <div className="w-full overflow-x-auto pb-8 px-6">
              <div className="flex gap-6 w-max">
                {result.locations?.map((loc, i) => (
                    <motion.div 
                      key={i} 
                      initial={{ opacity: 0, x: 50 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.1 }}
                      className="w-[300px] h-[180px] bg-black/80 backdrop-blur-xl border border-brand-bot/30 p-6 rounded-2xl hover:border-brand-bot hover:shadow-[0_0_30px_rgba(0,209,255,0.2)] transition-all shrink-0 flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                            <div className="w-2 h-2 bg-brand-bot rounded-full animate-pulse" />
                            <h4 className="text-brand-bot font-bold truncate">{loc.name}</h4>
                        </div>
                        <p className="text-xs text-gray-300 line-clamp-3 leading-relaxed">
                          {loc.description}
                        </p>
                      </div>
                      <div className="flex justify-between items-end pt-4 border-t border-brand-bot/10">
                        <span className="text-[10px] text-gray-500 font-mono">
                           COORD: {loc.lat.toFixed(2)}, {loc.lng.toFixed(2)}
                        </span>
                        <a 
                          href={`https://www.google.com/maps/search/?api=1&query=${loc.lat},${loc.lng}`}
                          target="_blank"
                          rel="noreferrer"
                          className="text-brand-bot hover:text-white transition-colors"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
                          </svg>
                        </a>
                      </div>
                    </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};