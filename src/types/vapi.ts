// VAPI Types and Interfaces

export type VoiceState = 'idle' | 'connecting' | 'listening' | 'speaking' | 'error';

export interface VapiMessage {
  type: string;
  transcript?: string;
  transcriptType?: 'partial' | 'final';
  message?: string;
}

export interface VapiConfig {
  publicKey: string;
  assistantId: string;
}

export interface VapiStartResponse {
  publicKey: string;
  assistantId: string;
}

export interface VapiError {
  message: string;
  code?: string;
}
