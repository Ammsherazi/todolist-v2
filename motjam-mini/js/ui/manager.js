class UIManager {
    constructor() {
        this.screens = {
            landing: document.getElementById('screen-landing'),
            calibration: document.getElementById('screen-calibration'),
            game: document.getElementById('screen-game'),
            end: document.getElementById('screen-end')
        };

        this.elements = {
            score: document.getElementById('game-score'),
            timer: document.getElementById('game-timer'),
            finalScore: document.getElementById('final-score'),
            calibrationStatus: document.getElementById('calibration-status'),
            btnStartGame: document.getElementById('btn-start-game'),
            flashOverlay: document.getElementById('flash-overlay'),
            tiltCursor: document.getElementById('tilt-cursor'),
            questionText: document.getElementById('question-text'),
            answerLeft: document.getElementById('answer-left'),
            answerRight: document.getElementById('answer-right')
        };
    }

    showScreen(screenName) {
        Object.values(this.screens).forEach(screen => screen.classList.add('hidden'));
        if (this.screens[screenName]) {
            this.screens[screenName].classList.remove('hidden');
        }
    }

    updateScore(score) {
        this.elements.score.textContent = score;
    }

    updateTimer(seconds) {
        this.elements.timer.textContent = seconds;
    }

    setFinalScore(score) {
        this.elements.finalScore.textContent = score;
    }

    updateCalibrationStatus(status, ready = false) {
        this.elements.calibrationStatus.textContent = status;
        this.elements.btnStartGame.disabled = !ready;
    }

    updateTilt(lean) {
        // lean is -1 to 1. Map to 0% to 100%
        const percent = (lean + 1) * 50;
        this.elements.tiltCursor.style.left = `${percent}%`;

        // Visual feedback for zones
        this.elements.answerLeft.classList.toggle('active', lean < -0.4);
        this.elements.answerRight.classList.toggle('active', lean > 0.4);
    }

    setQuestion(question, leftAns, rightAns) {
        this.elements.questionText.textContent = question;
        this.elements.answerLeft.querySelector('.answer-text').textContent = leftAns;
        this.elements.answerRight.querySelector('.answer-text').textContent = rightAns;
    }

    flashWrong() {
        this.elements.flashOverlay.classList.add('active');
        setTimeout(() => {
            this.elements.flashOverlay.classList.remove('active');
        }, 300);
    }
}

export const uiManager = new UIManager();
