import { tracker } from '../tracking/tracker.js';
import { uiManager } from '../ui/manager.js';
import { soundManager } from '../utils/sound.js';

const QUESTIONS = [
    { q: "2 + 2 = ?", a: ["4", "5"], correct: 0 },
    { q: "Capital of France?", a: ["London", "Paris"], correct: 1 },
    { q: "Sky color?", a: ["Blue", "Green"], correct: 0 },
    { q: "3 x 3 = ?", a: ["6", "9"], correct: 1 },
    { q: "Is water wet?", a: ["Yes", "No"], correct: 0 },
    { q: "Opposite of Cold?", a: ["Hot", "Ice"], correct: 0 },
    { q: "Which is a fruit?", a: ["Carrot", "Apple"], correct: 1 }
];

class AnswerRush {
    constructor() {
        this.score = 0;
        this.timeLeft = 60;
        this.isActive = false;
        this.currentQuestionIdx = 0;
        this.canAnswer = false;
        this.timerInterval = null;
        this.threshold = 0.5;
    }

    start() {
        this.score = 0;
        this.timeLeft = 60;
        this.isActive = true;
        this.currentQuestionIdx = 0;
        this.canAnswer = true;

        uiManager.updateScore(this.score);
        uiManager.updateTimer(this.timeLeft);
        this.nextQuestion();

        this.timerInterval = setInterval(() => {
            this.timeLeft--;
            uiManager.updateTimer(this.timeLeft);
            if (this.timeLeft <= 0) {
                this.end();
            } else if (this.timeLeft <= 5) {
                soundManager.playTick();
            }
        }, 1000);

        this.gameLoop();
    }

    nextQuestion() {
        this.currentQuestionIdx = Math.floor(Math.random() * QUESTIONS.length);
        const q = QUESTIONS[this.currentQuestionIdx];
        uiManager.setQuestion(q.q, q.a[0], q.a[1]);
        this.canAnswer = true;
    }

    gameLoop() {
        if (!this.isActive) return;

        const lean = tracker.getLean();
        uiManager.updateTilt(lean);

        if (this.canAnswer) {
            if (lean < -this.threshold) {
                this.handleAnswer(0);
            } else if (lean > this.threshold) {
                this.handleAnswer(1);
            }
        } else {
            // Must return to center before answering again
            if (Math.abs(lean) < 0.15) {
                this.canAnswer = true;
            }
        }

        requestAnimationFrame(() => this.gameLoop());
    }

    handleAnswer(idx) {
        this.canAnswer = false;
        const q = QUESTIONS[this.currentQuestionIdx];

        if (idx === q.correct) {
            this.score += 10;
            soundManager.playCorrect();
            uiManager.updateScore(this.score);
            this.nextQuestion();
        } else {
            soundManager.playWrong();
            uiManager.flashWrong();
            // Penalty? Maybe just wait a bit.
            setTimeout(() => {
                // Keep the same question or skip? Let's skip.
                this.nextQuestion();
            }, 500);
        }
    }

    end() {
        this.isActive = false;
        clearInterval(this.timerInterval);
        uiManager.setFinalScore(this.score);
        uiManager.showScreen('end');
    }
}

export const game = new AnswerRush();
