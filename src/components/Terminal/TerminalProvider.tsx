import React, { createContext, useContext } from 'react'

import { TerminalConfig } from '../../types/terminal'

const TerminalContext = createContext<TerminalConfig | undefined>(undefined)

export interface TerminalProviderProps {
  children: React.ReactNode
  config: TerminalConfig
}

export const TerminalProvider: React.FC<TerminalProviderProps> = ({
  children,
  config,
}) => {
  return (
    <TerminalContext.Provider value={config}>
      {children}
    </TerminalContext.Provider>
  )
}

export const useTerminalConfig = (): TerminalConfig | undefined => {
  const context = useContext(TerminalContext)
  return context
}