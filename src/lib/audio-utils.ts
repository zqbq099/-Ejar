/**
 * Audio utilities for the Aijar app.
 * Generates sounds programmatically using Web Audio API.
 */

export const playCoinSound = () => {
  if (typeof window === 'undefined') return;
  const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  const oscillator = audioCtx.createOscillator();
  const gainNode = audioCtx.createGain();

  oscillator.type = 'sine';
  oscillator.frequency.setValueAtTime(880, audioCtx.currentTime); // A5
  oscillator.frequency.exponentialRampToValueAtTime(1760, audioCtx.currentTime + 0.1); // A6

  gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.2);

  oscillator.connect(gainNode);
  gainNode.connect(audioCtx.destination);

  oscillator.start();
  oscillator.stop(audioCtx.currentTime + 0.2);
};

export const playSuccessSound = () => {
  if (typeof window === 'undefined') return;
  const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  
  const playNote = (freq: number, start: number, duration: number) => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime + start);
    gain.gain.setValueAtTime(0.1, audioCtx.currentTime + start);
    gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + start + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(audioCtx.currentTime + start);
    osc.stop(audioCtx.currentTime + start + duration);
  };

  playNote(523.25, 0, 0.1); // C5
  playNote(659.25, 0.1, 0.1); // E5
  playNote(783.99, 0.2, 0.2); // G5
};
