# CPU Scheduling Web App

A modern, interactive web application for visualizing CPU scheduling algorithms with live animated Gantt charts. Built with React, TypeScript, Tailwind CSS, and Framer Motion.

![CPU Scheduler Demo](https://via.placeholder.com/800x400/667eea/ffffff?text=CPU+Scheduling+Visualization)

## ✨ Features

### 🎯 **Scheduling Algorithms**
- **First Come First Served (FCFS)** - Simple, non-preemptive scheduling
- **Shortest Job First (SJF)** - Non-preemptive shortest job first  
- **Shortest Remaining Time First (SRTF)** - Preemptive version of SJF
- **Priority Scheduling (Non-Preemptive)** - Priority-based scheduling
- **Priority Scheduling (Preemptive)** - Preemptive priority scheduling
- **Round Robin** - Time slice-based preemptive scheduling

### 🎨 **User Interface**
- **Glassmorphism Design** - Modern translucent UI with backdrop blur effects
- **Gradient Backgrounds** - Beautiful gradient color schemes
- **Responsive Layout** - Works on desktop, tablet, and mobile devices
- **Dark Mode Support** - Automatically adapts to system preferences

### 📊 **Visualization**
- **Live Animated Gantt Chart** - Real-time process execution visualization
- **Interactive Timeline** - Click to play/pause and control animation speed
- **Color-coded Processes** - Each process has a unique color for easy identification
- **Context Switch Indicators** - Visual representation of context switching overhead
- **Idle Time Visualization** - Shows when CPU is not executing any process

### 📈 **Analytics & Metrics**
- **Turnaround Time** - Time from arrival to completion
- **Waiting Time** - Time spent waiting in ready queue
- **Response Time** - Time from arrival to first execution
- **CPU Utilization** - Percentage of time CPU is actively used
- **Throughput** - Number of processes completed per unit time
- **Context Switches** - Number of process switches

## 🚀 Getting Started

### Prerequisites
- Node.js 16+ 
- npm or yarn

### Installation

1. **Install dependencies**
```bash
npm install
```

2. **Start development server**
```bash
npm run dev
```

3. **Open your browser**
Navigate to [http://localhost:5173](http://localhost:5173)

### Build for Production

```bash
npm run build
```

## 🎮 How to Use

### 1. **Add Processes**
- Enter process name, arrival time, burst time, and priority
- Click "Add Process" to add to the queue
- Edit existing processes inline

### 2. **Configure Algorithm**
- Select your desired scheduling algorithm
- Set time quantum for Round Robin (default: 4)
- Optionally set context switch time overhead

### 3. **Run Simulation**
- Click "Run Simulation" to execute the algorithm
- Watch the animated Gantt chart visualization
- Use play/pause controls to control animation

### 4. **Analyze Results**
- View detailed metrics for each process
- Compare average turnaround, waiting, and response times
- Analyze CPU utilization and throughput

## 🏗️ Tech Stack

### Frontend
- **React 18** - Modern React with hooks and functional components
- **TypeScript** - Type-safe JavaScript for better development experience
- **Vite** - Fast build tool and development server

### Styling
- **Tailwind CSS** - Utility-first CSS framework
- **Framer Motion** - Animation library for smooth transitions
- **CSS Custom Properties** - For theme customization

### State Management
- **Zustand** - Lightweight state management
- **LocalStorage Persistence** - Saves your processes and settings

### UI Components
- **Radix UI** - Unstyled, accessible UI primitives
- **Lucide React** - Beautiful SVG icons
- **shadcn/ui** - Re-usable component system

## 🧮 Algorithm Implementation

### Tie-Breaking Rules
When processes have equal priority/burst time/arrival time:
1. **Lowest Process ID** (lexicographic order)
2. **Earliest arrival time**
3. **Original input order**

### Context Switching
- Optional configurable context switch time
- Visual indicators in Gantt chart
- Counted in performance metrics

### Edge Cases Handled
- ✅ Empty process queue
- ✅ Single process execution
- ✅ Zero arrival times
- ✅ Simultaneous arrivals
- ✅ Very long burst times
- ✅ Priority ties

## 🎨 Customization

### Themes
The app uses CSS custom properties for theming. You can customize colors in `src/globals.css`.

### Animation Speed
Adjust animation timing in the Zustand store:
- Default speed: 1x
- Range: 0.1x to 3x
- Configurable via UI

## 🔧 Development

### Project Structure
```
src/
├── components/          # React components
│   ├── ui/             # Reusable UI components
│   ├── ProcessFormSimple.tsx # Process input form
│   ├── AlgorithmConfig.tsx # Algorithm selection
│   ├── GanttChart.tsx  # Animated visualization
│   └── ResultsTable.tsx # Metrics display
├── lib/                # Utility libraries
│   ├── scheduling.ts   # Algorithm implementations
│   └── utils.ts        # Helper functions
├── store/              # State management
│   └── scheduling.ts   # Zustand store
├── types/              # TypeScript definitions
│   └── scheduling.ts   # Type definitions
└── globals.css         # Global styles
```

### Scripts
```bash
npm run dev         # Start development server
npm run build       # Build for production
npm run preview     # Preview production build
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## 📚 Educational Value

This project serves as an excellent learning resource for:
- **Operating Systems** - Understanding CPU scheduling concepts
- **React Development** - Modern React patterns and hooks
- **TypeScript** - Type-safe JavaScript development
- **Animation** - Smooth UI animations with Framer Motion
- **State Management** - Zustand for simple state handling

Perfect for computer science students, educators, and anyone interested in operating system concepts!

---

Made with ❤️ using React, TypeScript, and modern web technologies.

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default tseslint.config([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      ...tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      ...tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      ...tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default tseslint.config([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
