# React XTerm Terminal

A flexible, feature-rich terminal component for React applications with WebSocket support. Built on top of xterm.js with a modern UI and configurable toolbar.

## Features

- 🖥️ **Full-featured terminal** powered by xterm.js
- 🔌 **WebSocket support** for real-time communication
- 🎨 **Modern UI** with configurable toolbar and search functionality
- ⚡ **Multiple renderers** (DOM, Canvas, WebGL) for optimal performance
- 🔧 **Highly configurable** with extensive customization options
- 📦 **TypeScript support** with comprehensive type definitions
- 🌐 **Universal compatibility** - works with any WebSocket backend
- 🎯 **Pre-built presets** for Kubernetes, Docker, SSH, and custom use cases

## Installation

```bash
npm install react-xterm-terminal
# or
yarn add react-xterm-terminal
# or
pnpm add react-xterm-terminal
```

### Peer Dependencies

```bash
npm install react react-dom
```

### Required CSS

Import the xterm.js CSS in your application:

```css
@import '@xterm/xterm/css/xterm.css';
```

Or in your component:

```tsx
import '@xterm/xterm/css/xterm.css'
```

## Quick Start

### Basic Terminal

```tsx
import { Terminal, TerminalProvider } from 'react-xterm-terminal'
import '@xterm/xterm/css/xterm.css'

function App() {
  return (
    <TerminalProvider config={{ websocketEndpoint: '/api/terminal' }}>
      <Terminal
        namespace="default"
        podName="my-pod"
        containerName="my-container"
        showToolbar={true}
      />
    </TerminalProvider>
  )
}
```

### With Custom Theme

```tsx
<Terminal
  namespace="default"
  podName="my-pod"
  containerName="my-container"
  showToolbar={true}
  theme={{
    background: '#1e1e1e',
    foreground: '#d4d4d4',
    cursor: '#ffffff',
    // ... more theme options
  }}
  fontSize={14}
  fontFamily="'Monaco', 'Menlo', 'Ubuntu Mono', monospace"
  rendererType="canvas" // 'dom' | 'canvas' | 'webgl'
/>
```

## Use Cases

### 🐳 Docker Containers

```tsx
<Terminal
  namespace="docker"
  podName="my-container-id"
  containerName=""
  // Your Docker WebSocket endpoint
/>
```

### 🔐 SSH Sessions

```tsx
<Terminal
  namespace="ssh"
  podName="server-hostname"
  containerName="username"
  // Your SSH WebSocket bridge endpoint
/>
```

### ☁️ Cloud VMs

```tsx
<Terminal
  namespace="aws"
  podName="i-1234567890abcdef0"
  containerName="ec2-user"
  // Your cloud provider WebSocket endpoint
/>
```

### ⚙️ Custom Applications

```tsx
<Terminal
  namespace="myapp"
  podName="session-id"
  containerName="environment"
  // Your custom WebSocket endpoint
/>
```

## API Reference

### Terminal Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `namespace` | `string` | - | Connection namespace/context |
| `podName` | `string` | - | Primary connection identifier |
| `containerName` | `string` | - | Secondary connection identifier |
| `showToolbar` | `boolean` | `false` | Show built-in toolbar |
| `theme` | `ITheme` | - | xterm.js theme object |
| `fontSize` | `number` | `14` | Terminal font size |
| `fontFamily` | `string` | `'monospace'` | Terminal font family |
| `rendererType` | `'dom' \| 'canvas' \| 'webgl'` | `'dom'` | Rendering engine |
| `onConnect` | `() => void` | - | Connection established callback |
| `onDisconnect` | `() => void` | - | Connection closed callback |
| `onError` | `(error: TerminalError) => void` | - | Error callback |

### Terminal Ref Methods

```tsx
const terminalRef = useRef<TerminalRef>(null)

// Connection control
terminalRef.current?.connect()
terminalRef.current?.disconnect()
terminalRef.current?.reconnect()

// Terminal control
terminalRef.current?.clear()
terminalRef.current?.focus()
terminalRef.current?.write('Hello World\r\n')

// Search functionality
terminalRef.current?.findNext('search term')
terminalRef.current?.findPrevious('search term')
```

## Styling

The component uses Tailwind CSS for styling. You can override styles using className props or CSS modules.

### Custom Toolbar

```tsx
<Terminal
  showToolbar={false} // Disable built-in toolbar
  className="custom-terminal"
  // Build your own toolbar
/>
```

### Custom Themes

```tsx
const darkTheme = {
  background: '#1e1e1e',
  foreground: '#d4d4d4',
  cursor: '#ffffff',
  selection: '#264f78',
  black: '#000000',
  red: '#cd3131',
  green: '#0dbc79',
  yellow: '#e5e510',
  blue: '#2472c8',
  magenta: '#bc3fbc',
  cyan: '#11a8cd',
  white: '#e5e5e5',
  // ... more colors
}

<Terminal theme={darkTheme} />
```

## Backend Integration

The terminal component requires a WebSocket server that handles terminal connections. Here's an example structure:

### WebSocket Message Format

```typescript
// Client to Server
{
  type: 'data',
  payload: { data: 'command\r' }
}

{
  type: 'resize',
  payload: { cols: 80, rows: 24 }
}

// Server to Client
{
  type: 'data',
  payload: { data: 'output from terminal' }
}

{
  type: 'error',
  payload: { error: 'Connection failed' }
}
```

### Example WebSocket URL

```
ws://localhost:8080/api/terminal?namespace=default&podName=my-pod&containerName=my-container
```

## Development

### Running the Demo

```bash
git clone https://github.com/jayasb/react-xterm-terminal.git
cd react-xterm-terminal
npm install
npm run dev
```

Visit `http://localhost:3000` to see the demo.

### Building

```bash
npm run build
```

### Testing

```bash
npm test
```

## Contributing

1. Fork the repository at [https://github.com/jayasb/react-xterm-terminal](https://github.com/jayasb/react-xterm-terminal)
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

MIT License. See [LICENSE](LICENSE) for details.

## Acknowledgments

- Built on [xterm.js](https://xtermjs.org/)
- UI components inspired by [shadcn/ui](https://ui.shadcn.com/)
- Icons from [Lucide React](https://lucide.dev/)

## Related Projects

- [xterm.js](https://github.com/xtermjs/xterm.js) - Terminal emulator for the web
- [Kubernetes Dashboard](https://github.com/kubernetes/dashboard) - Official Kubernetes web UI
- [Portainer](https://github.com/portainer/portainer) - Container management UI