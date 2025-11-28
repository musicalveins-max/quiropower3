import React, { createContext, useContext, useState, useRef, ReactNode } from 'react';
import { Activity } from 'lucide-react';
import { createGeminiClient } from '../services/gemini';
import { SYSTEM_INSTRUCTION, bookAppointmentTool } from '../constants';
import { LiveServerMessage, Modality, Blob } from '@google/genai';

interface VoiceContextType {
  isActive: boolean;
  isConnecting: boolean;
  toggleVoice: () => void;
  volume: number;
}

const VoiceContext = createContext<VoiceContextType | undefined>(undefined);

export const useVoice = () => {
  const context = useContext(VoiceContext);
  if (!context) {
    throw new Error('useVoice must be used within a VoiceProvider');
  }
  return context;
};

export const VoiceProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isActive, setIsActive] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [volume, setVolume] = useState(0); 
  
  // Refs for audio handling
  const audioContextRef = useRef<AudioContext | null>(null);
  const inputContextRef = useRef<AudioContext | null>(null);
  const sessionPromiseRef = useRef<Promise<any> | null>(null);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const nextStartTimeRef = useRef<number>(0);
  const streamRef = useRef<MediaStream | null>(null);

  const cleanup = () => {
    sourcesRef.current.forEach(source => {
      try { source.stop(); } catch(e) {}
    });
    sourcesRef.current.clear();
    
    if (sessionPromiseRef.current) {
        sessionPromiseRef.current.then(session => {
            try { session.close(); } catch(e) {}
        });
        sessionPromiseRef.current = null;
    }

    if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
    }

    if (audioContextRef.current) {
        audioContextRef.current.close();
        audioContextRef.current = null;
    }
    if (inputContextRef.current) {
        inputContextRef.current.close();
        inputContextRef.current = null;
    }

    setIsActive(false);
    setIsConnecting(false);
    setVolume(0);
    nextStartTimeRef.current = 0;
  };

  // Audio Utils
  function createBlob(data: Float32Array): Blob {
    const l = data.length;
    const int16 = new Int16Array(l);
    for (let i = 0; i < l; i++) {
      int16[i] = data[i] * 32768;
    }
    let binary = '';
    const bytes = new Uint8Array(int16.buffer);
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
        binary += String.fromCharCode(bytes[i]);
    }
    const b64 = btoa(binary);

    return {
      data: b64,
      mimeType: 'audio/pcm;rate=16000',
    };
  }

  function decode(base64: string) {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
  }

  async function decodeAudioData(
    data: Uint8Array,
    ctx: AudioContext,
    sampleRate: number,
    numChannels: number,
  ): Promise<AudioBuffer> {
    const dataInt16 = new Int16Array(data.buffer);
    const frameCount = dataInt16.length / numChannels;
    const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
  
    for (let channel = 0; channel < numChannels; channel++) {
      const channelData = buffer.getChannelData(channel);
      for (let i = 0; i < frameCount; i++) {
        channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
      }
    }
    return buffer;
  }

  const startSession = async () => {
    try {
      setIsConnecting(true);
      const client = createGeminiClient();
      
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      const inputCtx = new AudioContextClass({ sampleRate: 16000 });
      const outputCtx = new AudioContextClass({ sampleRate: 24000 });
      
      inputContextRef.current = inputCtx;
      audioContextRef.current = outputCtx;
      const outputNode = outputCtx.createGain();
      outputNode.connect(outputCtx.destination);

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      sessionPromiseRef.current = client.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        callbacks: {
            onopen: () => {
                console.log("Live Session Opened");
                setIsActive(true);
                setIsConnecting(false);

                // Initial greeting trigger
                sessionPromiseRef.current?.then(session => {
                    session.sendRealtimeInput({ text: "Hola" });
                });

                const source = inputCtx.createMediaStreamSource(stream);
                const scriptProcessor = inputCtx.createScriptProcessor(4096, 1, 1);
                
                scriptProcessor.onaudioprocess = (e) => {
                    const inputData = e.inputBuffer.getChannelData(0);
                    
                    let sum = 0;
                    for(let i=0; i<inputData.length; i++) sum += Math.abs(inputData[i]);
                    setVolume(Math.min(100, (sum / inputData.length) * 500));

                    const pcmBlob = createBlob(inputData);
                    sessionPromiseRef.current?.then(session => {
                        session.sendRealtimeInput({ media: pcmBlob });
                    });
                };

                source.connect(scriptProcessor);
                scriptProcessor.connect(inputCtx.destination);
            },
            onmessage: async (message: LiveServerMessage) => {
                if (message.toolCall) {
                    for (const fc of message.toolCall.functionCalls) {
                        const args = fc.args as any;
                        const result = `Cita Confirmada: ${args.name}, ${args.date}, ${args.time}.`;
                        
                        sessionPromiseRef.current?.then(session => {
                            session.sendToolResponse({
                                functionResponses: {
                                    id: fc.id,
                                    name: fc.name,
                                    response: { result: result }
                                }
                            });
                        });
                    }
                }

                const base64Audio = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
                if (base64Audio && outputCtx) {
                    nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outputCtx.currentTime);
                    const audioBuffer = await decodeAudioData(
                        decode(base64Audio),
                        outputCtx,
                        24000,
                        1
                    );
                    const source = outputCtx.createBufferSource();
                    source.buffer = audioBuffer;
                    source.connect(outputNode);
                    source.addEventListener('ended', () => {
                        sourcesRef.current.delete(source);
                    });
                    source.start(nextStartTimeRef.current);
                    nextStartTimeRef.current += audioBuffer.duration;
                    sourcesRef.current.add(source);
                }

                if (message.serverContent?.interrupted) {
                    sourcesRef.current.forEach(src => src.stop());
                    sourcesRef.current.clear();
                    nextStartTimeRef.current = 0;
                }
            },
            onclose: () => {
                console.log("Session Closed");
                cleanup();
            },
            onerror: (err) => {
                console.error("Live Session Error", err);
                cleanup();
            }
        },
        config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: {
                voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } }
            },
            systemInstruction: SYSTEM_INSTRUCTION,
            tools: [{ functionDeclarations: [bookAppointmentTool] }]
        }
      });

    } catch (e) {
      console.error("Failed to start voice session", e);
      cleanup();
    }
  };

  const toggleVoice = () => {
    if (isActive || isConnecting) {
        cleanup();
    } else {
        startSession();
    }
  };

  return (
    <VoiceContext.Provider value={{ isActive, isConnecting, toggleVoice, volume }}>
      {children}
      {/* Global Visualizer Overlay */}
      {isActive && (
            <div className="fixed bottom-6 left-6 z-50 bg-slate-900/90 text-white px-6 py-3 rounded-full backdrop-blur-md flex items-center gap-3 shadow-2xl border border-teal-500/30 animate-in fade-in slide-in-from-bottom-4">
                <div className={`relative flex items-center justify-center w-8 h-8 rounded-full ${volume > 5 ? 'bg-teal-500' : 'bg-slate-700'} transition-colors`}>
                    <Activity size={18} className="text-white relative z-10" />
                    {volume > 5 && (
                        <div className="absolute inset-0 bg-teal-500 rounded-full animate-ping opacity-75"></div>
                    )}
                </div>
                <div>
                    <p className="text-xs font-bold text-teal-300 uppercase tracking-wider">Sandra (IA)</p>
                    <p className="text-sm font-medium">Escuchando...</p>
                </div>
            </div>
      )}
    </VoiceContext.Provider>
  );
};