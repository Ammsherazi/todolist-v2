import { EMA } from '../utils/math.js';

// We'll assume these are available globally from the vision_bundle.mjs
// or we can import them if the environment allows.
// To stay safe and modular without a bundler, we can try to get them from the global object
// if they were loaded via script, or import them.
// The vision_bundle.mjs when loaded via <script type="module"> doesn't export to window.
// Let's use a dynamic import or just import from the CDN.

const MP_VISION_URL = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.3";

export const TRACKER_STATES = {
    SEARCHING: 'Searching...',
    LOCKED: 'Face Locked!',
    READY: 'Ready to Play'
};

class Tracker {
    constructor() {
        this.faceLandmarker = null;
        this.video = document.getElementById('webcam');
        this.canvas = document.getElementById('calibration-overlay');
        this.ctx = this.canvas.getContext('2d');

        this.state = TRACKER_STATES.SEARCHING;
        this.leanValue = 0; // -1 to 1
        this.calibratedCenter = 0.5;
        this.isCalibrated = false;

        this.ema = new EMA(0.2);
        this.lastVideoTime = -1;
        this.currentRawX = 0.5;
    }

    async init() {
        // Load MediaPipe from CDN
        const visionModule = await import(`${MP_VISION_URL}/vision_bundle.mjs`);
        const { FaceLandmarker, FilesetResolver } = visionModule;

        const vision = await FilesetResolver.forVisionTasks(
            `${MP_VISION_URL}/wasm`
        );

        this.faceLandmarker = await FaceLandmarker.createFromOptions(vision, {
            baseOptions: {
                modelAssetPath: `https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task`,
                delegate: "GPU"
            },
            outputFaceBlendshapes: false,
            runningMode: "VIDEO",
            numFaces: 1
        });

        await this.setupWebcam();
        this.track();
    }

    async setupWebcam() {
        const constraints = { video: { width: 640, height: 480 } };
        try {
            const stream = await navigator.mediaDevices.getUserMedia(constraints);
            this.video.srcObject = stream;
            return new Promise((resolve) => {
                this.video.onloadedmetadata = () => {
                    this.canvas.width = this.video.videoWidth;
                    this.canvas.height = this.video.videoHeight;
                    resolve();
                };
            });
        } catch (err) {
            console.error("Webcam error:", err);
            alert("Could not access webcam. Please ensure you are using HTTPS or localhost.");
        }
    }

    recenter() {
        this.isCalibrated = true;
        this.calibratedCenter = this.currentRawX;
        this.state = TRACKER_STATES.READY;
    }

    track() {
        if (this.video.readyState >= 2 && this.video.currentTime !== this.lastVideoTime) {
            this.lastVideoTime = this.video.currentTime;
            const results = this.faceLandmarker.detectForVideo(this.video, performance.now());

            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

            if (results.faceLandmarks && results.faceLandmarks.length > 0) {
                const landmarks = results.faceLandmarks[0];

                // Use nose tip (landmark 1) for tracking
                const nose = landmarks[1];
                this.currentRawX = nose.x;

                // Calculate relative lean
                // If nose moves right (higher X), it means lean left (because mirrored)
                const rawLean = (this.currentRawX - this.calibratedCenter) * 5; // sensitivity
                this.leanValue = this.ema.update(rawLean);

                if (!this.isCalibrated) {
                    this.state = TRACKER_STATES.LOCKED;
                } else {
                    this.state = TRACKER_STATES.READY;
                }

                this.drawOverlay(landmarks);
            } else {
                this.state = TRACKER_STATES.SEARCHING;
                // Slowly drift back to center if face lost? Or just hold?
                // For game reliability, let's hold.
            }
        }

        requestAnimationFrame(() => this.track());
    }

    drawOverlay(landmarks) {
        this.ctx.save();
        this.ctx.scale(-1, 1);
        this.ctx.translate(-this.canvas.width, 0);

        this.ctx.fillStyle = "#58cc02";
        [1, 33, 263].forEach(idx => {
            const pt = landmarks[idx];
            this.ctx.beginPath();
            this.ctx.arc(pt.x * this.canvas.width, pt.y * this.canvas.height, 4, 0, Math.PI * 2);
            this.ctx.fill();
        });
        this.ctx.restore();
    }

    getLean() {
        return Math.max(-1, Math.min(1, this.leanValue));
    }

    getState() {
        return this.state;
    }
}

export const tracker = new Tracker();
