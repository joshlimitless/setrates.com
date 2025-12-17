import React, { useState } from 'react';
import { motion } from 'framer-motion';

export const OAuthMock: React.FC = () => {
  const [connected, setConnected] = useState(false);
  
  return (
    <div className="flex flex-col items-center w-full">
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setConnected(!connected)}
        className={`
          flex items-center gap-3 px-8 py-4 rounded-full font-bold text-lg shadow-[0_0_20px_rgba(0,0,0,0.5)] border transition-all duration-300
          ${connected 
            ? 'bg-transparent border-brand-accent text-brand-accent shadow-[0_0_20px_rgba(0,255,148,0.3)]' 
            : 'bg-white text-black border-white hover:bg-gray-200'}
        `}
      >
        {connected ? (
          <>
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 01-1.043 3.296 3.745 3.745 0 01-3.296 1.043A3.745 3.745 0 0112 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 01-3.296-1.043 3.745 3.745 0 01-1.043-3.296A3.745 3.745 0 013 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 011.043-3.296 3.746 3.746 0 013.296-1.043A3.746 3.746 0 0112 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 013.296 1.043 3.746 3.746 0 011.043 3.296A3.745 3.745 0 0121 12z" />
            </svg>
            Identity Verified
          </>
        ) : (
          <>
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253m-15.686 0A11.953 11.953 0 0112 10.5c2.998 0 5.74-1.1 7.843-2.918m-15.686 0A8.959 8.959 0 013 12c0 .778.099 1.533.284 2.253m0 0A11.959 11.959 0 0112 18V6a11.959 11.959 0 01-5.716 9.253z" />
            </svg>
            Connect Digital Identity
          </>
        )}
      </motion.button>
      
      <motion.div 
        animate={{ opacity: connected ? 1 : 0, y: connected ? 0 : -10 }}
        className="mt-6 text-sm text-gray-500 font-mono"
      >
        {connected && "HTTP 402 PAYMENT CHANNEL OPEN // WALLET ACTIVE"}
      </motion.div>
    </div>
  );
};