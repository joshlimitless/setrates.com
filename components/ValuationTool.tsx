import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { calculateDataValue, identifyNicheFromImage } from '../services/geminiService';
import { AnalysisResult } from '../types';
import { parse } from 'marked';
import { useTokenContext } from '../context/TokenContext';

export const ValuationTool: React.FC = () => {
  const [niche, setNiche] = useState('');
  const [loading, setLoading] = useState(false);
  const [imageLoading, setImageLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { addUsage } = useTokenContext();

  const handleResearch = async () => {
    if (!niche) return;
    setLoading(true);
    const data = await calculateDataValue(niche);
    setResult(data);
    if (data.tokenCost) {
      addUsage(data.tokenCost, data.byteSize || 0);
    }
    setLoading(false);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64String = reader.result as string;
        const base64Content = base64String.split(',')[1];
        
        setImageLoading(true);
        const detectedNiche = await identifyNicheFromImage(base64Content);
        if (detectedNiche) {
            setNiche(detectedNiche);
            // Optional: Auto-trigger research? Let's let user click calculate
        }
        setImageLoading(false);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.8, ease: "easeOut" }}
      className="bg-brand-gray/50 border border-brand-accent/20 p-8 rounded-2xl backdrop-blur-sm w-full"
    >
      <div className="flex justify-between items-start mb-4">
        <h3 className="text-2xl font-display font-bold text-brand-accent">
          Data Dividend Calculator
        </h3>
        {/* Simple mono line icon for chart/calc */}
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6 text-brand-accent">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />
        </svg>
      </div>
      
      <p className="text-gray-400 mb-6">
        Search engines and bots consume your data. What is it actually worth? 
        Enter your niche manually or upload a sample image to detect it automatically.
      </p>

      <div className="flex flex-col gap-6 mb-2">
        {/* Text Input */}
        <div className="flex flex-col sm:flex-row gap-4">
          <input
            type="text"
            value={niche}
            onChange={(e) => setNiche(e.target.value)}
            placeholder="E.g. 'Sourdough recipes', 'React tutorials'..."
            className="flex-1 bg-brand-dark border border-gray-700 rounded-lg px-4 py-3 focus:outline-none focus:border-brand-accent transition-colors"
          />
          <button
            onClick={handleResearch}
            disabled={loading || !niche}
            className="bg-brand-accent text-brand-dark font-bold px-6 py-3 rounded-lg hover:bg-white transition-colors disabled:opacity-50"
          >
            {loading ? 'Analyzing...' : 'Calculate'}
          </button>
        </div>

        {/* OR Separator */}
        <div className="flex items-center gap-4 text-xs text-gray-600 uppercase tracking-widest">
            <div className="h-[1px] bg-white/10 flex-1"></div>
            <span>Or Detect from Image</span>
            <div className="h-[1px] bg-white/10 flex-1"></div>
        </div>

        {/* Stylized Placeholder for Image Upload */}
        <div 
          className="relative w-full h-32 bg-neutral-900/50 rounded-xl border-2 border-dashed border-gray-700 hover:border-brand-accent/50 transition-all cursor-pointer overflow-hidden group flex flex-col items-center justify-center"
          onClick={() => !imageLoading && fileInputRef.current?.click()}
        >
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleImageUpload} 
            accept="image/*" 
            className="hidden" 
          />
          
          {imageLoading ? (
            <div className="flex flex-col items-center text-brand-accent animate-pulse">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8 mb-2 animate-spin">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
                </svg>
                <span className="text-sm font-mono">IDENTIFYING NICHE...</span>
            </div>
          ) : (
            <div className="flex items-center gap-4 opacity-70 group-hover:opacity-100 transition-opacity">
                 {/* Neutral Icon Background */}
                <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-brand-accent/20 transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6 text-gray-400 group-hover:text-brand-accent">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
                    </svg>
                </div>
                <div className="text-left">
                    <p className="text-sm text-gray-300 font-medium group-hover:text-white transition-colors">Upload a sample image</p>
                    <p className="text-xs text-gray-500">We'll detect the niche for you.</p>
                </div>
            </div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {result && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="mt-8 pt-8 border-t border-brand-accent/10"
          >
            <div className="bg-brand-dark/80 p-6 rounded-xl border border-brand-accent/20 shadow-lg shadow-brand-accent/5">
                <div className="flex justify-between items-center mb-6">
                   <h4 className="text-brand-accent font-display font-bold text-lg">Valuation Report</h4>
                   <span className="text-xs text-brand-accent/50 border border-brand-accent/20 px-2 py-1 rounded">ESTIMATED YIELD</span>
                </div>
                
                <div 
                  className="prose prose-invert max-w-none text-gray-300 leading-relaxed markdown-body text-sm mb-6"
                  dangerouslySetInnerHTML={{ __html: parse(result.text) as string }}
                />
                
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end border-t border-white/5 pt-4 gap-4">
                  {result.sources.length > 0 && (
                    <div className="flex-1">
                      <h4 className="text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-2">Market Sources</h4>
                      <ul className="flex flex-wrap gap-2">
                        {result.sources.map((source, i) => (
                          <li key={i}>
                            <a 
                              href={source.web?.uri} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="group flex items-center gap-2 bg-brand-accent/10 border border-brand-accent/20 px-3 py-1.5 rounded-full text-xs text-brand-accent hover:bg-brand-accent hover:text-brand-dark transition-all"
                            >
                              <span className="truncate max-w-[150px]">{source.web?.title}</span>
                              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-3 h-3 opacity-60 group-hover:opacity-100">
                                <path fillRule="evenodd" d="M4.22 6.22a.75.75 0 0 1 1.06 0L8 8.94l2.72-2.72a.75.75 0 1 1 1.06 1.06l-3.25 3.25a.75.75 0 0 1-1.06 0L4.22 7.28a.75.75 0 0 1 0-1.06Z" clipRule="evenodd" />
                              </svg>
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  
                  {result.tokenCost !== undefined && (
                    <div className="text-right whitespace-nowrap">
                      <span className="text-[10px] font-mono text-gray-500 uppercase tracking-widest block mb-1">Generation Cost</span>
                      <span className="text-brand-bot font-mono text-xs border border-brand-bot/30 px-2 py-1 rounded bg-brand-bot/10">
                        {result.tokenCost} Tokens
                      </span>
                      {result.byteSize && (
                        <span className="text-gray-500 font-mono text-[10px] block mt-1">
                          {(result.byteSize / 1024).toFixed(2)} KB
                        </span>
                      )}
                    </div>
                  )}
                </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};