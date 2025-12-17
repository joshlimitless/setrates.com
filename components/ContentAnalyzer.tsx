import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { analyzeContentQuality } from '../services/geminiService';
import { AnalysisResult } from '../types';
import { parse } from 'marked';
import { useTokenContext } from '../context/TokenContext';

export const ContentAnalyzer: React.FC = () => {
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { addUsage } = useTokenContext();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        // Strip prefix for Gemini API
        const base64Content = base64String.split(',')[1];
        setImage(base64Content);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async () => {
    if (!image) return;
    setLoading(true);
    const result = await analyzeContentQuality(image, "Does this look like it has a human touch?");
    setAnalysisResult(result);
    if (result.tokenCost) {
      addUsage(result.tokenCost, result.byteSize || 0);
    }
    setLoading(false);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.8, ease: "easeOut" }}
      className="bg-brand-gray/50 border border-brand-human/20 p-8 rounded-2xl backdrop-blur-sm w-full"
    >
      <div className="flex justify-end items-start mb-4">
        {/* Simple mono line icon for Fingerprint/ID */}
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6 text-brand-human">
           <path strokeLinecap="round" strokeLinejoin="round" d="M7.875 14.25l1.214 1.942a2.25 2.25 0 001.908 1.058h2.006c.776 0 1.497-.4 1.908-1.058l1.214-1.942M2.41 9a2.25 2.25 0 010-3.182l.981-.981a2.25 2.25 0 013.182 0l2.429 2.429a2.25 2.25 0 003.182 0l2.429-2.429a2.25 2.25 0 013.182 0l.981.981A2.25 2.25 0 0121.59 9M7 20v-2c0-.656.126-1.283.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
      </div>

      <p className="text-gray-400 mb-6">
        Bots struggle with context, nuance, and the "soul" of an image. Upload your creative work to verify its uniqueness against synthetic datasets.
      </p>

      {/* Stylized Placeholder Image Area */}
      <div 
        className="relative w-full h-64 bg-neutral-900/50 rounded-xl border-2 border-dashed border-gray-700 hover:border-brand-human/50 transition-all cursor-pointer overflow-hidden group flex flex-col items-center justify-center mb-6"
        onClick={() => fileInputRef.current?.click()}
      >
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleFileChange} 
          accept="image/*" 
          className="hidden" 
        />
        
        {image ? (
            <div className="w-full h-full relative">
                <img src={`data:image/jpeg;base64,${image}`} alt="Uploaded content" className="w-full h-full object-contain" />
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <span className="flex items-center gap-2 text-white font-bold bg-white/10 backdrop-blur-md px-4 py-2 rounded-full border border-white/20">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
                        </svg>
                        Replace Image
                    </span>
                </div>
            </div>
        ) : (
            <div className="flex flex-col items-center p-6 text-center w-full h-full justify-center">
                {/* Neutral Background Pattern */}
                <div className="absolute inset-0 opacity-5 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white to-transparent"></div>
                
                {/* Icon */}
                <div className="relative z-10 w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4 group-hover:bg-brand-human/20 group-hover:scale-110 transition-all duration-300">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.2} stroke="currentColor" className="w-8 h-8 text-gray-400 group-hover:text-brand-human">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
                    </svg>
                </div>
                <div className="relative z-10">
                  <p className="text-gray-300 font-medium group-hover:text-white transition-colors">Upload Artwork or Content</p>
                  <p className="text-xs text-gray-500 mt-2">Supports JPG, PNG</p>
                </div>
            </div>
        )}
      </div>

      <button
        onClick={handleAnalyze}
        disabled={!image || loading}
        className="w-full bg-brand-human text-white font-bold px-6 py-3 rounded-lg hover:bg-orange-600 transition-colors disabled:opacity-50 mb-6"
      >
        {loading ? 'Scanning for Humanity...' : 'Analyze Content'}
      </button>

      {analysisResult && (
        <motion.div 
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="bg-brand-dark p-6 rounded-lg border border-brand-human/30"
        >
          <div className="flex justify-between items-center mb-2">
              <h4 className="text-brand-human font-bold">Gemini Assessment</h4>
              {analysisResult.tokenCost !== undefined && (
                <div className="flex items-center gap-3">
                  <span className="text-[10px] font-mono text-gray-500 bg-gray-900 px-2 py-1 rounded border border-gray-800">
                    {analysisResult.tokenCost} TOKENS
                  </span>
                  {analysisResult.byteSize && (
                    <span className="text-[10px] font-mono text-gray-500">
                       {(analysisResult.byteSize / 1024).toFixed(1)} KB
                    </span>
                  )}
                </div>
              )}
          </div>
          <div 
            className="prose prose-invert max-w-none text-gray-300 text-sm markdown-body"
            dangerouslySetInnerHTML={{ __html: parse(analysisResult.text) as string }}
          />
          
          {/* Sources Section */}
          {analysisResult.sources.length > 0 && (
            <div className="mt-6 pt-4 border-t border-brand-human/20">
              <h4 className="text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-3">
                Matched References
              </h4>
              <ul className="flex flex-wrap gap-2">
                {analysisResult.sources.map((source, i) => (
                  <li key={i}>
                    <a 
                      href={source.web?.uri} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="group flex items-center gap-2 bg-brand-human/10 border border-brand-human/20 px-4 py-2 rounded-full text-xs font-medium text-brand-human hover:bg-brand-human hover:text-white hover:border-brand-human transition-all duration-300"
                    >
                      <span className="truncate max-w-[200px] group-hover:underline decoration-white/50 underline-offset-2">
                        {source.web?.title}
                      </span>
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-3 h-3 opacity-70 group-hover:opacity-100">
                        <path fillRule="evenodd" d="M4.22 6.22a.75.75 0 0 1 1.06 0L8 8.94l2.72-2.72a.75.75 0 1 1 1.06 1.06l-3.25 3.25a.75.75 0 0 1-1.06 0L4.22 7.28a.75.75 0 0 1 0-1.06Z" clipRule="evenodd" />
                      </svg>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </motion.div>
      )}
    </motion.div>
  );
};