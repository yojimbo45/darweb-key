interface OutputPanelProps {
  encrypted: string
  receiverLabel: string
}

export default function OutputPanel({ encrypted, receiverLabel }: OutputPanelProps) {
  if (!encrypted) return null

  const filename = `${receiverLabel.trim().replace(/\s+/g, '_') || 'encrypted'}.asc`

  const handleCopy = () => {
    navigator.clipboard.writeText(encrypted)
  }

  const handleDownload = () => {
    const blob = new Blob([encrypted], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <section className="output">
      <h2>Encrypted Output</h2>
      <pre className="output__text">{encrypted}</pre>
      <div className="output__actions">
        <button onClick={handleCopy}>Copy</button>
        <button onClick={handleDownload}>Download {filename}</button>
      </div>
    </section>
  )
}
