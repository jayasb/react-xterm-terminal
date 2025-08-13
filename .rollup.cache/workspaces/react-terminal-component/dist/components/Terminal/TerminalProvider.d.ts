import React from 'react';
import { TerminalConfig } from '../../types/terminal';
export interface TerminalProviderProps {
    children: React.ReactNode;
    config: TerminalConfig;
}
export declare const TerminalProvider: React.FC<TerminalProviderProps>;
export declare const useTerminalConfig: () => TerminalConfig | undefined;
//# sourceMappingURL=TerminalProvider.d.ts.map