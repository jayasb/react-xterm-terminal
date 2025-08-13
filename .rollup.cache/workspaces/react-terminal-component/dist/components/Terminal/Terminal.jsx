import { ClipboardPaste, Copy, RotateCcw, Search, Settings, Square, } from 'lucide-react';
import React, { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState, } from 'react';
import { TerminalErrorCode, } from '../../types/terminal';
import { useTerminalConfig } from './TerminalProvider';
const Terminal = forwardRef((props, ref) => {
    const { namespace, podName, containerName, onConnect, onError, onDisconnect, onResize, 
    // Visual options
    fontSize, fontFamily, lineHeight, letterSpacing, cursorBlink, cursorStyle, cursorWidth, bellStyle, theme, 
    // Behavior options
    scrollback, smoothScrollDuration, fastScrollModifier, rightClickSelectsWord, windowsMode, 
    // Rendering options
    rendererType, allowTransparency, drawBoldTextInBrightColors, minimumContrastRatio, 
    // Other options
    className, style, terminalOptions, showToolbar = false, } = props;
    const terminalRef = useRef(null);
    const xtermRef = useRef(null);
    const wsRef = useRef(null);
    const fitAddonRef = useRef(null);
    const searchAddonRef = useRef(null);
    const webLinksAddonRef = useRef(null);
    const canvasAddonRef = useRef(null);
    const webglAddonRef = useRef(null);
    const isInitializedRef = useRef(false);
    const config = useTerminalConfig() || { websocketEndpoint: '/api/terminal' };
    // Toolbar and settings state
    const [showSettings, setShowSettings] = useState(false);
    const [showSearch, setShowSearch] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [isConnected, setIsConnected] = useState(false);
    const searchInputRef = useRef(null);
    // Local configuration state for settings modal
    const [localConfig, setLocalConfig] = useState({
        fontSize: fontSize || 14,
        fontFamily: fontFamily || 'monospace',
        cursorBlink: cursorBlink ?? true,
        cursorStyle: cursorStyle || 'block',
        rendererType: rendererType || 'dom',
        theme: theme || {
            background: '#1e1e1e',
            foreground: '#d4d4d4',
            cursor: '#ffffff',
        },
    });
    const connect = useCallback(() => {
        if (!config.websocketEndpoint) {
            onError?.({
                code: TerminalErrorCode.CONNECTION_FAILED,
                message: 'WebSocket endpoint is not configured.',
            });
            return;
        }
        // Ensure terminal is fully initialized before connecting
        if (!xtermRef.current || !isInitializedRef.current) {
            onError?.({
                code: TerminalErrorCode.CONNECTION_FAILED,
                message: 'Terminal not initialized',
            });
            return;
        }
        // Prevent connection if already connected
        if (wsRef.current?.readyState === WebSocket.OPEN) {
            return;
        }
        // Ensure terminal is fitted before connecting
        if (fitAddonRef.current &&
            terminalRef.current &&
            terminalRef.current.offsetWidth > 0) {
            try {
                fitAddonRef.current.fit();
            }
            catch {
                // Ignore fit errors during connect
            }
        }
        try {
            // Ensure we use absolute WebSocket URL
            const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
            const host = window.location.host;
            const endpoint = `${protocol}//${host}${config.websocketEndpoint}?namespace=${encodeURIComponent(namespace)}&podName=${encodeURIComponent(podName)}&containerName=${encodeURIComponent(containerName || '')}`;
            const ws = new WebSocket(endpoint);
            wsRef.current = ws;
            ws.onopen = () => {
                setIsConnected(true);
                onConnect?.();
                // Focus the terminal when connected
                if (xtermRef.current) {
                    // Multiple focus attempts to ensure terminal gets focus
                    const focusTerminal = () => {
                        if (xtermRef.current?.textarea) {
                            xtermRef.current.textarea.focus();
                            xtermRef.current.focus();
                            requestAnimationFrame(() => {
                                if (xtermRef.current?.textarea) {
                                    xtermRef.current.textarea.focus();
                                }
                            });
                        }
                    };
                    focusTerminal();
                    setTimeout(focusTerminal, 50);
                    setTimeout(focusTerminal, 200);
                }
            };
            ws.onmessage = event => {
                try {
                    const message = JSON.parse(event.data);
                    if (message.type === 'data' && xtermRef.current) {
                        xtermRef.current.write(message.payload.data);
                        // Ensure terminal stays focused after writing data
                        setTimeout(() => {
                            if (xtermRef.current) {
                                xtermRef.current.focus();
                            }
                        }, 10);
                    }
                    if (message.type === 'error') {
                        onError?.({
                            code: TerminalErrorCode.WEBSOCKET_ERROR,
                            message: message.payload.error,
                        });
                    }
                }
                catch {
                    onError?.({
                        code: TerminalErrorCode.WEBSOCKET_ERROR,
                        message: 'Failed to parse WebSocket message',
                    });
                }
            };
            ws.onclose = () => {
                setIsConnected(false);
                if (xtermRef.current) {
                    xtermRef.current.write('\r\n\r\n[DISCONNECTED]\r\n');
                }
                onDisconnect?.();
            };
            ws.onerror = error => {
                onError?.({
                    code: TerminalErrorCode.NETWORK_ERROR,
                    message: 'WebSocket connection failed.',
                    details: error,
                });
            };
        }
        catch (error) {
            onError?.({
                code: TerminalErrorCode.CONNECTION_FAILED,
                message: 'Failed to create WebSocket connection',
                details: error,
            });
        }
    }, [
        config.websocketEndpoint,
        namespace,
        podName,
        containerName,
        onConnect,
        onError,
        onDisconnect,
    ]);
    useEffect(() => {
        if (!terminalRef.current || isInitializedRef.current)
            return;
        let isMounted = true;
        // Prevent rapid re-initialization
        const initTimer = setTimeout(() => {
            if (!isMounted)
                return;
            const initializeTerminal = async () => {
                try {
                    const [{ Terminal }, { FitAddon }, { SearchAddon }, { WebLinksAddon },] = await Promise.all([
                        import('@xterm/xterm'),
                        import('@xterm/addon-fit'),
                        import('@xterm/addon-search'),
                        import('@xterm/addon-web-links'),
                    ]);
                    if (!isMounted)
                        return;
                    const fitAddon = new FitAddon();
                    const searchAddon = new SearchAddon();
                    const webLinksAddon = new WebLinksAddon();
                    fitAddonRef.current = fitAddon;
                    searchAddonRef.current = searchAddon;
                    webLinksAddonRef.current = webLinksAddon;
                    // Build terminal options
                    const termOptions = {
                        cursorBlink: cursorBlink ?? true,
                        fontSize: fontSize ?? 14,
                        fontFamily: fontFamily ?? 'monospace',
                        scrollback: scrollback ?? 1000,
                        ...terminalOptions,
                    };
                    // Add new options if provided
                    if (theme)
                        termOptions.theme = theme;
                    if (lineHeight !== undefined)
                        termOptions.lineHeight = lineHeight;
                    if (letterSpacing !== undefined)
                        termOptions.letterSpacing = letterSpacing;
                    if (cursorStyle)
                        termOptions.cursorStyle = cursorStyle;
                    if (cursorWidth !== undefined)
                        termOptions.cursorWidth = cursorWidth;
                    if (bellStyle)
                        termOptions.bellStyle = bellStyle;
                    if (smoothScrollDuration !== undefined)
                        termOptions.smoothScrollDuration = smoothScrollDuration;
                    if (fastScrollModifier)
                        termOptions.fastScrollModifier = fastScrollModifier;
                    if (rightClickSelectsWord !== undefined)
                        termOptions.rightClickSelectsWord = rightClickSelectsWord;
                    if (windowsMode !== undefined)
                        termOptions.windowsMode = windowsMode;
                    if (rendererType)
                        termOptions.rendererType = rendererType;
                    if (allowTransparency !== undefined)
                        termOptions.allowTransparency = allowTransparency;
                    if (drawBoldTextInBrightColors !== undefined)
                        termOptions.drawBoldTextInBrightColors = drawBoldTextInBrightColors;
                    if (minimumContrastRatio !== undefined)
                        termOptions.minimumContrastRatio = minimumContrastRatio;
                    const xterm = new Terminal(termOptions);
                    xterm.loadAddon(fitAddon);
                    xterm.loadAddon(searchAddon);
                    xterm.loadAddon(webLinksAddon);
                    // IMPORTANT: Load renderer addon BEFORE opening the terminal
                    if (rendererType === 'canvas' || rendererType === 'webgl') {
                        try {
                            if (rendererType === 'canvas') {
                                const { CanvasAddon } = await import('@xterm/addon-canvas');
                                const canvasAddon = new CanvasAddon();
                                canvasAddonRef.current = canvasAddon;
                                xterm.loadAddon(canvasAddon);
                                console.log('Canvas renderer loaded');
                            }
                            else if (rendererType === 'webgl') {
                                const { WebglAddon } = await import('@xterm/addon-webgl');
                                const webglAddon = new WebglAddon();
                                webglAddonRef.current = webglAddon;
                                xterm.loadAddon(webglAddon);
                                console.log('WebGL renderer loaded');
                            }
                        }
                        catch (error) {
                            console.warn(`Failed to load ${rendererType} renderer:`, error);
                            // Fall back to DOM renderer
                        }
                    }
                    // Open terminal AFTER loading all addons
                    xterm.open(terminalRef.current);
                    xtermRef.current = xterm;
                    isInitializedRef.current = true;
                    // Fit terminal after it's rendered
                    requestAnimationFrame(() => {
                        if (terminalRef.current &&
                            fitAddonRef.current &&
                            terminalRef.current.offsetWidth > 0) {
                            try {
                                fitAddon.fit();
                            }
                            catch {
                                // Ignore fit errors during initialization
                            }
                        }
                    });
                    xterm.onData((data) => {
                        if (wsRef.current?.readyState === WebSocket.OPEN) {
                            try {
                                wsRef.current.send(JSON.stringify({ type: 'data', payload: { data } }));
                            }
                            catch {
                                onError?.({
                                    code: TerminalErrorCode.WEBSOCKET_ERROR,
                                    message: 'Failed to send data',
                                });
                            }
                        }
                    });
                    // Add clipboard support with proper event handling
                    try {
                        const { ClipboardAddon } = await import('@xterm/addon-clipboard');
                        const clipboardAddon = new ClipboardAddon();
                        xterm.loadAddon(clipboardAddon);
                        // Add manual copy/paste handlers
                        xterm.attachCustomKeyEventHandler(event => {
                            // Handle Ctrl+C for copy
                            if (event.ctrlKey && event.key === 'c' && xterm.hasSelection()) {
                                navigator.clipboard.writeText(xterm.getSelection());
                                return false;
                            }
                            // Handle Ctrl+V for paste
                            if (event.ctrlKey && event.key === 'v') {
                                navigator.clipboard.readText().then(text => {
                                    if (wsRef.current?.readyState === WebSocket.OPEN) {
                                        wsRef.current.send(JSON.stringify({ type: 'data', payload: { data: text } }));
                                    }
                                });
                                return false;
                            }
                            return true;
                        });
                    }
                    catch (error) {
                        console.warn('Failed to load clipboard addon:', error);
                    }
                    xterm.onResize(({ cols, rows }) => {
                        if (wsRef.current?.readyState === WebSocket.OPEN) {
                            try {
                                wsRef.current.send(JSON.stringify({ type: 'resize', payload: { cols, rows } }));
                            }
                            catch {
                                onError?.({
                                    code: TerminalErrorCode.WEBSOCKET_ERROR,
                                    message: 'Failed to send resize data',
                                });
                            }
                        }
                        onResize?.(cols, rows);
                    });
                }
                catch (error) {
                    if (isMounted) {
                        onError?.({
                            code: TerminalErrorCode.INTERNAL_ERROR,
                            message: 'Failed to initialize terminal',
                            details: error,
                        });
                    }
                }
            };
            initializeTerminal();
        }, 100); // Small delay to prevent rapid re-initialization
        // Add resize observer
        const resizeObserver = new ResizeObserver(() => {
            if (fitAddonRef.current && xtermRef.current) {
                try {
                    fitAddonRef.current.fit();
                }
                catch {
                    // Ignore resize errors during initialization
                }
            }
        });
        if (terminalRef.current) {
            resizeObserver.observe(terminalRef.current);
        }
        return () => {
            isMounted = false;
            clearTimeout(initTimer);
            resizeObserver.disconnect();
            // Don't close WebSocket here - it should be managed by connect/disconnect only
            if (xtermRef.current) {
                xtermRef.current.dispose();
                xtermRef.current = null;
            }
            fitAddonRef.current = null;
            searchAddonRef.current = null;
            webLinksAddonRef.current = null;
            canvasAddonRef.current = null;
            webglAddonRef.current = null;
            isInitializedRef.current = false;
        };
    }, [
        // Visual options
        fontSize,
        fontFamily,
        lineHeight,
        letterSpacing,
        cursorBlink,
        cursorStyle,
        cursorWidth,
        bellStyle,
        theme,
        // Behavior options
        scrollback,
        smoothScrollDuration,
        fastScrollModifier,
        rightClickSelectsWord,
        windowsMode,
        // Rendering options
        rendererType,
        allowTransparency,
        drawBoldTextInBrightColors,
        minimumContrastRatio,
        // Other
        terminalOptions,
        onError,
        onResize,
        showToolbar,
    ]);
    // Separate effect for WebSocket cleanup on component unmount only
    useEffect(() => {
        return () => {
            // Clean up WebSocket when component unmounts
            if (wsRef.current) {
                wsRef.current.close();
                wsRef.current = null;
            }
        };
    }, []); // Empty dependency array = only run on mount/unmount
    useImperativeHandle(ref, () => ({
        connect: () => connect(),
        disconnect: () => wsRef.current?.close(),
        reconnect: () => {
            wsRef.current?.close();
            connect();
        },
        resize: (cols, rows) => xtermRef.current?.resize(cols, rows),
        clear: () => xtermRef.current?.clear(),
        focus: () => xtermRef.current?.focus(),
        write: (data) => xtermRef.current?.write(data),
        getSelection: () => xtermRef.current?.getSelection() ?? '',
        isConnected: () => wsRef.current?.readyState === WebSocket.OPEN,
        get textarea() {
            return xtermRef.current?.textarea;
        },
        // Search functionality
        findNext: (term, options) => {
            if (searchAddonRef.current) {
                return searchAddonRef.current.findNext(term, options);
            }
            return false;
        },
        findPrevious: (term, options) => {
            if (searchAddonRef.current) {
                return searchAddonRef.current.findPrevious(term, options);
            }
            return false;
        },
    }));
    // Handle copy selection to clipboard
    const handleCopy = () => {
        const selection = xtermRef.current?.getSelection();
        if (selection) {
            navigator.clipboard.writeText(selection);
        }
    };
    // Handle paste from clipboard
    const handlePaste = async () => {
        try {
            const text = await navigator.clipboard.readText();
            if (text && wsRef.current?.readyState === WebSocket.OPEN) {
                wsRef.current.send(JSON.stringify({ type: 'data', payload: { data: text } }));
            }
        }
        catch (error) {
            console.warn('Failed to paste from clipboard:', error);
        }
    };
    return (<div style={{
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            ...style,
        }} className={className}>
      {/* Toolbar */}
      {showToolbar && (<div className="flex items-center justify-between border-b bg-gray-100 px-3 py-2">
          <div className="flex items-center gap-2">
            {/* Connection Status */}
            <div className="flex items-center gap-2">
              <div className={`h-2 w-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`}/>
              <span className="text-xs text-gray-600">
                {isConnected ? 'Connected' : 'Disconnected'}
              </span>
            </div>

            {/* Renderer indicator */}
            <span className="text-xs text-gray-500">
              {(rendererType || 'dom').toUpperCase()}
            </span>
          </div>

          <div className="flex items-center gap-1">
            {/* Search Toggle */}
            <button onClick={() => {
                const newShowSearch = !showSearch;
                setShowSearch(newShowSearch);
                // Auto-focus the search input when opening
                if (newShowSearch) {
                    setTimeout(() => {
                        searchInputRef.current?.focus();
                    }, 100);
                }
            }} className={`rounded p-1 hover:bg-gray-200 ${showSearch ? 'bg-blue-100 text-blue-600' : 'text-gray-600'}`} title="Search">
              <Search size={16}/>
            </button>

            {/* Copy */}
            <button onClick={handleCopy} className="rounded p-1 text-gray-600 hover:bg-gray-200" title="Copy Selection">
              <Copy size={16}/>
            </button>

            {/* Paste */}
            <button onClick={handlePaste} className="rounded p-1 text-gray-600 hover:bg-gray-200" title="Paste">
              <ClipboardPaste size={16}/>
            </button>

            {/* Clear */}
            <button onClick={() => xtermRef.current?.clear()} className="rounded p-1 text-gray-600 hover:bg-gray-200" title="Clear Terminal">
              <Square size={16}/>
            </button>

            {/* Reconnect */}
            <button onClick={() => {
                wsRef.current?.close();
                setTimeout(connect, 100);
            }} className="rounded p-1 text-gray-600 hover:bg-gray-200" title="Reconnect">
              <RotateCcw size={16}/>
            </button>

            {/* Settings */}
            <button onClick={() => setShowSettings(true)} className="rounded p-1 text-gray-600 hover:bg-gray-200" title="Terminal Settings">
              <Settings size={16}/>
            </button>
          </div>
        </div>)}

      {/* Search Bar */}
      {showToolbar && showSearch && (<div className="flex items-center gap-2 border-b bg-gray-50 px-3 py-2">
          <input ref={searchInputRef} type="text" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} onKeyDown={e => {
                if (e.key === 'Enter') {
                    searchAddonRef.current?.findNext(searchTerm, {
                        caseSensitive: false,
                        wholeWord: false,
                    });
                }
                if (e.key === 'Escape') {
                    setShowSearch(false);
                }
            }} onFocus={e => {
                // Stop the terminal from auto-focusing while search is active
                e.target.dataset.searchActive = 'true';
            }} onBlur={e => {
                e.target.dataset.searchActive = 'false';
            }} placeholder="Search in terminal... (Press Escape to close)" className="flex-1 rounded border px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"/>
          <button onClick={() => searchAddonRef.current?.findNext(searchTerm, {
                caseSensitive: false,
                wholeWord: false,
            })} className="rounded bg-blue-500 px-2 py-1 text-sm text-white hover:bg-blue-600">
            Next
          </button>
          <button onClick={() => searchAddonRef.current?.findPrevious(searchTerm, {
                caseSensitive: false,
                wholeWord: false,
            })} className="rounded bg-blue-500 px-2 py-1 text-sm text-white hover:bg-blue-600">
            Previous
          </button>
        </div>)}

      {/* Terminal Container */}
      <div ref={terminalRef} style={{ flex: 1 }} tabIndex={0} onClick={e => {
            // Don't steal focus if user is interacting with search or other toolbar elements
            if (showSearch && e.target.closest('.bg-gray-50')) {
                return;
            }
            // Don't steal focus if search input is currently active
            if (searchInputRef.current &&
                document.activeElement === searchInputRef.current) {
                return;
            }
            if (xtermRef.current?.textarea) {
                xtermRef.current.textarea.focus();
            }
            else {
                xtermRef.current?.focus();
            }
        }}/>

      {/* Settings Modal */}
      {showToolbar && showSettings && (<div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="max-h-[80vh] w-full max-w-2xl overflow-y-auto rounded-lg bg-white p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold">Terminal Settings</h2>
              <button onClick={() => setShowSettings(false)} className="text-gray-500 hover:text-gray-700">
                ×
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-sm font-medium">
                  Font Size
                </label>
                <input type="number" value={localConfig.fontSize} onChange={e => setLocalConfig({
                ...localConfig,
                fontSize: parseInt(e.target.value),
            })} className="w-full rounded border px-2 py-1" min="8" max="24"/>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Cursor Style
                </label>
                <select value={localConfig.cursorStyle} onChange={e => setLocalConfig({
                ...localConfig,
                cursorStyle: e.target.value,
            })} className="w-full rounded border px-2 py-1">
                  <option value="block">Block</option>
                  <option value="underline">Underline</option>
                  <option value="bar">Bar</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Renderer
                </label>
                <select value={localConfig.rendererType} onChange={e => setLocalConfig({
                ...localConfig,
                rendererType: e.target.value,
            })} className="w-full rounded border px-2 py-1">
                  <option value="dom">DOM (Compatible)</option>
                  <option value="canvas">Canvas (2-5x faster)</option>
                  <option value="webgl">WebGL (GPU accelerated)</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Cursor Blink
                </label>
                <input type="checkbox" checked={localConfig.cursorBlink} onChange={e => setLocalConfig({
                ...localConfig,
                cursorBlink: e.target.checked,
            })} className="mt-2"/>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button onClick={() => setShowSettings(false)} className="rounded border px-4 py-2 text-gray-600 hover:bg-gray-50">
                Cancel
              </button>
              <button onClick={() => {
                // Note: Settings would need to be applied by reconnecting or
                // passed back to parent component for reinitialization
                setShowSettings(false);
                // TODO: Implement settings application
            }} className="rounded bg-blue-500 px-4 py-2 text-white hover:bg-blue-600">
                Apply Settings
              </button>
            </div>
          </div>
        </div>)}
    </div>);
});
Terminal.displayName = 'Terminal';
export default Terminal;
//# sourceMappingURL=Terminal.jsx.map