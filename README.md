# IDE-NG: Next-Generation AI-Powered Code Editor Prototype

A visionary prototype exploring the future of AI-assisted coding experiences, integrated within the Wix Vibe editor interface.

## 🚀 Running the Prototype

```bash
# Install dependencies
yarn install

# Start development server
yarn dev

# Open in browser
http://localhost:5173
```

## ✨ Features

### 1. Integrated Chat Experience (Left Sidebar)
The chat panel follows the Wix Vibe design language with:
- **Selectable Messages**: Click on AI responses that contain changes to see the diff view
- **Change Indicators**: Messages with code changes show a badge indicating the number of feature modifications
- **Voice Input**: Microphone button for voice-based interactions
- **Project Context**: Shows the project brief at the top for quick reference

### 2. Project Assets Dashboard (Inside Code Tab)
A feature-centric view of your project showing:
- **Sequence Diagrams**: Visual flow of each feature showing how components interact
- **UI Screenshots**: Preview placeholders for UI-based features
- **Tests Tab**: Functional, performance, and quality tests per feature with status indicators
- **Issues Tab**: Issues with severity levels and auto-fix availability
- **Linked Files**: Clickable file links with type indicators (component, hook, API, util)

### 3. Feature-Based Diff View (Appears When Message Selected)
When you select a message with changes:
- **Feature-Level Changes**: See what features are being added/modified/deleted
- **Sequence Flow Diff**: Before/after toggle showing how the feature flow changes
- **UI Changes**: Before/after preview of UI modifications
- **File Changes**: List of files being added/modified with click-to-view-diff

### 4. Code Editor
Traditional code editing with:
- **File Explorer**: Collapsible tree with folder/file icons
- **Syntax Highlighting**: TypeScript/React code highlighting
- **Tabs**: File tabs for open files

## 🎨 Design

The prototype uses a split design:
- **Light Theme**: Wix Vibe wrapper (top header, chat sidebar)
- **Dark Theme**: IDE panels (code editor, assets, diff viewer)

### Typography
- **UI**: Outfit (clean, modern sans-serif)
- **Code**: JetBrains Mono (programming ligatures)

### Color Palette
- **Cyan**: Primary accent, active states
- **Purple**: AI/assistant elements, secondary accent
- **Emerald**: Success, passed tests, additions
- **Orange**: In-progress, warnings
- **Red**: Errors, deletions, critical issues

## 📁 Project Structure

```
src/
├── components/
│   ├── ChatSidebar.tsx       # Left chat panel with selectable messages
│   ├── IDEPanel.tsx          # Main IDE container with tabs
│   ├── ProjectAssetsPanel.tsx # Feature dashboard with diagrams
│   ├── CodePanel.tsx         # Traditional code editor
│   └── FeatureDiffPanel.tsx  # Feature-based diff viewer
├── types/
│   └── index.ts              # TypeScript interfaces
├── App.tsx                   # Main app with Wix Vibe wrapper
├── main.tsx                  # Entry point
└── index.css                 # Global styles
```

## 🔑 Key Concepts

### Feature-Centric Development
Instead of file-centric development, this prototype organizes by **features**:
- Each feature has a lifecycle (Idea → Planning → In Progress → Testing → Complete)
- Tests, issues, and files are grouped by feature
- Sequence diagrams show how features work

### Message-Triggered Diff
Unlike traditional diff views:
- Diffs appear when you select an AI message with changes
- Shows feature-level changes, not just file changes
- Includes sequence diagram changes and UI previews

### Integrated Experience
The IDE is embedded within the Wix Vibe editor:
- Chat on the left, IDE on the right
- Seamless context between conversation and code
- Feature changes flow from chat → diff → code

## 🛠️ Tech Stack

- **React 18** + TypeScript
- **Vite** for development
- **Tailwind CSS** for styling
- **Framer Motion** for animations
- **Lucide React** for icons
