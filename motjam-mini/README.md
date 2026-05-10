# MotJAM Mini - Answer Rush

A browser-based classroom motion game platform.

## Setup Instructions

1.  **Direct Folder Access**: This project is designed to run with no build tools.
2.  **Local Server**: Due to browser security restrictions on webcam access (`getUserMedia`), you **must** serve this project over `http://localhost` or `https`.
    -   If you have Python installed, run:
        ```bash
        python3 -m http.server 8080
        ```
    -   Then open `http://localhost:8080` in your browser.
3.  **Permissions**: Grant webcam access when prompted.

## Project Structure

-   `index.html`: Main entry point and UI structure.
-   `css/style.css`: Nintendo/Duolingo inspired styling.
-   `js/app.js`: Main application orchestration.
-   `js/tracking/tracker.js`: MediaPipe face tracking logic.
-   `js/game/answer-rush.js`: Game-specific logic for Answer Rush.
-   `js/ui/manager.js`: UI screen and HUD management.
-   `js/utils/math.js`: Smoothing and math utilities.
-   `js/utils/sound.js`: Web Audio API sound effects.

## Performance Optimization Notes

-   **EMA Smoothing**: Used Exponential Moving Average to reduce jitter from webcam tracking.
-   **MediaPipe GPU**: Initialized MediaPipe with `delegate: "GPU"` for better FPS on modern hardware.
-   **Minimized DOM Access**: UI Manager caches DOM elements to avoid expensive lookups during the game loop.
-   **Lightweight Model**: Uses the `float16` version of Face Landmarker for faster inference on weak laptops.

## Future Scalability Recommendations

-   **Asset Preloading**: Add a proper asset loader for high-quality MP3s and PNGs.
-   **Multiple Games**: The modular architecture allows adding new games in `js/game/` and swapping them in `app.js`.
-   **Multi-Player**: Implement local turn-based or split-screen by detecting multiple faces (increase `numFaces` in tracker).
-   **Teacher Dashboard**: Add a "Custom Question" mode where teachers can input their own vocabulary via a simple UI form.
-   **Calibration Profiles**: Save calibration data to `localStorage` to avoid recentering every session.
