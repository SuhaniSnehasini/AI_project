# PathFinder AI – Namma Metro

A **Bidirectional BFS** route visualiser for Bangalore's Namma Metro, built with React.

## Features
- Interactive metro graph with zoom & pan (scroll wheel + alt+drag)
- Bidirectional BFS animation with configurable speed
- Forward (blue) and backward (red) frontier visualisation
- Meeting-point detection with animated route highlight
- Step-by-step log, search history, and route summary card
- Toast notifications
- Intro / landing page with scroll animations

## Project Structure

```
src/
├── algorithm.js        – Metro data + Bidirectional BFS logic
├── App.js              – Root app (intro ↔ dashboard routing)
├── Dashboard.jsx       – Main dashboard shell & search orchestration
├── GraphCanvas.jsx     – Canvas rendering (nodes, edges, animation)
├── IntroPage.jsx       – Landing / intro page
├── Sidebar.jsx         – Left panel (controls, stats, demo cases)
├── ToastContainer.jsx  – Toast notification renderer
├── useToast.js         – useToast custom hook
├── index.css           – All styles & design tokens
└── index.js            – React entry point
```

## Getting Started

```bash
npm install
npm start
```

Open [http://localhost:3000](http://localhost:3000).

## How to Use

1. Click **Launch Dashboard** on the intro page
2. Select a **Source** and **Destination** station from the dropdowns
3. Adjust the **Animation Speed** slider
4. Click **Run** or try one of the **Demo Cases**
5. Watch the bidirectional BFS animate on the graph
6. View the **Step Log** and **History** tabs for details

## Controls
- **Scroll wheel** – Zoom in/out on the graph
- **Alt + drag** – Pan the graph
- **+/−/FIT** buttons – Zoom controls
