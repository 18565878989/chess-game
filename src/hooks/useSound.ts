import { useCallback, useRef } from 'react';

type SoundType = 'move' | 'capture' | 'check' | 'castling' | 'gameOver' | 'click';

function createOscillatorSound(
  ctx: AudioContext,
  type: OscillatorType,
  frequency: number,
  duration: number,
  gainValue: number
): void {
  const oscillator = ctx.createOscillator();
  const gainNode = ctx.createGain();

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, ctx.currentTime);

  gainNode.gain.setValueAtTime(gainValue, ctx.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);

  oscillator.connect(gainNode);
  gainNode.connect(ctx.destination);

  oscillator.start(ctx.currentTime);
  oscillator.stop(ctx.currentTime + duration);
}

export function useSound() {
  const audioContextRef = useRef<AudioContext | null>(null);
  const enabledRef = useRef(true);

  const getAudioContext = useCallback(() => {
    if (!audioContextRef.current) {
      audioContextRef.current = new AudioContext();
    }
    return audioContextRef.current;
  }, []);

  const playSound = useCallback((type: SoundType) => {
    if (!enabledRef.current) return;

    try {
      const ctx = getAudioContext();

      switch (type) {
        case 'move':
          createOscillatorSound(ctx, 'sine', 440, 0.1, 0.1);
          break;
        case 'capture':
          createOscillatorSound(ctx, 'sawtooth', 220, 0.15, 0.15);
          createOscillatorSound(ctx, 'sine', 330, 0.1, 0.1);
          break;
        case 'check':
          createOscillatorSound(ctx, 'square', 880, 0.2, 0.1);
          setTimeout(() => createOscillatorSound(ctx, 'square', 660, 0.2, 0.1), 150);
          break;
        case 'castling':
          createOscillatorSound(ctx, 'sine', 330, 0.1, 0.1);
          setTimeout(() => createOscillatorSound(ctx, 'sine', 440, 0.1, 0.1), 100);
          setTimeout(() => createOscillatorSound(ctx, 'sine', 550, 0.1, 0.1), 200);
          break;
        case 'gameOver':
          createOscillatorSound(ctx, 'sine', 523, 0.3, 0.15);
          setTimeout(() => createOscillatorSound(ctx, 'sine', 659, 0.3, 0.15), 200);
          setTimeout(() => createOscillatorSound(ctx, 'sine', 784, 0.5, 0.15), 400);
          break;
        case 'click':
          createOscillatorSound(ctx, 'sine', 600, 0.05, 0.05);
          break;
      }
    } catch (e) {
      console.warn('Audio not available');
    }
  }, [getAudioContext]);

  const toggleSound = useCallback(() => {
    enabledRef.current = !enabledRef.current;
    return enabledRef.current;
  }, []);

  return { playSound, toggleSound, isEnabled: enabledRef.current };
}
