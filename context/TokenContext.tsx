import React, { createContext, useState, useContext, useEffect } from 'react';

interface TokenContextType {
  totalTokens: number;
  totalBytes: number;
  addUsage: (tokens: number, bytes: number) => void;
}

const TokenContext = createContext<TokenContextType>({
  totalTokens: 0,
  totalBytes: 0,
  addUsage: () => {},
});

export const useTokenContext = () => useContext(TokenContext);

export const TokenProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Initialize tokens from localStorage
  const [totalTokens, setTotalTokens] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('setrates_total_tokens');
      return saved ? parseInt(saved, 10) : 0;
    }
    return 0;
  });

  // Initialize bytes from localStorage
  const [totalBytes, setTotalBytes] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('setrates_total_bytes');
      return saved ? parseInt(saved, 10) : 0;
    }
    return 0;
  });

  // Persist to localStorage
  useEffect(() => {
    localStorage.setItem('setrates_total_tokens', totalTokens.toString());
    localStorage.setItem('setrates_total_bytes', totalBytes.toString());
  }, [totalTokens, totalBytes]);

  const addUsage = (tokens: number, bytes: number) => {
    setTotalTokens(prev => prev + tokens);
    setTotalBytes(prev => prev + bytes);
  };

  return (
    <TokenContext.Provider value={{ totalTokens, totalBytes, addUsage }}>
      {children}
    </TokenContext.Provider>
  );
};