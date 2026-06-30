# ChronoFlow // Premium Stopwatch Dashboard

ChronoFlow is a high-precision, visually stunning Stopwatch Web Application. Built using a modern glassmorphism design system, it features accurate delta-based time tracking, live performance analytics, LocalStorage session caching, keyboard hotkeys, and text record logs export.

![ChronoFlow Mockup UI](https://raw.githubusercontent.com/username/project/main/mockup.png) <!-- Replace or keep as general placeholder -->

## ✨ Features

- **Circular Stopwatch Dial**: Smoothly animated SVG ticking perimeter representing millisecond sweep.
- **High Accuracy (No Drift)**: Utilizes a delta calculation matching the system clock instead of cumulative `setInterval` ticks.
- **Performance Statistics**: Displays total laps, average lap duration, and automatically highlights your best (fastest) and worst (slowest) laps in real-time.
- **Variance Split Tracker**: Compares each new lap against the previous split, coloring the variation red (slower) or green (faster).
- **LocalStorage State Sync**: Saves active theme (Dark/Light) and lap records. If you close your browser or reload, your paused stopwatch state and lap logs are preserved.
- **Client-Side Export**: Export your lap sessions as structured `.txt` files with automated stats calculations.
- **Keyboard Shortcuts**: Keyboard controls mapped for rapid hands-free desktop interaction.
- **Responsive Layout**: Adapts gracefully to all viewports—from wide desktop monitors to mobile phones.

## 🛠️ Tech Stack

- **Structure**: Semantic HTML5 markup
- **Styling**: Vanilla CSS3 (Custom variables, glassmorphism filters, responsive grids)
- **Logic**: Vanilla ES6 JavaScript (Accurate Timing Loop, SVG DOM attributes, File Blob compiler)
- **Icons**: FontAwesome v6.4.0 (loaded via CDN)
- **Fonts**: Google Fonts (Outfit & Share Tech Mono)

## ⚡ Keyboard Shortcuts

Maximize timing efficiency with system-wide shortcut hooks:
- <kbd>Spacebar</kbd> : Start / Pause the stopwatch
- <kbd>L</kbd> : Record a lap split (while running)
- <kbd>R</kbd> : Reset the stopwatch (while paused)

## 🚀 How to Run

No servers, compilers, or packages are needed. 
1. Navigate to the project root directory.
2. Double-click or open `index.html` in any modern web browser (Chrome, Firefox, Edge, Safari).
