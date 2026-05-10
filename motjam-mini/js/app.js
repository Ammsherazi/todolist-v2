import { tracker, TRACKER_STATES } from './tracking/tracker.js';
import { game } from './game/answer-rush.js';
import { uiManager } from './ui/manager.js';
import { soundManager } from './utils/sound.js';

class App {
    constructor() {
        this.initialized = false;
        this.initStarted = false;
    }

    async init() {
        if (this.initStarted) return;
        this.initStarted = true;

        console.log("App initializing...");

        // UI Bindings
        document.getElementById('btn-to-calibration').addEventListener('click', () => this.goToCalibration());
        document.getElementById('btn-recenter').addEventListener('click', () => this.recenter());
        document.getElementById('btn-start-game').addEventListener('click', () => this.startGame());
        document.getElementById('btn-restart').addEventListener('click', () => this.startGame());
        document.getElementById('btn-home').addEventListener('click', () => uiManager.showScreen('landing'));
        document.getElementById('btn-game-recenter').addEventListener('click', () => this.recenter());

        // Initialize Tracker (starts webcam and model loading)
        uiManager.updateCalibrationStatus("Loading AI Models...", false);
        try {
            await tracker.init();
            this.initialized = true;
            console.log("Tracker initialized!");
            this.updateLoop();
        } catch (err) {
            console.error("Initialization failed", err);
            uiManager.updateCalibrationStatus("Error loading models.", false);
        }
    }

    async goToCalibration() {
        console.log("Going to calibration...");
        soundManager.init();
        soundManager.playClick();
        uiManager.showScreen('calibration');
        await this.init();
    }

    recenter() {
        soundManager.playClick();
        tracker.recenter();
        document.getElementById('btn-recenter').classList.remove('hidden');
        document.getElementById('calibration-instruction').textContent = "Calibrated! Lean left and right to test.";
    }

    startGame() {
        soundManager.playClick();
        uiManager.showScreen('game');
        game.start();
    }

    updateLoop() {
        const state = tracker.getState();
        const isReady = state === TRACKER_STATES.READY;

        uiManager.updateCalibrationStatus(state, isReady);

        // If we are in calibration screen and locked, show recenter button if not already calibrated
        if (!uiManager.screens.calibration.classList.contains('hidden')) {
            if (state === TRACKER_STATES.LOCKED || state === TRACKER_STATES.READY) {
                document.getElementById('btn-recenter').classList.remove('hidden');
            }
        }

        requestAnimationFrame(() => this.updateLoop());
    }
}

const app = new App();
// Initial setup for the very first click
document.getElementById('btn-to-calibration').addEventListener('click', () => {
    app.goToCalibration();
}, { once: true });
