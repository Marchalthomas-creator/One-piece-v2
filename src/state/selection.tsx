import { createContext, useContext, useState, type ReactNode } from 'react'

interface SelectionValue {
  selectedClipId: string | null
  select: (id: string | null) => void
}

const SelectionContext = createContext<SelectionValue | null>(null)

export function SelectionProvider({ children }: { children: ReactNode }) {
  const [selectedClipId, setSelectedClipId] = useState<string | null>(null)
  return (
    <SelectionContext.Provider value={{ selectedClipId, select: setSelectedClipId }}>
      {children}
    </SelectionContext.Provider>
  )
}

export function useSelection() {
  const ctx = useContext(SelectionContext)
  if (!ctx) throw new Error('useSelection must be used within SelectionProvider')
  return ctx
}
