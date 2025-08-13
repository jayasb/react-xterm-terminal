// Core terminal components
export { Terminal, TerminalProvider, useTerminalConfig } from './components/Terminal'
export type { TerminalProps, TerminalRef, TerminalConfig, TerminalError } from './types/terminal'
export { TerminalErrorCode } from './types/terminal'

// UI components (optional, for convenience)
export { Button } from './components/ui/button'
export { Card, CardContent, CardHeader, CardTitle } from './components/ui/card'
export { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from './components/ui/select'

// Utilities
export { cn } from './lib/utils'