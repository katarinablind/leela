/**
 * TreeAudio — Biosensory audio engine for Leela
 *
 * Three voice layers always playing at low ambient level:
 *   Roots:  Sub-bass drone (40-80Hz), deep & grounding
 *   Trunk:  Mid-range warmth (150-400Hz), cello-like sustain
 *   Canopy: Crystalline shimmer (800-2000Hz), pentatonic melody
 *
 * Master chain: voices → gains → reverb → master gain → destination
 */

import type * as ToneType from "tone";

// We'll store the dynamically imported Tone module
let Tone: typeof ToneType | null = null;

// Pentatonic scale notes for canopy melody
const CANOPY_NOTES = ["C5", "D5", "E5", "G5", "A5", "C6", "D6"];

class TreeAudio {
  private initialized = false;
  private started = false;

  // Voices
  private rootsSynth: ToneType.FMSynth | null = null;
  private rootsSynth2: ToneType.FMSynth | null = null; // Detuned for beating
  private trunkSynth: ToneType.PolySynth | null = null;
  private canopySynth: ToneType.AMSynth | null = null;

  // Filters
  private rootsFilter: ToneType.Filter | null = null;
  private trunkFilter: ToneType.Filter | null = null;
  private canopyFilter: ToneType.Filter | null = null;

  // Gains (per-voice) — typed as any to avoid Tone.js generic mismatch with "decibels"
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private rootsGain: any = null;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private trunkGain: any = null;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private canopyGain: any = null;

  // Effects
  private reverb: ToneType.Reverb | null = null;
  private canopyDelay: ToneType.PingPongDelay | null = null;
  private trunkChorus: ToneType.Chorus | null = null;

  // Master
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private masterGain: any = null;

  // LFO for roots breathing
  private rootsLFO: ToneType.LFO | null = null;

  // Canopy melody scheduling
  private canopyLoop: ToneType.Loop | null = null;

  // Target gains for smooth transitions
  private rootsTargetDb = -24;
  private trunkTargetDb = -24;
  private canopyTargetDb = -24;

  // Ambient levels
  private readonly AMBIENT_DB = -14;
  private readonly SCROLL_FOCUS_DB = -4;
  private readonly CURSOR_BOOST_DB = 0;

  async init(): Promise<void> {
    if (this.initialized) return;

    try {
      Tone = await import("tone");
      this.initialized = true;
    } catch (e) {
      console.warn("Failed to load Tone.js:", e);
    }
  }

  async start(): Promise<void> {
    if (!Tone || this.started) return;

    try {
      await Tone.start();
    } catch {
      // AudioContext may already be running
    }

    // ─── Master chain ───
    this.reverb = new Tone.Reverb({ decay: 4, wet: 0.3 }).toDestination();
    this.masterGain = new Tone.Gain(-10, "decibels").connect(this.reverb);

    // ─── Roots Voice: Sub-bass drone ───
    this.rootsFilter = new Tone.Filter({ frequency: 120, type: "lowpass", Q: 2 });
    this.rootsGain = new Tone.Gain(this.AMBIENT_DB, "decibels").connect(this.masterGain);
    this.rootsFilter.connect(this.rootsGain);

    this.rootsSynth = new Tone.FMSynth({
      harmonicity: 0.5,
      modulationIndex: 2,
      oscillator: { type: "sine" },
      modulation: { type: "triangle" },
      envelope: { attack: 2, decay: 0.1, sustain: 1, release: 4 },
      modulationEnvelope: { attack: 0.5, decay: 0, sustain: 1, release: 0.5 },
      volume: -6,
    }).connect(this.rootsFilter);

    this.rootsSynth2 = new Tone.FMSynth({
      harmonicity: 0.5,
      modulationIndex: 1.5,
      oscillator: { type: "sine" },
      modulation: { type: "triangle" },
      envelope: { attack: 2, decay: 0.1, sustain: 1, release: 4 },
      modulationEnvelope: { attack: 0.5, decay: 0, sustain: 1, release: 0.5 },
      volume: -8,
    }).connect(this.rootsFilter);

    // Slow breathing LFO on roots gain
    this.rootsLFO = new Tone.LFO({ frequency: 0.05, min: -6, max: 0, type: "sine" });
    this.rootsLFO.connect(this.rootsGain.gain);
    this.rootsLFO.start();

    // Start root drones
    this.rootsSynth.triggerAttack("E1"); // ~41Hz
    this.rootsSynth2.triggerAttack("F1"); // ~43Hz, slight beating

    // ─── Trunk Voice: Warm mid-range ───
    this.trunkChorus = new Tone.Chorus({ frequency: 0.3, depth: 0.3, wet: 0.3 }).start();
    this.trunkFilter = new Tone.Filter({ frequency: 350, type: "bandpass", Q: 1.5 });
    this.trunkGain = new Tone.Gain(this.AMBIENT_DB, "decibels").connect(this.masterGain);
    this.trunkChorus.connect(this.trunkGain);
    this.trunkFilter.connect(this.trunkChorus);

    this.trunkSynth = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: "triangle" },
      envelope: { attack: 3, decay: 1, sustain: 0.8, release: 4 },
      volume: -8,
    }).connect(this.trunkFilter);

    // Slow sustained chord (Cmaj7 voicing)
    this.trunkSynth.triggerAttack(["C3", "E3", "G3", "B3"]);

    // ─── Canopy Voice: Crystalline shimmer ───
    this.canopyFilter = new Tone.Filter({ frequency: 600, type: "highpass" });
    this.canopyDelay = new Tone.PingPongDelay({ delayTime: 0.3, feedback: 0.25, wet: 0.3 });
    this.canopyGain = new Tone.Gain(this.AMBIENT_DB, "decibels").connect(this.masterGain);
    this.canopyDelay.connect(this.canopyGain);
    this.canopyFilter.connect(this.canopyDelay);

    this.canopySynth = new Tone.AMSynth({
      harmonicity: 2,
      oscillator: { type: "sine" },
      modulation: { type: "sine" },
      envelope: { attack: 0.5, decay: 0.8, sustain: 0.3, release: 2 },
      modulationEnvelope: { attack: 0.3, decay: 0.3, sustain: 0.5, release: 1 },
      volume: -10,
    }).connect(this.canopyFilter);

    // Random pentatonic melody loop
    this.canopyLoop = new Tone.Loop((time) => {
      const safeTime = Math.max(0, time);
      const note = CANOPY_NOTES[Math.floor(Math.random() * CANOPY_NOTES.length)];
      this.canopySynth?.triggerAttackRelease(note, "2n", safeTime);
    }, "2n");
    this.canopyLoop.humanize = "8n";
    this.canopyLoop.start();

    // Start the transport
    Tone.getTransport().bpm.value = 40; // Very slow for ambient feel
    Tone.getTransport().start();

    this.started = true;
  }

  getStatus() {
    return {
      initialized: this.initialized,
      started: this.started,
    };
  }

  /**
   * Hard-stop any site audio output.
   * This is intentionally aggressive for routes that embed other audio engines (like the Sound Map iframe).
   */
  async forceSilence(): Promise<void> {
    try {
      await this.init();
    } catch {
      // ignore
    }

    try {
      // Stop our own graph if it was started.
      this.dispose();
    } catch {
      // ignore
    }

    try {
      if (!Tone) return;
      // Stop transport scheduling and mute global destination.
      Tone.getTransport().stop();
      Tone.getTransport().cancel(0);
      Tone.Destination.mute = true;
      // Also ensure output gain is effectively silent if destination mute is ignored.
      Tone.Destination.volume.rampTo(-Infinity, 0.05);
    } catch {
      // ignore
    }
  }

  /**
   * Update audio based on scroll position
   * Called from the render loop (~60fps), but we throttle internally
   */
  private lastScrollUpdate = 0;
  updateScroll(progress: number): void {
    if (!this.started || !Tone) return;

    const now = performance.now();
    if (now - this.lastScrollUpdate < 50) return; // Throttle to ~20Hz
    this.lastScrollUpdate = now;

    const rampTime = 0.8;

    // Determine focus levels based on scroll section
    let rootsDb = this.AMBIENT_DB;
    let trunkDb = this.AMBIENT_DB;
    let canopyDb = this.AMBIENT_DB;

    if (progress < 0.15) {
      // Hero: all equal ambient
    } else if (progress < 0.35) {
      rootsDb = this.SCROLL_FOCUS_DB;
    } else if (progress < 0.55) {
      trunkDb = this.SCROLL_FOCUS_DB;
    } else if (progress < 0.75) {
      canopyDb = this.SCROLL_FOCUS_DB;
    } else {
      // Create & Trace: all equal ambient
    }

    this.rootsTargetDb = rootsDb;
    this.trunkTargetDb = trunkDb;
    this.canopyTargetDb = canopyDb;

    // Ramp to targets (only if no cursor boost is active)
    this.rootsGain?.gain.rampTo(rootsDb, rampTime);
    this.trunkGain?.gain.rampTo(trunkDb, rampTime);
    this.canopyGain?.gain.rampTo(canopyDb, rampTime);
  }

  /**
   * Update audio based on cursor interaction
   * Called from render loop
   */
  private lastCursorUpdate = 0;
  updateCursor(worldY: number, intensity: number, onTree: boolean): void {
    if (!this.started || !Tone) return;

    const now = performance.now();
    if (now - this.lastCursorUpdate < 50) return; // Throttle to ~20Hz
    this.lastCursorUpdate = now;

    if (!onTree || intensity < 0.01) {
      // No cursor interaction — return to scroll-based levels
      this.rootsGain?.gain.rampTo(this.rootsTargetDb, 0.8);
      this.trunkGain?.gain.rampTo(this.trunkTargetDb, 0.8);
      this.canopyGain?.gain.rampTo(this.canopyTargetDb, 0.8);

      // Close filters back
      this.rootsFilter?.frequency.rampTo(120, 0.8);
      this.trunkFilter?.frequency.rampTo(350, 0.8);
      return;
    }

    // Cursor is on tree — boost the voice matching cursor Y region
    const boostDb = this.CURSOR_BOOST_DB;
    const rampIn = 0.15;

    if (worldY < 0) {
      // Roots region
      this.rootsGain?.gain.rampTo(boostDb, rampIn);
      this.trunkGain?.gain.rampTo(this.trunkTargetDb, 0.5);
      this.canopyGain?.gain.rampTo(this.canopyTargetDb, 0.5);
      // Open filter slightly for "closer" feel
      this.rootsFilter?.frequency.rampTo(200, rampIn);
    } else if (worldY < 2.5) {
      // Trunk region
      this.trunkGain?.gain.rampTo(boostDb, rampIn);
      this.rootsGain?.gain.rampTo(this.rootsTargetDb, 0.5);
      this.canopyGain?.gain.rampTo(this.canopyTargetDb, 0.5);
      // Widen bandpass
      this.trunkFilter?.frequency.rampTo(500, rampIn);
    } else {
      // Canopy region
      this.canopyGain?.gain.rampTo(boostDb, rampIn);
      this.rootsGain?.gain.rampTo(this.rootsTargetDb, 0.5);
      this.trunkGain?.gain.rampTo(this.trunkTargetDb, 0.5);
    }
  }

  dispose(): void {
    if (!this.started) return;

    this.canopyLoop?.stop();
    this.canopyLoop?.dispose();

    this.rootsSynth?.triggerRelease();
    this.rootsSynth2?.triggerRelease();
    this.trunkSynth?.releaseAll();

    this.rootsLFO?.stop();
    this.rootsLFO?.dispose();

    // Dispose in reverse order
    this.rootsSynth?.dispose();
    this.rootsSynth2?.dispose();
    this.trunkSynth?.dispose();
    this.canopySynth?.dispose();

    this.rootsFilter?.dispose();
    this.trunkFilter?.dispose();
    this.canopyFilter?.dispose();

    this.trunkChorus?.dispose();
    this.canopyDelay?.dispose();

    this.rootsGain?.dispose();
    this.trunkGain?.dispose();
    this.canopyGain?.dispose();

    this.reverb?.dispose();
    this.masterGain?.dispose();

    this.started = false;
  }

  /** Mute / unmute master output */
  setMuted(muted: boolean) {
    if (!this.masterGain) return;
    if (muted) {
      this.masterGain.gain.rampTo(-Infinity, 0.3);
    } else {
      this.masterGain.gain.rampTo(-10, 0.3);
    }
  }
}

// Singleton
const treeAudio = new TreeAudio();
export default treeAudio;
