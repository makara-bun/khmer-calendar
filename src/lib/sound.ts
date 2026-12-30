/** A short paper-tear sound made from filtered noise; no audio files needed. */
let ctx: AudioContext | null = null

export function playTear(strength = 1) {
  try {
    ctx ??= new AudioContext()
    if (ctx.state === 'suspended') void ctx.resume()
    const dur = 0.32
    const rate = ctx.sampleRate
    const buf = ctx.createBuffer(1, Math.floor(rate * dur), rate)
    const data = buf.getChannelData(0)
    // crackly noise: bursts of fibres giving way
    let gate = 0
    for (let i = 0; i < data.length; i++) {
      if (Math.random() < 0.004) gate = 0.4 + Math.random() * 0.6
      gate *= 0.9993
      const env = Math.min(1, i / (rate * 0.01)) * (1 - i / data.length) ** 1.4
      data[i] = (Math.random() * 2 - 1) * (0.25 + gate) * env
    }
    const src = ctx.createBufferSource()
    src.buffer = buf
    const band = ctx.createBiquadFilter()
    band.type = 'bandpass'
    band.Q.value = 0.8
    band.frequency.setValueAtTime(1800, ctx.currentTime)
    band.frequency.linearRampToValueAtTime(4200, ctx.currentTime + dur)
    const gain = ctx.createGain()
    gain.gain.value = 0.55 * strength
    src.connect(band).connect(gain).connect(ctx.destination)
    src.start()
  } catch {
    /* audio not available */
  }
}
