export function createBlip() {
  let audio: AudioContext | null = null;

  return function blip(frequency: number, length = 0.09) {
    try {
      const context = (audio ||= new window.AudioContext());
      void context.resume();

      const oscillator = context.createOscillator();
      const gain = context.createGain();
      const time = context.currentTime;

      oscillator.frequency.setValueAtTime(frequency, time);
      oscillator.frequency.exponentialRampToValueAtTime(frequency * 1.8, time + length);
      gain.gain.setValueAtTime(0.2, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + length);

      oscillator.connect(gain).connect(context.destination);
      oscillator.start();
      oscillator.stop(time + length);
    } catch {
      // Audio is optional; the visual effects still work if it is unavailable.
    }
  };
}
