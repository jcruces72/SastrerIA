export type Language = 'es' | 'en';

export interface AnalysisResult {
  biometrics: string;
  garment: string;
  fit: string;
  visualPrediction: string;
  advice: string;
  generatedImageUrl?: string; // New field for the visual simulation
}

export interface ImageFile {
  file: File;
  previewUrl: string;
  base64: string;
}

export enum AnalysisStatus {
  IDLE = 'IDLE',
  ANALYZING = 'ANALYZING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}