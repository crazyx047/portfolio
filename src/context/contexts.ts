import { createContext, useContext, type Dispatch, type SetStateAction } from 'react'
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

export type CursorBrand =
  | 'none'
  | 'github'
  | 'linkedin'
  | 'x'
  | 'mail'
  | 'copy'
  | 'send'
  | 'work'
  | 'play'
  | 'top'
  | 'pass'
  | 'ascii'

export interface CursorThemeState {
  color: string
  ink: string
  brand: CursorBrand
  ownerId: string | null
}

export interface CursorContextValue {
  mode: CursorMode
  setMode: (mode: CursorMode) => void
  venom: CursorThemeState
  setVenom: Dispatch<SetStateAction<CursorThemeState>>
}

export const DEFAULT_VENOM_STATE: CursorThemeState = {
  color: '',
  ink: '#FCFEFA',
  brand: 'none',
  ownerId: null,
}

export const CursorContext = createContext<CursorContextValue>({
  mode: 'default',
  setMode: () => {},
  venom: DEFAULT_VENOM_STATE,
  setVenom: () => {},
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

export function useCursorVenom() {
  return useContext(CursorContext)
}
