import React, { createContext, useContext } from 'react';
const TerminalContext = createContext(undefined);
export const TerminalProvider = ({ children, config, }) => {
    return (<TerminalContext.Provider value={config}>
      {children}
    </TerminalContext.Provider>);
};
export const useTerminalConfig = () => {
    const context = useContext(TerminalContext);
    return context;
};
//# sourceMappingURL=TerminalProvider.jsx.map