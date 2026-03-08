# Nexus AI Toolkit - Local Setup Guide

## Required Dependencies

To run this application locally, you need to install the following npm packages:

### Core Dependencies

```bash
npm install react react-dom
```

### UI & Styling

```bash
npm install tailwindcss postcss autoprefixer
npm install clsx tailwind-merge
```

### Icons

```bash
npm install lucide-react
```

### Workflow Automation (React Flow)

```bash
npm install reactflow
```

### TypeScript (if using TypeScript)

```bash
npm install --save-dev typescript @types/react @types/react-dom
```

### Complete Installation Command

Run this single command to install all required dependencies:

```bash
npm install react react-dom lucide-react reactflow clsx tailwind-merge
```

### Dev Dependencies (Optional but Recommended)

```bash
npm install --save-dev @vitejs/plugin-react vite
npm install --save-dev typescript @types/react @types/react-dom
```

## Package Versions (Recommended)

```json
{
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "lucide-react": "^0.294.0",
    "reactflow": "^11.10.0",
    "clsx": "^2.0.0",
    "tailwind-merge": "^2.0.0"
  },
  "devDependencies": {
    "@types/react": "^18.2.0",
    "@types/react-dom": "^18.2.0",
    "@vitejs/plugin-react": "^4.2.0",
    "autoprefixer": "^10.4.16",
    "postcss": "^8.4.32",
    "tailwindcss": "^4.0.0",
    "typescript": "^5.3.0",
    "vite": "^5.0.0"
  }
}
```

## Tailwind CSS Configuration

Since this project uses Tailwind CSS v4.0, ensure your `styles/globals.css` includes:

```css
@import "tailwindcss";

/* Your custom styles */
```

## Vite Configuration (if using Vite)

Create a `vite.config.ts` file:

```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './'),
    },
  },
})
```

## Package.json Scripts

Add these scripts to your `package.json`:

```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "lint": "eslint . --ext ts,tsx --report-unused-disable-directives --max-warnings 0"
  }
}
```

## Running the Application

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start development server:**
   ```bash
   npm run dev
   ```

3. **Open in browser:**
   Navigate to `http://localhost:5173` (or the port shown in your terminal)

## Key Package Information

### ReactFlow
- **Purpose:** Node-based workflow editor with drag-and-drop
- **Version:** ^11.10.0
- **Documentation:** https://reactflow.dev/
- **Usage:** Used in WorkflowAutomation component for visual workflow building

### Lucide React
- **Purpose:** Beautiful, consistent icon set
- **Version:** ^0.294.0
- **Documentation:** https://lucide.dev/
- **Usage:** All icons throughout the application (Mic, MessageSquare, etc.)

### Tailwind CSS
- **Purpose:** Utility-first CSS framework
- **Version:** ^4.0.0
- **Documentation:** https://tailwindcss.com/
- **Usage:** All styling throughout the application

## Troubleshooting

### If ReactFlow styles don't load:
Make sure you import the ReactFlow CSS in your component:
```typescript
import 'reactflow/dist/style.css';
```

### If Tailwind classes don't work:
Ensure your `tailwind.config.js` includes all component paths:
```javascript
module.exports = {
  content: [
    "./index.html",
    "./App.tsx",
    "./components/**/*.{js,ts,jsx,tsx}",
  ],
  // ...
}
```

### Module not found errors:
Try clearing your node_modules and reinstalling:
```bash
rm -rf node_modules package-lock.json
npm install
```

## Browser Compatibility

This application requires a modern browser with support for:
- ES6+
- CSS Grid
- Flexbox
- Web Audio API (for RTIT feature)

Recommended browsers:
- Chrome/Edge 90+
- Firefox 88+
- Safari 14+

## Notes

- The application uses React 18+ features including hooks
- All components are functional components with TypeScript
- The dark theme is implemented using Tailwind CSS utilities
- ReactFlow handles all the node-based drag-and-drop functionality in the Workflow Automation panel
