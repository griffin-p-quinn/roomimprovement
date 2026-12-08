export function walkAudio() {
  let context;
  let master;
  let noise;
  let enabled = false;

  function burst({ length, low, resonance, level, tone = 0 }) {
    if (!enabled || context.state !== 'running') return;
    const now = context.currentTime;
    const source = context.createBufferSource();
    source.buffer = noise;
    const filter = context.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = low;
    filter.Q.value = resonance;
    const gain = context.createGain();
    gain.gain.setValueAtTime(.001, now);
    gain.gain.linearRampToValueAtTime(level, now + .009);
    gain.gain.exponentialRampToValueAtTime(.001, now + length);
    source.connect(filter).connect(gain).connect(master);
    source.start(now, Math.random() * .46);
    source.stop(now + length + .003);
    if (!tone) return;
    const body = context.createOscillator();
    body.type = 'sine';
    body.frequency.setValueAtTime(tone, now);
    body.frequency.exponentialRampToValueAtTime(tone * .73, now + .065);
    const impact = context.createGain();
    impact.gain.setValueAtTime(level * .44, now);
    impact.gain.exponentialRampToValueAtTime(.001, now + .080);
    body.connect(impact).connect(master);
    body.start(now);
    body.stop(now + .082);
  }

  return {
    async toggle() {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return false;
      if (!context) {
        context = new Audio();
        master = context.createGain();
        master.gain.value = .71;
        master.connect(context.destination);
        noise = context.createBuffer(1, context.sampleRate, context.sampleRate);
        const samples = noise.getChannelData(0);
        for (let i = 0; i < samples.length; i++) samples[i] = 2 * Math.random() - 1;
      }
      if (enabled) {
        enabled = false;
        await context.suspend();
      } else {
        await context.resume();
        enabled = true;
        burst({ length: .065, low: 1850, resonance: .9, level: .06, tone: 230 });
      }
      return enabled;
    },
    step(room, slim) {
      const tile = room === 'bath';
      burst({
        length: slim ? .14 : .095,
        low: slim ? 950 : tile ? 1300 : 620 + Math.random() * 130,
        resonance: tile ? .84 : .64,
        level: slim ? .085 : .15,
        tone: slim ? 0 : tile ? 116 : 78,
      });
    },
    interact(kind) {
      if (kind === 'seat') burst({ length: .17, low: 425, resonance: .7, level: .13, tone: 53 });
      else if (kind === 'hinge') burst({ length: .13, low: 1050, resonance: 1.15, level: .12, tone: 90 });
      else burst({ length: .062, low: 2210, resonance: 1.65, level: .095, tone: 260 });
    },
  };
}
