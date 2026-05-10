/**
 * Simple Sound Manager using Web Audio API for synthesized effects
 */
class SoundManager {
    constructor() {
        this.ctx = null;
    }

    init() {
        if (!this.ctx) {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        }
    }

    playTone(freq, duration, type = 'sine') {
        if (!this.ctx) return;

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = type;
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

        gain.gain.setValueAtTime(0.1, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + duration);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start();
        osc.stop(this.ctx.currentTime + duration);
    }

    playCorrect() {
        this.playTone(880, 0.1);
        setTimeout(() => this.playTone(1109, 0.2), 100);
    }

    playWrong() {
        this.playTone(220, 0.3, 'sawtooth');
    }

    playClick() {
        this.playTone(440, 0.05);
    }

    playTick() {
        this.playTone(660, 0.05);
    }
}

export const soundManager = new SoundManager();
