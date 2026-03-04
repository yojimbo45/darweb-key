import { useState, useEffect, useCallback, useRef } from 'react'

interface AppData {
  contacts: Array<{ id: string; name: string; publicKey: string }>
  lastEncrypt?: {
    publicKey: string
    receiverLabel: string
    message: string
    encrypted: string
  }
  lastDecrypt?: {
    privateKey: string
    ciphertext: string
  }
  mode?: 'encrypt' | 'decrypt'
}

const EMPTY: AppData = { contacts: [] }

async function loadData(): Promise<AppData> {
  try {
    const res = await fetch('/api/data')
    if (!res.ok) return EMPTY
    const data = await res.json()
    return { ...EMPTY, ...data }
  } catch {
    return EMPTY
  }
}

async function saveData(data: AppData): Promise<void> {
  try {
    await fetch('/api/data', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data, null, 2),
    })
  } catch {
    // silent fail — dev server might be down
  }
}

export function useFileStorage() {
  const [data, setData] = useState<AppData>(EMPTY)
  const [loaded, setLoaded] = useState(false)
  const saveTimer = useRef<ReturnType<typeof setTimeout>>()

  useEffect(() => {
    loadData().then(d => {
      setData(d)
      setLoaded(true)
    })
  }, [])

  const update = useCallback((partial: Partial<AppData>) => {
    setData(prev => {
      const next = { ...prev, ...partial }
      // Debounce saves to avoid excessive writes
      clearTimeout(saveTimer.current)
      saveTimer.current = setTimeout(() => saveData(next), 300)
      return next
    })
  }, [])

  return { data, loaded, update }
}
