export enum AppState {
  IDLE = 'IDLE',
  PROCESSING = 'PROCESSING',
  COMPLETE = 'COMPLETE',
  ERROR = 'ERROR'
}

export interface ProcessedFile {
  name: string;
  originalSize: number;
  type: string;
  url?: string;
  content?: string; // For fixed text preview
  originalContent?: string; // For original text preview
  stats: {
    fixedSegments: number;
    paragraphsProcessed: number;
    directionality: 'RTL' | 'LTR' | 'MIXED';
  };
}

export interface CorrectionOptions {
  normalizeDigits: boolean; // Convert all to English or Persian context
  forceDirection: 'AUTO' | 'RTL' | 'LTR';
  fixPunctuation: boolean;
}

export interface ProcessingLog {
  timestamp: number;
  message: string;
  type: 'info' | 'success' | 'warning';
}