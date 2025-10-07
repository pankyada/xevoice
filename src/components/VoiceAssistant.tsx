'use client';

import { useEffect, useRef, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Vapi from '@vapi-ai/web';

type VoiceState = 'idle' | 'connecting' | 'listening' | 'speaking' | 'error';

export default function VoiceAssistant() {
  const [voiceState, setVoiceState] = useState<VoiceState>('idle');
  const [transcript, setTranscript] = useState('');
  const [assistantMessage, setAssistantMessage] = useState('');
  const [isInitialized, setIsInitialized] = useState(false);
  const vapiRef = useRef<Vapi | null>(null);

  // Memoize particle positions to prevent SSR hydration mismatch
  const particles = useMemo(() => {
    return [...Array(20)].map((_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}%`,
      duration: 3 + Math.random() * 2,
      delay: Math.random() * 2,
    }));
  }, []);

  useEffect(() => {
    // Initialize VAPI client
    const initVapi = async () => {
      try {
        const response = await fetch('/api/vapi/start', {
          method: 'POST',
        });

        if (!response.ok) {
          const errorData = await response.json();
          console.error('VAPI initialization failed:', errorData);
          throw new Error(errorData.error || 'Failed to initialize VAPI');
        }

        const data = await response.json();
        const { publicKey, warning } = data;

        if (warning) {
          console.warn('⚠️  ' + warning);
          console.warn('📝 Please configure VAPI credentials in .env.local');
          console.warn('   See CLERK_SETUP.md for instructions');
        }

        if (!publicKey || publicKey === 'demo-public-key') {
          console.warn('⚠️  Using demo mode. Voice features will not work until VAPI is configured.');
          setIsInitialized(true);
          return;
        }

        vapiRef.current = new Vapi(publicKey);
        setIsInitialized(true);

        // Set up event listeners
        vapiRef.current.on('call-start', () => {
          setVoiceState('listening');
          console.log('Call started');
        });

        vapiRef.current.on('call-end', () => {
          setVoiceState('idle');
          console.log('Call ended');
        });

        vapiRef.current.on('speech-start', () => {
          setVoiceState('listening');
          console.log('User speech started');
        });

        vapiRef.current.on('speech-end', () => {
          console.log('User speech ended');
        });

        vapiRef.current.on('message', (message: unknown) => {
          console.log('Message received:', message);
          
          const msg = message as { type?: string; transcriptType?: string; transcript?: string; message?: string };
          
          if (msg.type === 'transcript' && msg.transcriptType === 'partial') {
            setTranscript(msg.transcript || '');
          }
          
          if (msg.type === 'transcript' && msg.transcriptType === 'final') {
            setTranscript(msg.transcript || '');
          }

          if (msg.type === 'assistant-message') {
            setVoiceState('speaking');
            setAssistantMessage(msg.message || '');
          }
        });

        vapiRef.current.on('error', (error: unknown) => {
          console.error('VAPI error:', error);
          setVoiceState('error');
        });
      } catch (error) {
        console.error('Failed to initialize VAPI:', error);
        // Don't set error state on initialization, just log it
        // This allows the UI to still render in demo mode
        setIsInitialized(true);
      }
    };

    initVapi();

    return () => {
      if (vapiRef.current) {
        vapiRef.current.stop();
      }
    };
  }, []);

  const startConversation = async () => {
    if (!vapiRef.current || !isInitialized) {
      console.error('VAPI not initialized');
      return;
    }

    try {
      setVoiceState('connecting');
      const response = await fetch('/api/vapi/start', {
        method: 'POST',
      });

      const { assistantId } = await response.json();

      await vapiRef.current.start(assistantId);
    } catch (error) {
      console.error('Failed to start conversation:', error);
      setVoiceState('error');
    }
  };

  const stopConversation = () => {
    if (vapiRef.current) {
      vapiRef.current.stop();
      setVoiceState('idle');
      setTranscript('');
      setAssistantMessage('');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50 to-purple-50 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Animated Background Particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {particles.map((particle) => (
          <motion.div
            key={particle.id}
            className="absolute w-1 h-1 bg-cyan-500 rounded-full"
            style={{
              left: particle.left,
              top: particle.top,
            }}
            animate={{
              y: [0, -30, 0],
              opacity: [0, 1, 0],
              scale: [0, 1.5, 0],
            }}
            transition={{
              duration: particle.duration,
              repeat: Infinity,
              delay: particle.delay,
            }}
          />
        ))}
      </div>

      {/* Floating Gradient Orbs - Subtle */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute top-20 left-10 w-96 h-96 bg-gradient-to-br from-cyan-400/15 to-blue-500/10 rounded-full blur-3xl"
          animate={{
            x: [0, 80, 0],
            y: [0, 50, 0],
            scale: [1, 1.3, 1],
            opacity: [0.3, 0.4, 0.3],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
        <motion.div
          className="absolute bottom-10 right-20 w-[28rem] h-[28rem] bg-gradient-to-br from-purple-400/15 to-fuchsia-500/12 rounded-full blur-3xl"
          animate={{
            x: [0, -60, 0],
            y: [0, -70, 0],
            scale: [1, 1.4, 1],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: 1,
          }}
        />
        <motion.div
          className="absolute top-1/3 right-1/4 w-72 h-72 bg-gradient-to-br from-indigo-400/12 to-violet-500/10 rounded-full blur-3xl"
          animate={{
            x: [0, 50, 0],
            y: [0, -60, 0],
            scale: [1, 1.25, 1],
            opacity: [0.25, 0.35, 0.25],
          }}
          transition={{
            duration: 12,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: 2,
          }}
        />
      </div>

      {/* Animated Grid Pattern - Radial Blur Effect */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.08]">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `
              linear-gradient(to right, #64748b 1px, transparent 1px),
              linear-gradient(to bottom, #64748b 1px, transparent 1px)
            `,
            backgroundSize: '60px 60px',
          }}
        />
        {/* Radial blur overlay - blurred in center, clear at edges */}
        <div
          className="absolute inset-0"
          style={{
            background: 'radial-gradient(circle at center, rgba(255, 255, 255, 0.95) 0%, rgba(255, 255, 255, 0.8) 20%, rgba(255, 255, 255, 0.4) 40%, transparent 60%)',
            backdropFilter: 'blur(8px)',
            WebkitBackdropFilter: 'blur(8px)',
            maskImage: 'radial-gradient(circle at center, black 0%, black 30%, transparent 60%)',
            WebkitMaskImage: 'radial-gradient(circle at center, black 0%, black 30%, transparent 60%)',
          }}
        />
      </div>

      {/* Geometric Shapes - Floating */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* Circles */}
        <motion.div
          className="absolute top-1/4 left-1/3 w-20 h-20 border-2 border-cyan-400/30 rounded-full"
          animate={{
            scale: [1, 1.5, 1],
            opacity: [0.3, 0.6, 0.3],
            rotate: [0, 180, 360],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
        <motion.div
          className="absolute bottom-1/3 right-1/3 w-16 h-16 border-2 border-fuchsia-400/30 rounded-full"
          animate={{
            scale: [1, 1.3, 1],
            opacity: [0.3, 0.5, 0.3],
            rotate: [360, 180, 0],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: 1,
          }}
        />
        
        {/* Squares - Subtle */}
        <motion.div
          className="absolute top-1/3 left-1/4 w-24 h-24 border-[2px] border-indigo-500/20 rounded-lg backdrop-blur-sm"
          animate={{
            rotate: [0, 90, 180, 270, 360],
            opacity: [0.2, 0.35, 0.2],
            x: [0, 30, 0],
            y: [0, -30, 0],
            scale: [1, 1.1, 1],
          }}
          transition={{
            duration: 12,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
        <motion.div
          className="absolute bottom-1/3 right-1/3 w-20 h-20 border-[2px] border-purple-500/20 rounded-lg backdrop-blur-sm"
          animate={{
            rotate: [360, 270, 180, 90, 0],
            opacity: [0.2, 0.3, 0.2],
            x: [0, -25, 0],
            y: [0, 25, 0],
            scale: [1, 1.15, 1],
          }}
          transition={{
            duration: 14,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: 2,
          }}
        />
        <motion.div
          className="absolute top-1/2 right-1/4 w-16 h-16 border-[2px] border-cyan-500/18 rounded-md backdrop-blur-sm"
          animate={{
            rotate: [0, -180, -360],
            opacity: [0.18, 0.3, 0.18],
            scale: [1, 1.2, 1],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: 3,
          }}
        />
        <motion.div
          className="absolute top-2/3 left-1/3 w-14 h-14 border-[2px] border-fuchsia-500/18 rounded-md backdrop-blur-sm"
          animate={{
            rotate: [0, 180, 360],
            opacity: [0.18, 0.28, 0.18],
            scale: [1, 1.25, 1],
            x: [0, 20, 0],
          }}
          transition={{
            duration: 11,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: 4,
          }}
        />
      </div>

      {/* Corner Accent Lines - Subtle */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* Top Left */}
        <motion.div
          className="absolute top-0 left-0 w-48 h-48"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <motion.div
            className="absolute top-8 left-0 w-40 h-[2px] bg-gradient-to-r from-cyan-500/25 to-transparent rounded-full"
            animate={{
              scaleX: [0.5, 1, 0.5],
              opacity: [0.25, 0.4, 0.25],
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
          <motion.div
            className="absolute top-0 left-8 w-[2px] h-40 bg-gradient-to-b from-cyan-500/25 to-transparent rounded-full"
            animate={{
              scaleY: [0.5, 1, 0.5],
              opacity: [0.25, 0.4, 0.25],
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: 0.5,
            }}
          />
        </motion.div>

        {/* Bottom Right */}
        <motion.div
          className="absolute bottom-0 right-0 w-48 h-48"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <motion.div
            className="absolute bottom-8 right-0 w-40 h-[2px] bg-gradient-to-l from-fuchsia-500/25 to-transparent rounded-full"
            animate={{
              scaleX: [0.5, 1, 0.5],
              opacity: [0.25, 0.4, 0.25],
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: 1,
            }}
          />
          <motion.div
            className="absolute bottom-0 right-8 w-[2px] h-40 bg-gradient-to-t from-fuchsia-500/25 to-transparent rounded-full"
            animate={{
              scaleY: [0.5, 1, 0.5],
              opacity: [0.25, 0.4, 0.25],
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: 1.5,
            }}
          />
        </motion.div>

        {/* Top Right Corner Accent */}
        <motion.div
          className="absolute top-12 right-12 w-24 h-24"
          animate={{
            rotate: 360,
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: 'linear',
          }}
        >
          <div className="absolute inset-0 border-2 border-transparent border-t-purple-400/15 border-r-purple-400/15 rounded-full" />
        </motion.div>

        {/* Bottom Left Corner Accent */}
        <motion.div
          className="absolute bottom-12 left-12 w-24 h-24"
          animate={{
            rotate: -360,
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: 'linear',
          }}
        >
          <div className="absolute inset-0 border-2 border-transparent border-b-blue-400/15 border-l-blue-400/15 rounded-full" />
        </motion.div>
      </div>

      <div className="max-w-2xl w-full relative z-10">
        {/* Main Voice Assistant UI */}
        <div className="relative">
          {/* Enhanced Animated Background Glow - Multiple Layers */}
          <AnimatePresence>
            {(voiceState === 'listening' || voiceState === 'speaking') && (
              <motion.div
                className="absolute inset-0 -z-10"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                {/* Primary Glow */}
                <motion.div
                  className={`absolute inset-0 rounded-full blur-3xl ${
                    voiceState === 'listening'
                      ? 'bg-cyan-500/20'
                      : 'bg-fuchsia-500/20'
                  }`}
                  animate={{
                    scale: [1, 1.3, 1],
                    opacity: [0.2, 0.3, 0.2],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                />
                {/* Secondary Glow */}
                <motion.div
                  className={`absolute inset-0 rounded-full blur-2xl ${
                    voiceState === 'listening'
                      ? 'bg-blue-500/15'
                      : 'bg-purple-500/15'
                  }`}
                  animate={{
                    scale: [1.2, 1, 1.2],
                    opacity: [0.15, 0.25, 0.15],
                    rotate: [0, 180, 360],
                  }}
                  transition={{
                    duration: 4,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                />
                {/* Tertiary Accent Glow */}
                <motion.div
                  className={`absolute inset-0 rounded-full blur-xl ${
                    voiceState === 'listening'
                      ? 'bg-emerald-400/10'
                      : 'bg-pink-400/10'
                  }`}
                  animate={{
                    scale: [1, 1.5, 1],
                    opacity: [0.1, 0.2, 0.1],
                    rotate: [360, 0, 360],
                  }}
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Central Voice Orb */}
          <div className="flex flex-col items-center justify-center space-y-8 py-12">
            <motion.div
              className="relative w-72 h-72 flex items-center justify-center"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {/* Particle Orbit System - Only when active */}
              {(voiceState === 'listening' || voiceState === 'speaking') && (
                <>
                  {[...Array(12)].map((_, i) => (
                    <motion.div
                      key={`particle-${i}`}
                      className={`absolute w-1.5 h-1.5 rounded-full ${
                        voiceState === 'listening'
                          ? 'bg-cyan-400'
                          : 'bg-fuchsia-400'
                      }`}
                      style={{
                        top: '50%',
                        left: '50%',
                      }}
                      animate={{
                        x: [
                          0,
                          Math.cos((i * Math.PI * 2) / 12) * 150,
                          0,
                        ],
                        y: [
                          0,
                          Math.sin((i * Math.PI * 2) / 12) * 150,
                          0,
                        ],
                        opacity: [0, 0.8, 0],
                        scale: [0, 1.2, 0],
                      }}
                      transition={{
                        duration: 2.5,
                        repeat: Infinity,
                        delay: i * 0.15,
                        ease: 'easeOut',
                      }}
                    />
                  ))}
                </>
              )}

              {/* Elegant Outer Ring - Subtle when idle, prominent when active */}
              {(voiceState === 'listening' || voiceState === 'speaking') && (
                <motion.div
                  className="absolute inset-0 rounded-full"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <motion.div
                    className="absolute inset-0 rounded-full border border-opacity-40"
                    style={{
                      borderColor: voiceState === 'listening' ? '#06b6d4' : '#d946ef',
                    }}
                    animate={{
                      scale: [1, 1.15, 1],
                      opacity: [0.3, 0.6, 0.3],
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                  />
                </motion.div>
              )}

              {/* Secondary Ring - Animated when active */}
              {(voiceState === 'listening' || voiceState === 'speaking') && (
                <motion.div
                  className={`absolute inset-6 rounded-full ${
                    voiceState === 'listening'
                      ? 'border-2 border-cyan-400/50'
                      : 'border-2 border-fuchsia-400/50'
                  }`}
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{
                    scale: [1, 1.08, 1],
                    opacity: [0.4, 0.7, 0.4],
                    rotate: [0, 180, 360],
                  }}
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                />
              )}

              {/* Subtle inner glow when active */}
              {(voiceState === 'listening' || voiceState === 'speaking') && (
                <motion.div
                  className={`absolute inset-16 rounded-full blur-2xl ${
                    voiceState === 'listening'
                      ? 'bg-cyan-400/15'
                      : 'bg-fuchsia-400/15'
                  }`}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{
                    scale: [1, 1.3, 1],
                    opacity: [0.15, 0.3, 0.15],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                />
              )}

              {/* Core Orb - Elegant and refined with floating effect */}
              <motion.button
                onClick={
                  voiceState === 'idle' || voiceState === 'error'
                    ? startConversation
                    : stopConversation
                }
                className={`relative w-44 h-44 rounded-full flex items-center justify-center transition-all duration-700 overflow-hidden border-2 ${
                  voiceState === 'listening'
                    ? 'bg-gradient-to-br from-white via-cyan-50 to-cyan-100 border-cyan-300/70'
                    : voiceState === 'speaking'
                    ? 'bg-gradient-to-br from-white via-fuchsia-50 to-fuchsia-100 border-fuchsia-300/70'
                    : voiceState === 'connecting'
                    ? 'bg-gradient-to-br from-white via-amber-50 to-amber-100 border-amber-300/70'
                    : voiceState === 'error'
                    ? 'bg-gradient-to-br from-white via-red-50 to-red-100 border-red-300/70'
                    : 'bg-gradient-to-br from-white via-slate-50 to-slate-100 border-slate-300/70 hover:border-slate-400/80'
                }`}
                style={{
                  boxShadow: voiceState === 'listening'
                    ? '0 20px 60px rgba(6, 182, 212, 0.35), 0 8px 24px rgba(6, 182, 212, 0.25), 0 0 40px rgba(6, 182, 212, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.8), inset 0 -2px 20px rgba(6, 182, 212, 0.1)'
                    : voiceState === 'speaking'
                    ? '0 20px 60px rgba(217, 70, 239, 0.35), 0 8px 24px rgba(217, 70, 239, 0.25), 0 0 40px rgba(217, 70, 239, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.8), inset 0 -2px 20px rgba(217, 70, 239, 0.1)'
                    : voiceState === 'idle'
                    ? '0 20px 50px rgba(100, 116, 139, 0.15), 0 8px 20px rgba(100, 116, 139, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.9), inset 0 -1px 10px rgba(100, 116, 139, 0.05)'
                    : '0 15px 40px rgba(100, 116, 139, 0.2), 0 6px 16px rgba(100, 116, 139, 0.15), inset 0 1px 0 rgba(255, 255, 255, 0.8)',
                }}
                animate={
                  voiceState === 'speaking'
                    ? {
                        scale: [1, 1.05, 1],
                        y: [0, -8, 0],
                        rotate: -8,
                      }
                    : voiceState === 'listening'
                    ? {
                        scale: [1, 1.02, 1],
                        y: [0, -4, 0],
                        rotate: -8,
                      }
                    : voiceState === 'connecting'
                    ? {
                        rotate: 360,
                        y: [0, -6, 0],
                      }
                    : voiceState === 'idle'
                    ? {
                        y: [0, -6, 0],
                        rotate: 0,
                      }
                    : {
                        rotate: 0,
                      }
                }
                transition={
                  voiceState === 'speaking'
                    ? {
                        duration: 0.6,
                        repeat: Infinity,
                        ease: 'easeInOut',
                        rotate: {
                          duration: 0.3,
                          ease: 'easeOut',
                        },
                      }
                    : voiceState === 'listening'
                    ? {
                        duration: 2.5,
                        repeat: Infinity,
                        ease: 'easeInOut',
                        rotate: {
                          duration: 0.3,
                          ease: 'easeOut',
                        },
                      }
                    : voiceState === 'connecting'
                    ? {
                        rotate: {
                          duration: 2,
                          repeat: Infinity,
                          ease: 'linear',
                        },
                        y: {
                          duration: 3,
                          repeat: Infinity,
                          ease: 'easeInOut',
                        },
                      }
                    : voiceState === 'idle'
                    ? {
                        duration: 4,
                        repeat: Infinity,
                        ease: 'easeInOut',
                        rotate: {
                          duration: 0.15,
                          ease: 'easeOut',
                        },
                      }
                    : {
                        duration: 0.15,
                      }
                }
                disabled={voiceState === 'connecting'}
              >
                {/* Top highlight - creates 3D glass effect */}
                <div className="absolute inset-0 rounded-full bg-gradient-to-b from-white/60 via-white/20 to-transparent" style={{ clipPath: 'ellipse(90% 40% at 50% 20%)' }} />
                
                {/* Side lighting for depth */}
                <div className="absolute inset-0 rounded-full bg-gradient-to-br from-white/30 via-transparent to-black/5" />
                
                {/* Elegant shine effect - only when active */}
                {(voiceState === 'listening' || voiceState === 'speaking') && (
                  <motion.div
                    className={`absolute inset-0 bg-gradient-to-tr ${
                      voiceState === 'listening'
                        ? 'from-cyan-400/0 via-cyan-400/30 to-cyan-400/0'
                        : 'from-fuchsia-400/0 via-fuchsia-400/30 to-fuchsia-400/0'
                    }`}
                    animate={{
                      x: ['-200%', '200%'],
                    }}
                    transition={{
                      duration: 3,
                      repeat: Infinity,
                      ease: 'easeInOut',
                      repeatDelay: 1,
                    }}
                  />
                )}
                <AnimatePresence mode="wait">
                  {voiceState === 'idle' && (
                    <motion.svg
                      key="mic"
                      initial={{ opacity: 0, scale: 0.8, rotate: 0 }}
                      animate={{ opacity: 1, scale: 1, rotate: 0 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      className="w-14 h-14 text-slate-600 relative z-10"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.5}
                        d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
                      />
                    </motion.svg>
                  )}
                  {voiceState === 'listening' && (
                    <motion.div
                      key="listening"
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      className="flex space-x-2.5 relative z-10"
                    >
                      {[0, 1, 2, 3].map((i) => (
                        <motion.div
                          key={i}
                          className="w-1.5 bg-gradient-to-t from-cyan-600 to-cyan-400 rounded-full"
                          animate={{
                            height: ['2rem', '3.5rem', '1.5rem', '3rem'],
                          }}
                          transition={{
                            duration: 1.2,
                            repeat: Infinity,
                            ease: 'easeInOut',
                            delay: i * 0.15,
                          }}
                        />
                      ))}
                    </motion.div>
                  )}
                  {voiceState === 'speaking' && (
                    <motion.div
                      key="speaking"
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      className="flex space-x-1.5 relative z-10"
                    >
                      {[0, 1, 2, 3, 4, 5].map((i) => (
                        <motion.div
                          key={i}
                          className="w-1 bg-gradient-to-t from-fuchsia-600 to-fuchsia-400 rounded-full"
                          animate={{
                            height: ['1.5rem', '3rem', '1rem', '3.5rem', '2rem'],
                          }}
                          transition={{
                            duration: 0.8,
                            repeat: Infinity,
                            ease: 'easeInOut',
                            delay: i * 0.08,
                          }}
                        />
                      ))}
                    </motion.div>
                  )}
                  {voiceState === 'connecting' && (
                    <motion.div
                      key="connecting"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="relative z-10"
                    >
                      <div className="w-12 h-12 border-[3px] border-amber-500/30 border-t-amber-500 rounded-full" />
                    </motion.div>
                  )}
                  {voiceState === 'error' && (
                    <motion.svg
                      key="error"
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      className="w-14 h-14 text-red-500 relative z-10"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.5}
                        d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </motion.svg>
                  )}
                </AnimatePresence>
              </motion.button>
            </motion.div>

            {/* Status Text */}
            <motion.div
              className="text-center space-y-3"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <motion.h1
                className="text-5xl font-bold bg-gradient-to-r from-cyan-600 via-fuchsia-600 to-purple-600 bg-clip-text text-transparent"
                animate={{
                  backgroundPosition: ['0%', '100%', '0%'],
                }}
                transition={{
                  duration: 5,
                  repeat: Infinity,
                  ease: 'linear',
                }}
                style={{
                  backgroundSize: '200% auto',
                }}
              >
                Assistant
              </motion.h1>
              <motion.p
                className={`text-lg font-medium ${
                  voiceState === 'listening'
                    ? 'text-cyan-700'
                    : voiceState === 'speaking'
                    ? 'text-fuchsia-700'
                    : voiceState === 'connecting'
                    ? 'text-amber-700'
                    : voiceState === 'error'
                    ? 'text-red-700'
                    : 'text-slate-700'
                }`}
                animate={
                  voiceState !== 'idle'
                    ? {
                        opacity: [1, 0.7, 1],
                      }
                    : {}
                }
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              >
                {voiceState === 'idle' && '✨ Tap to start conversation'}
                {voiceState === 'connecting' && '🔗 Connecting...'}
                {voiceState === 'listening' && '🎤 Listening...'}
                {voiceState === 'speaking' && '💬 Speaking...'}
                {voiceState === 'error' && '⚠️ Error - Tap to retry'}
              </motion.p>
            </motion.div>

            {/* Transcript Display */}
            <AnimatePresence>
              {transcript && (
                <motion.div
                  initial={{ opacity: 0, y: 20, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -20, scale: 0.9 }}
                  className="w-full max-w-lg"
                >
                  <motion.div
                    className="bg-gradient-to-br from-cyan-100 via-blue-50 to-white backdrop-blur-xl rounded-3xl p-6 border border-cyan-400 shadow-xl shadow-cyan-500/30 relative overflow-hidden"
                    animate={{
                      borderColor: ['rgba(34, 211, 238, 0.6)', 'rgba(6, 182, 212, 0.8)', 'rgba(34, 211, 238, 0.6)'],
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                  >
                    <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-400/20 rounded-full blur-3xl" />
                    <p className="text-sm text-cyan-700 mb-2 font-semibold tracking-wide flex items-center gap-2">
                      <span className="w-2 h-2 bg-cyan-500 rounded-full animate-pulse" />
                      You said:
                    </p>
                    <p className="text-slate-800 text-lg leading-relaxed relative z-10 font-medium">{transcript}</p>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Assistant Message Display */}
            <AnimatePresence>
              {assistantMessage && (
                <motion.div
                  initial={{ opacity: 0, y: 20, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -20, scale: 0.9 }}
                  className="w-full max-w-lg"
                >
                  <motion.div
                    className="bg-gradient-to-br from-fuchsia-100 via-purple-50 to-white backdrop-blur-xl rounded-3xl p-6 border border-fuchsia-400 shadow-xl shadow-fuchsia-500/30 relative overflow-hidden"
                    animate={{
                      borderColor: ['rgba(232, 121, 249, 0.6)', 'rgba(217, 70, 239, 0.8)', 'rgba(232, 121, 249, 0.6)'],
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                  >
                    <div className="absolute top-0 right-0 w-32 h-32 bg-fuchsia-400/20 rounded-full blur-3xl" />
                    <p className="text-sm text-fuchsia-700 mb-2 font-semibold tracking-wide flex items-center gap-2">
                      <span className="w-2 h-2 bg-fuchsia-500 rounded-full animate-pulse" />
                      Assistant:
                    </p>
                    <p className="text-slate-800 text-lg leading-relaxed relative z-10 font-medium">{assistantMessage}</p>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Action Button (when active) */}
            {voiceState !== 'idle' && voiceState !== 'error' && (
              <motion.button
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={stopConversation}
                className="mt-8 px-10 py-4 bg-gradient-to-r from-red-500 via-rose-500 to-pink-500 hover:from-red-600 hover:via-rose-600 hover:to-pink-600 text-white rounded-full font-bold transition-all shadow-2xl shadow-red-500/40 border border-red-400/30"
              >
                <span className="flex items-center gap-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                  End Conversation
                </span>
              </motion.button>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
