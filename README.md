# ModernPlanner

A modern, offline calendar-based planner desktop application built with Electron and React.

## 🚀 Features

- **Multiple Calendar Views**: Monthly grid, weekly, and daily views
- **Task Management**: Simple task creation with due dates and completion tracking
- **Modern UI**: Clean, responsive design with light/dark theme support
- **Offline First**: All data stored locally using electron-store
- **PDF Export**: Export tasks and calendar views as PDF
- **Cross-Platform**: Windows, macOS, and Linux support

## 🛠️ Tech Stack

- **Frontend**: React 18 + Vite
- **Desktop**: Electron
- **Storage**: electron-store
- **Styling**: Modern CSS with responsive design
- **Build**: electron-builder

## 📦 Installation

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn

### Development Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd modern-planner
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm run electron-dev
   ```

This will start both the Vite dev server and Electron app with hot reload.

### Production Build

1. **Build the application**
   ```bash
   npm run dist
   ```

2. **Find the installer**
   - Windows: `dist-electron/ModernPlanner Setup.exe`
   - macOS: `dist-electron/ModernPlanner.dmg`
   - Linux: `dist-electron/ModernPlanner.AppImage`

## 🏗️ Project Structure

```
modern-planner/
├── electron/                 # Electron main process
│   ├── main.js              # Main process entry point
│   ├── preload.js           # Preload script for security
│   └── ipc-handlers.js      # IPC communication handlers
├── src/                     # React application
│   ├── App.jsx              # Main App component
│   ├── App.css              # Application styles
│   └── main.js              # React entry point
├── public/                  # Static assets
├── package.json             # Project configuration
└── README.md               # This file
```

## 🎯 Development Roadmap

### ✅ Phase 1: Project Setup (COMPLETED)
- [x] Electron + React integration
- [x] Basic project structure
- [x] Development environment setup
- [x] Local storage with electron-store

### 🔄 Phase 2: Core UI & Calendar Integration
- [ ] Multiple calendar views (Month/Week/Day)
- [ ] Task creation and management
- [ ] Calendar navigation
- [ ] Task display on calendar

### 📋 Phase 3: Task Management
- [ ] Task CRUD operations
- [ ] Task completion tracking
- [ ] Task filtering and search
- [ ] Task categories and priorities

### 📄 Phase 4: PDF Export
- [ ] Task list export
- [ ] Calendar view export
- [ ] Customizable export options

### 🎨 Phase 5: Polish & UX
- [ ] Advanced theming
- [ ] Keyboard shortcuts
- [ ] Drag and drop functionality
- [ ] Performance optimizations

### 📦 Phase 6: Distribution
- [ ] Windows installer
- [ ] macOS packaging
- [ ] Auto-updater setup

## 🚀 Available Scripts

- `npm run dev` - Start Vite development server
- `npm run build` - Build React app for production
- `npm run electron` - Start Electron app (requires built React app)
- `npm run electron-dev` - Start both dev server and Electron with hot reload
- `npm run dist` - Build and package the application
- `npm run pack` - Build without creating installer

## 🔧 Configuration

### Electron Configuration

The main Electron configuration is in `electron/main.js`:
- Window size: 1200x800 (minimum: 800x600)
- Security: Context isolation enabled
- Development: DevTools auto-opens

### Build Configuration

Build settings are in `package.json` under the `build` section:
- App ID: `com.modernplanner.app`
- Product name: `ModernPlanner`
- Windows: NSIS installer with custom options

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [Electron](https://electronjs.org/) for the desktop framework
- [React](https://reactjs.org/) for the UI library
- [Vite](https://vitejs.dev/) for the build tool
- [electron-store](https://github.com/sindresorhus/electron-store) for local storage 