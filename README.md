# 🖐️ GestureGrade

**Real-time Hand Gesture & Sign Language Detection with React + TypeScript + MediaPipe**

[![GitHub](https://img.shields.io/badge/GitHub-Hariom210799/GestureGrade-blue?logo=github)](https://github.com/Hariom210799/GestureGrade)
[![Live Demo](https://img.shields.io/badge/Live%20Demo-gesturegrade.vercel.app-brightgreen)](https://gesturegrade.vercel.app)
[![License](https://img.shields.io/badge/License-MIT-green)]()

## 📱 Overview

GestureGrade is a cutting-edge web application that uses real-time computer vision to detect hand gestures and sign language letters. Built with React, TypeScript, and Google's MediaPipe, it provides instant feedback with confidence scoring and emotion detection.

**Perfect for:**
- 👋 Gesture recognition research
- 🤟 Sign language learning (ASL)
- 🎮 Interactive gaming/controls
- 📊 Real-time feedback systems
- ♿ Accessibility applications

---

## ✨ Features

### 🎯 **14 Hand Gestures**
- 👍 Thumbs Up
- 👎 Thumbs Down
- ✌️ Peace
- 👌 OK Sign
- ❤️ Heart
- 🤘 Rock (Rock & Roll)
- ☎️ Call Me
- 🤞 Fingers Crossed
- ✋ Stop
- 👋 Come Here
- ✊ Raised Fist
- 👊 Clenched Fist
- 👏 Clapping
- 🖐️ Open Palm

### 🔤 **26 Sign Language Letters**
Full American Sign Language (ASL) alphabet support (A-Z) with real-time detection

### 😊 **Emotion Detection**
Facial emotion recognition including:
- Happy, Sad, Angry, Surprised, Neutral, Disgusted, and more

### 🎚️ **Additional Features**
- ✅ Real-time confidence scoring (0-100%)
- ✅ Lip activity/speech detection
- ✅ Hand stability indicator
- ✅ Camera toggle (battery saving)
- ✅ Mode switching (Hand Gestures ↔ Sign Language)
- ✅ FPS counter for performance monitoring
- ✅ Quick phrase suggestions
- ✅ Feedback builder with gesture input
- ✅ Premium glassmorphism UI

---

## 🛠️ Tech Stack

| Technology | Purpose |
|-----------|---------|
| **React 18** | UI framework |
| **TypeScript** | Type-safe development |
| **Material-UI (MUI)** | Component library |
| **MediaPipe Vision** | Hand & Face detection |
| **Vite** | Build tool |
| **Vercel** | Hosting & deployment |

### MediaPipe Models Used
- **Hand Landmarker** - 21 hand landmarks per hand
- **Face Landmarker** - 478 facial landmarks
- Real-time inference on CPU (no GPU needed)

---

## 📦 Installation

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Modern web browser with camera access

### Local Development

```bash
# Clone repository
git clone https://github.com/Hariom210799/GestureGrade.git
cd gesturegrade

# Install dependencies
npm install

# Start development server
npm run dev

# Open browser
# Local:   http://localhost:5174/
```

### Production Build

```bash
# Build for production
npm run build

# Output in /dist folder
```

---

## 🚀 Usage

### Getting Started

1. **Allow Camera Access** - Grant browser permission when prompted
2. **Choose Mode:**
   - 🖐️ **Hand Mode** - Detect 14 different hand gestures
   - 🤟 **Sign Language Mode** - Detect letters A-Z
3. **Show Gesture** - Position hand in camera view
4. **Get Results** - Detection label + confidence score appears
5. **Add Feedback** - Type or use detected gestures to build text

### Keyboard Shortcuts
- Press **h** for help in dev mode
- Press **r** to reload
- Use **Ctrl+Shift+R** for hard refresh if gestures not updating

### Camera Toggle
Click **"Camera: OFF"** in the header to save battery - camera will stop processing

---

## 📊 Gesture Detection Labels

### Hand Mode Output
```
thumbs_up      - 👍 Thumbs pointing up
thumbs_down    - 👎 Thumbs pointing down
peace          - ✌️ Peace sign (V)
ok_sign        - 👌 OK sign
heart          - ❤️ Heart shape
rock           - 🤘 Rock & roll
call_me        - ☎️ Phone gesture
fingers_crossed - 🤞 Fingers crossed
stop           - ✋ Open palm stop
come_here      - 👋 Beckoning wave
raised_fist    - ✊ Fist up
clenched_fist  - 👊 Closed fist
clapping       - 👏 Hands clapping
open_palm      - 🖐️ All fingers spread
unknown        - ❓ No gesture detected
```

### Sign Language Mode Output
```
A, B, C, D, E, F, G, H, I, J, K, L, M, 
N, O, P, Q, R, S, T, U, V, W, X, Y, Z
```

---

## 🎨 UI Features

### Dark Glassmorphism Theme
- Premium background gradient: `#0f172a` → `#1a2847`
- Frosted glass effect with backdrop blur
- Blue accent colors (primary: `#3b82f6`)
- Responsive grid layout

### Component Breakdown
```
AppBarHeader
├── Camera status (ON/OFF toggle)
├── FPS counter
├── Mode indicator
└── Confidence display

Main Layout
├── Left Column (Camera Feed)
│   ├── Live camera stream
│   ├── Detection overlay
│   ├── Confidence bar
│   └── Stability indicator
└── Right Column
    ├── Feedback Builder
    │   ├── Text input
    │   ├── Character counter
    │   └── Submit button
    └── Quick Phrases
        ├── Gesture suggestions
        └── Phrase chips
```

---

## 🔧 Configuration

### MediaPipe Models
Models are loaded from CDN automatically. No additional setup needed.

### Camera Settings
Default: 480x360 resolution, 4:3 aspect ratio
Adjust in [src/components/CameraCard.tsx](src/components/CameraCard.tsx#L70)

### Confidence Thresholds
- Default gesture confidence threshold: **0.3** (30%)
- Adjust in [src/utils/gestureClassifier.ts](src/utils/gestureClassifier.ts#L87)

### Emotion Detection
Customize in [src/utils/emotionDetection.ts](src/utils/emotionDetection.ts)

---

## 📁 Project Structure

```
gesturegrade/
├── src/
│   ├── components/
│   │   ├── AppBarHeader.tsx        # Header with camera toggle
│   │   ├── CameraCard.tsx          # Camera feed display
│   │   ├── CameraView.tsx          # MediaPipe integration
│   │   ├── FeedbackBuilder.tsx     # Text input & submission
│   │   ├── ModeSelector.tsx        # Hand/Sign language toggle
│   │   ├── QuickPhrasesCard.tsx    # Gesture suggestions
│   │   └── ErrorBoundary.tsx       # Error handling
│   ├── utils/
│   │   ├── gestureClassifier.ts    # 14 gesture detectors
│   │   ├── signLanguageDetector.ts # 26 letter detectors
│   │   ├── handTracking.ts         # Hand math utilities
│   │   ├── faceTracking.ts         # Face utilities
│   │   ├── emotionDetection.ts     # Emotion classification
│   │   ├── lipActivityDetector.ts  # Lip/speech detection
│   │   ├── mediapipeInit.ts        # Model loading
│   │   └── *Mapper.ts              # Feedback mapping
│   ├── App.tsx                     # Main app container
│   └── main.tsx                    # Entry point
├── dist/                           # Production build
├── package.json                    # Dependencies
├── vite.config.ts                  # Build config
├── vercel.json                     # Deployment config
└── README.md                       # This file
```

---

## 🚀 Deployment

### Deploy to Vercel (Recommended)

**Option 1: Web Dashboard** (Easiest)
1. Go to [vercel.com/dashboard](https://vercel.com/dashboard)
2. Click **"Add New"** → **"Project"**
3. Import your GitHub repository
4. Click **"Deploy"**
5. Get live URL in ~2-3 minutes

**Option 2: CLI**
```bash
npm install -g vercel
vercel login
vercel --prod
```

### Live Demo
🌐 **https://gesturegrade.vercel.app**

---

## 📊 Performance

### Optimization Strategies
- ✅ Real-time inference (33-60 FPS on modern hardware)
- ✅ CPU-based processing (no GPU required)
- ✅ Efficient landmark calculations
- ✅ Memoized component rendering
- ✅ Production build: **672 KB** (gzipped: **204 KB**)

### Browser Compatibility
- ✅ Chrome/Chromium (recommended)
- ✅ Firefox
- ✅ Safari 15+
- ✅ Edge
- ⚠️ Requires HTTPS for camera access

---

## 🔐 Privacy & Security

- 🔒 **Camera access is local only** - No frames sent to servers
- 🔒 **No data collection** - All processing happens client-side
- 🔒 **No third-party analytics** - Pure open-source
- 🔒 **HTTPS required** - Secure communication

---

## 🤝 Contributing

We welcome contributions! Please feel free to:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Areas for Contribution
- 🎨 UI/UX improvements
- 🖐️ New gesture detectors
- 📊 Improved confidence algorithms
- 🌍 Internationalization
- 📱 Mobile optimization
- 📚 Documentation

---

## 🐛 Known Limitations

- Requires adequate lighting for optimal face detection
- Best results with single hand in frame
- Sign language detection works best with ASL
- Fine-tuned for desktop/laptop (touch devices limited)

---

## 📜 License

This project is licensed under the **MIT License** - see [LICENSE](LICENSE) file for details.

---

## 👨‍💻 Author

**Hariom** - [@Hariom210799](https://github.com/Hariom210799)

---

## 🙏 Acknowledgments

- [Google MediaPipe](https://google.github.io/mediapipe/) - Vision models
- [React](https://react.dev/) - UI framework
- [Material-UI](https://mui.com/) - Component library
- [Vite](https://vitejs.dev/) - Build tool
- [Vercel](https://vercel.com/) - Hosting

---

## 📞 Support

- 💬 [Open an Issue](https://github.com/Hariom210799/GestureGrade/issues)
- 📧 Contact via GitHub
- 🐛 Report bugs with detailed steps
- 💡 Suggest features with use cases

---

## 📈 Roadmap

- [ ] Mobile app (React Native)
- [ ] Webcam calibration tool
- [ ] Custom gesture training
- [ ] Gesture recording/replay
- [ ] Multi-hand support
- [ ] Pose detection (full body)
- [ ] Analytics dashboard
- [ ] API endpoint for external apps

---

## ⭐ Show Your Support

If this project helped you, please consider giving it a star! ⭐

```
https://github.com/Hariom210799/GestureGrade
```

---

**Made with ❤️ using React + TypeScript + MediaPipe**

Last Updated: **December 26, 2025**
