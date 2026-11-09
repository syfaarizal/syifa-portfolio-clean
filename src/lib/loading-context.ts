import { createContext, useContext } from 'react'

const LoadingContext = createContext(false)

export const LoadingProvider = LoadingContext.Provider

export function useLoadingDone(): boolean {
  return useContext(LoadingContext)
}
