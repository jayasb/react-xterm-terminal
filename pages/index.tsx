'use client'

import { AlertCircle, CheckCircle, RefreshCw, Terminal } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'

import { Terminal as ReactTerminal, TerminalProvider } from '../src/components/Terminal'
import { Button } from '../src/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '../src/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../src/components/ui/select'
import { TerminalError } from '../src/types/terminal'

// Mock data for demo
const mockPods = [
  { name: 'nginx-deployment-7d6dc8b7d8-abc123', namespace: 'default', containers: ['nginx', 'sidecar'] },
  { name: 'redis-server-7f9b6c5d4e-def456', namespace: 'default', containers: ['redis'] },
  { name: 'mysql-db-6c8a5b3f2d-ghi789', namespace: 'default', containers: ['mysql', 'backup'] },
]

const mockNamespaces = [
  { name: 'default' },
  { name: 'kube-system' },
  { name: 'production' },
  { name: 'staging' },
]

export default function TerminalDemo() {
  const [selectedNamespace, setSelectedNamespace] = useState('default')
  const [selectedResourceType, setSelectedResourceType] = useState('Pod')
  const [selectedPod, setSelectedPod] = useState<string>('')
  const [selectedContainer, setSelectedContainer] = useState<string>('')
  const [terminalError, setTerminalError] = useState<string | null>(null)
  const [connectionState, setConnectionState] = useState({
    isConnected: false,
    lastConnected: null as Date | null,
    errorCount: 0,
  })

  // Get pods for the selected namespace
  const availablePods = mockPods.filter(pod => pod.namespace === selectedNamespace)

  // Auto-select first pod and container when pods change
  useEffect(() => {
    if (availablePods.length > 0 && !selectedPod) {
      const firstPod = availablePods[0]
      setSelectedPod(firstPod.name)
      if (firstPod.containers.length > 0) {
        setSelectedContainer(firstPod.containers[0])
      }
    } else if (availablePods.length === 0) {
      setSelectedPod('')
      setSelectedContainer('')
    }
  }, [availablePods, selectedPod])

  // Reset selections when namespace changes
  useEffect(() => {
    setSelectedPod('')
    setSelectedContainer('')
    setTerminalError(null)
  }, [selectedNamespace])

  // Error handler
  const handleTerminalError = useCallback((error: TerminalError) => {
    setTerminalError(error.message)
    setConnectionState(prev => ({
      ...prev,
      isConnected: false,
      errorCount: prev.errorCount + 1,
    }))
  }, [])

  // Mock connection state monitoring
  useEffect(() => {
    if (selectedPod && selectedContainer && !terminalError) {
      setConnectionState(prev => ({
        ...prev,
        isConnected: true,
        lastConnected: new Date(),
      }))
    }
  }, [selectedPod, selectedContainer, terminalError])

  const selectedPodData = availablePods.find(pod => pod.name === selectedPod)

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="container mx-auto space-y-6">
        <div className="mb-6 flex items-center gap-2">
          <Terminal className="h-6 w-6" />
          <h1 className="text-2xl font-bold">React Terminal Component Demo</h1>
          <span className="rounded-full bg-blue-100 px-3 py-1 text-sm text-blue-800">
            Demo Environment
          </span>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Controls Panel */}
          <Card>
            <CardHeader>
              <CardTitle>Demo Controls</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Namespace</label>
                <Select
                  value={selectedNamespace}
                  onValueChange={setSelectedNamespace}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {mockNamespaces.map((ns) => (
                      <SelectItem key={ns.name} value={ns.name}>
                        {ns.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Resource Type</label>
                <Select
                  value={selectedResourceType}
                  onValueChange={setSelectedResourceType}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Pod">Pod</SelectItem>
                    <SelectItem value="Deployment">Deployment</SelectItem>
                    <SelectItem value="StatefulSet">StatefulSet</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Pod</label>
                <Select
                  value={selectedPod}
                  onValueChange={(value: string) => {
                    setSelectedPod(value)
                    const pod = availablePods.find(p => p.name === value)
                    if (pod && pod.containers.length > 0) {
                      setSelectedContainer(pod.containers[0])
                    }
                  }}
                  disabled={availablePods.length === 0}
                >
                  <SelectTrigger>
                    <SelectValue
                      placeholder={
                        availablePods.length === 0
                          ? 'No pods found'
                          : 'Select a pod'
                      }
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {availablePods.map((pod) => (
                      <SelectItem key={pod.name} value={pod.name}>
                        {pod.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {selectedPodData && (
                <div className="space-y-2">
                  <label className="text-sm font-medium">Container</label>
                  <Select
                    value={selectedContainer}
                    onValueChange={setSelectedContainer}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a container" />
                    </SelectTrigger>
                    <SelectContent>
                      {selectedPodData.containers.map((container) => (
                        <SelectItem key={container} value={container}>
                          {container}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className="border-t pt-4">
                <h4 className="mb-2 font-medium">Actions</h4>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setTerminalError(null)
                    setConnectionState(prev => ({ ...prev, errorCount: 0 }))
                  }}
                  className="mb-2 w-full"
                >
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Reset Error State
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Terminal Panel */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Terminal Component</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="h-[600px] overflow-hidden">
                {selectedPod && selectedContainer ? (
                  <TerminalProvider config={{ websocketEndpoint: '/api/terminal' }}>
                    <ReactTerminal
                      namespace={selectedNamespace}
                      podName={selectedPod}
                      containerName={selectedContainer}
                      showToolbar={true}
                      fontSize={14}
                      fontFamily="'Monaco', 'Menlo', 'Ubuntu Mono', monospace"
                      cursorBlink={true}
                      rendererType="dom"
                      theme={{
                        background: '#1e1e1e',
                        foreground: '#d4d4d4',
                        cursor: '#ffffff',
                        black: '#000000',
                        red: '#cd3131',
                        green: '#0dbc79',
                        yellow: '#e5e510',
                        blue: '#2472c8',
                        magenta: '#bc3fbc',
                        cyan: '#11a8cd',
                        white: '#e5e5e5',
                        brightBlack: '#666666',
                        brightRed: '#f14c4c',
                        brightGreen: '#23d18b',
                        brightYellow: '#f5f543',
                        brightBlue: '#3b8eea',
                        brightMagenta: '#d670d6',
                        brightCyan: '#29b8db',
                        brightWhite: '#e5e5e5',
                      }}
                      onError={handleTerminalError}
                    />
                  </TerminalProvider>
                ) : (
                  <div className="flex h-full items-center justify-center text-gray-500">
                    <div className="text-center">
                      <Terminal className="mx-auto mb-2 h-12 w-12 opacity-50" />
                      <p>Select a pod and container to start terminal session</p>
                      <p className="mt-1 text-sm text-gray-400">
                        Note: This is a demo - WebSocket connection will fail
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Status Messages */}
        {terminalError && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4">
            <div className="flex">
              <AlertCircle className="h-4 w-4 text-red-400" />
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">Terminal Error</h3>
                <div className="mt-2 text-sm text-red-700">
                  <p>{terminalError}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {connectionState.isConnected && !terminalError && selectedPod && (
          <div className="rounded-lg border border-green-200 bg-green-50 p-4">
            <div className="flex">
              <CheckCircle className="h-4 w-4 text-green-400" />
              <div className="ml-3">
                <h3 className="text-sm font-medium text-green-800">Component Ready</h3>
                <div className="mt-2 text-sm text-green-700">
                  <p>Terminal component loaded successfully for {selectedPod}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Demo Information */}
        <Card>
          <CardHeader>
            <CardTitle>Demo Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <h4 className="font-medium">Component Features</h4>
                <ul className="mt-2 list-disc list-inside text-sm text-gray-600 space-y-1">
                  <li>Full-featured xterm.js terminal with WebSocket support</li>
                  <li>Configurable toolbar with search, copy/paste, and settings</li>
                  <li>Multiple renderer options (DOM, Canvas, WebGL)</li>
                  <li>Flexible connection parameters (works with any WebSocket backend)</li>
                  <li>TypeScript support with comprehensive type definitions</li>
                </ul>
              </div>
              
              <div>
                <h4 className="font-medium">Usage Examples</h4>
                <ul className="mt-2 list-disc list-inside text-sm text-gray-600 space-y-1">
                  <li><strong>Kubernetes:</strong> Connect to pod containers (current demo)</li>
                  <li><strong>Docker:</strong> Connect to running containers</li>
                  <li><strong>SSH:</strong> Connect to remote servers via WebSocket bridge</li>
                  <li><strong>Custom:</strong> Any WebSocket-based terminal backend</li>
                </ul>
              </div>

              <div className="bg-yellow-50 border border-yellow-200 rounded p-3">
                <p className="text-sm text-yellow-800">
                  <strong>Note:</strong> This is a demo environment. The WebSocket connection will fail 
                  since there's no backend server running. In a real implementation, you would have 
                  a WebSocket server handling terminal connections.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}