import { useState, useCallback, DragEvent, ChangeEvent } from 'react'

interface DropZoneProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  rows?: number
}

const ACCEPTED_EXTENSIONS = ['.txt', '.asc', '.pub', '.gpg', '.key']

export default function DropZone({ value, onChange, placeholder, rows = 6 }: DropZoneProps) {
  const [dragOver, setDragOver] = useState(false)

  const handleFile = useCallback((file: File) => {
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChange(reader.result)
      }
    }
    reader.readAsText(file)
  }, [onChange])

  const onDragOver = useCallback((e: DragEvent) => {
    e.preventDefault()
    setDragOver(true)
  }, [])

  const onDragLeave = useCallback(() => {
    setDragOver(false)
  }, [])

  const onDrop = useCallback((e: DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files[0]
    if (file) {
      const ext = file.name.substring(file.name.lastIndexOf('.')).toLowerCase()
      if (ACCEPTED_EXTENSIONS.includes(ext) || file.type.startsWith('text/')) {
        handleFile(file)
      }
    }
  }, [handleFile])

  const onTextChange = useCallback((e: ChangeEvent<HTMLTextAreaElement>) => {
    onChange(e.target.value)
  }, [onChange])

  return (
    <div className={`dropzone ${dragOver ? 'dropzone--active' : ''}`}>
      <textarea
        value={value}
        onChange={onTextChange}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        placeholder={placeholder}
        rows={rows}
        spellCheck={false}
      />
      {dragOver && <div className="dropzone__overlay">Drop file here</div>}
    </div>
  )
}
