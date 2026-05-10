/**
 * Exponential Moving Average for smoothing values
 */
export class EMA {
    constructor(alpha = 0.2) {
        this.alpha = alpha;
        this.value = null;
    }

    update(newValue) {
        if (this.value === null) {
            this.value = newValue;
        } else {
            this.value = this.alpha * newValue + (1 - this.alpha) * this.value;
        }
        return this.value;
    }

    reset() {
        this.value = null;
    }
}

/**
 * Clamp a value between min and max
 */
export const clamp = (val, min, max) => Math.max(min, Math.min(max, val));

/**
 * Linear interpolation
 */
export const lerp = (a, b, t) => a + (b - a) * t;

/**
 * Map a value from one range to another
 */
export const mapRange = (val, inMin, inMax, outMin, outMax) => {
    return (val - inMin) * (outMax - outMin) / (inMax - inMin) + outMin;
};
