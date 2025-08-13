import { ITerminalOptions, ITheme } from '@xterm/xterm';
import React from 'react';
export declare enum TerminalErrorCode {
    CONNECTION_FAILED = "CONNECTION_FAILED",
    AUTHENTICATION_FAILED = "AUTHENTICATION_FAILED",
    AUTHORIZATION_FAILED = "AUTHORIZATION_FAILED",
    POD_NOT_FOUND = "POD_NOT_FOUND",
    CONTAINER_NOT_FOUND = "CONTAINER_NOT_FOUND",
    EXEC_FAILED = "EXEC_FAILED",
    WEBSOCKET_ERROR = "WEBSOCKET_ERROR",
    NETWORK_ERROR = "NETWORK_ERROR",
    TIMEOUT = "TIMEOUT",
    RATE_LIMITED = "RATE_LIMITED",
    INPUT_VALIDATION_FAILED = "INPUT_VALIDATION_FAILED",
    INTERNAL_ERROR = "INTERNAL_ERROR"
}
export interface TerminalError {
    code: TerminalErrorCode;
    message: string;
    details?: any;
}
export interface TerminalProps {
    namespace: string;
    podName: string;
    containerName?: string;
    className?: string;
    theme?: ITheme;
    fontSize?: number;
    fontFamily?: string;
    lineHeight?: number;
    letterSpacing?: number;
    cursorBlink?: boolean;
    cursorStyle?: 'block' | 'underline' | 'bar';
    cursorWidth?: number;
    bellStyle?: 'none' | 'sound' | 'visual' | 'both';
    scrollback?: number;
    smoothScrollDuration?: number;
    fastScrollModifier?: 'alt' | 'ctrl' | 'shift';
    rightClickSelectsWord?: boolean;
    windowsMode?: boolean;
    rendererType?: 'dom' | 'canvas' | 'webgl';
    allowTransparency?: boolean;
    drawBoldTextInBrightColors?: boolean;
    minimumContrastRatio?: number;
    showToolbar?: boolean;
    onConnect?: () => void;
    onDisconnect?: () => void;
    onError?: (error: TerminalError) => void;
    onResize?: (cols: number, rows: number) => void;
    style?: React.CSSProperties;
    terminalOptions?: ITerminalOptions;
}
export interface TerminalRef {
    connect: () => void;
    disconnect: () => void;
    reconnect: () => void;
    resize: (cols: number, rows: number) => void;
    clear: () => void;
    focus: () => void;
    write: (data: string) => void;
    getSelection: () => string;
    isConnected: () => boolean;
    textarea?: HTMLTextAreaElement;
    findNext?: (term: string, options?: any) => boolean;
    findPrevious?: (term: string, options?: any) => boolean;
}
export interface TerminalConfig {
    websocketEndpoint?: string;
    apiEndpoint?: string;
}
export interface UseTerminalOptions {
    namespace: string;
    podName: string;
    containerName?: string;
    autoConnect?: boolean;
}
export interface UseTerminalReturn {
    isConnected: boolean;
    isConnecting: boolean;
    error: TerminalError | null;
    sessionId: string | null;
    connect: () => void;
    disconnect: () => void;
    reconnect: () => void;
    sendData: (data: string) => void;
    resize: (cols: number, rows: number) => void;
    terminal: import('@xterm/xterm').Terminal | null;
    terminalRef: React.RefObject<HTMLDivElement>;
}
//# sourceMappingURL=terminal.d.ts.map