import type { TrackKind } from '../types'

/**
 * Single shared Web Audio graph. Every playable media element (video/audio) is routed
 * through it exactly once — the Web Audio spec forbids calling createMediaElementSource
 * on the same element twice, so source nodes are cached per element.
 * Also exposes a MediaStreamAudioDestinationNode so export can capture the exact
 * mixed audio the user hears in preview.
 */
class AudioEngine {
  ctx = new AudioContext()
  master = this.ctx.createGain()
  private recordingDest = this.ctx.createMediaStreamDestination()
  private trackGains = new Map<TrackKind, GainNode>()
  private sources = new WeakMap<HTMLMediaElement, MediaElementAudioSourceNode>()

  constructor() {
    this.master.connect(this.ctx.destination)
    this.master.connect(this.recordingDest)
  }

  resume() {
    if (this.ctx.state === 'suspended') void this.ctx.resume()
  }

  private gainFor(track: TrackKind): GainNode {
    let gain = this.trackGains.get(track)
    if (!gain) {
      gain = this.ctx.createGain()
      gain.connect(this.master)
      this.trackGains.set(track, gain)
    }
    return gain
  }

  setTrackVolume(track: TrackKind, volume: number) {
    this.gainFor(track).gain.value = volume
  }

  /** Route a media element's audio through the given track's gain node. Idempotent. */
  connectElement(el: HTMLMediaElement, track: TrackKind) {
    let source = this.sources.get(el)
    if (!source) {
      source = this.ctx.createMediaElementSource(el)
      this.sources.set(el, source)
    }
    source.disconnect()
    source.connect(this.gainFor(track))
  }

  get recordingStream(): MediaStream {
    return this.recordingDest.stream
  }
}

export const audioEngine = new AudioEngine()
