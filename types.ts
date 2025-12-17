export interface GroundingChunk {
  web?: {
    uri: string;
    title: string;
  };
  maps?: {
    uri: string;
    title: string;
  };
}

export interface HubLocation {
  name: string;
  lat: number;
  lng: number;
  description: string;
}

export interface AnalysisResult {
  text: string;
  sources: GroundingChunk[];
  locations?: HubLocation[];
  tokenCost?: number;
  byteSize?: number;
}

export enum AnalysisType {
  VALUATION = 'VALUATION',
  CONTENT_QUALITY = 'CONTENT_QUALITY',
  LOCAL_IMPACT = 'LOCAL_IMPACT'
}

export interface UserProfile {
  name: string;
  connected: boolean;
  walletAddress?: string; // Concept for HTTP 402
}