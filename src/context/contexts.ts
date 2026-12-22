import { createContext, useContext } from 'react'
import type { StampId } from '@/data/portfolio'

export interface PassportContextValue {
  stamps: StampId[]
  hasStamp: (id: StampId) => boolean
  collectStamp: (id: StampId) => void
  resetStamps: () => void
  showToastNote: (title: string, subtitle: string) => void
  openPass: () => void
  openDirectorsCut: () => void
  allCollected: boolean
}

export const PassportContext = createContext<PassportContextValue | null>(null)

export function usePassport(): PassportContextValue {
  const ctx = useContext(PassportContext)
  if (!ctx) throw new Error('usePassport must be used inside PassportProvider')
  return ctx
}

export type CursorMode = 'default' | 'DRAG' | 'PLAY' | 'READ' | 'FLIP' | 'CLICK'

export interface CursorContextValue {
  mode: CursorMode
  setMode: (mode: CursorMode) => void
}

export const CursorContext = createContext<CursorContextValue>({
  mode: 'default',
  setMode: () => {},
})

export function useCursorLabel() {
  const { setMode } = useContext(CursorContext)
  return {
    bindCursor: (label: CursorMode) => ({
      onPointerEnter: () => setMode(label),
      onPointerLeave: () => setMode('default'),
    }),
    setCursorMode: setMode,
  }
}
