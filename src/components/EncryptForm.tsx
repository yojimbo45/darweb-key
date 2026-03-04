import { useState } from 'react'
import * as openpgp from 'openpgp'
import DropZone from './DropZone'

interface EncryptFormProps {
  publicKey: string
  onPublicKeyChange: (key: string) => void
  receiverLabel: string
  onReceiverLabelChange: (label: string) => void
  message: string
  onMessageChange: (msg: string) => void
  onEncrypted: (armored: string) => void
}

export default function EncryptForm({
  publicKey,
  onPublicKeyChange,
  receiverLabel,
  onReceiverLabelChange,
  message,
  onMessageChange,
  onEncrypted,
}: EncryptFormProps) {
  const [encrypting, setEncrypting] = useState(false)
  const [error, setError] = useState('')

  const handleEncrypt = async () => {
    setError('')
    if (!publicKey.trim() || !message.trim()) return

    setEncrypting(true)
    try {
      const key = await openpgp.readKey({ armoredKey: publicKey.trim() })
      const encrypted = await openpgp.encrypt({
        message: await openpgp.createMessage({ text: message }),
        encryptionKeys: key,
      })
      onEncrypted(encrypted as string)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Encryption failed')
    } finally {
      setEncrypting(false)
    }
  }

  return (
    <section className="encrypt-form">
      <h2>Encrypt</h2>

      <label>Receiver Label</label>
      <input
        type="text"
        value={receiverLabel}
        onChange={e => onReceiverLabelChange(e.target.value)}
        placeholder="e.g. Alice"
      />

      <label>Public Key</label>
      <DropZone
        value={publicKey}
        onChange={onPublicKeyChange}
        placeholder="Paste or drop PGP public key"
        rows={6}
      />

      <label>Message</label>
      <DropZone
        value={message}
        onChange={onMessageChange}
        placeholder="Type or drop your message file (.txt)"
        rows={8}
      />

      {error && <p className="error">{error}</p>}

      <button
        className="btn--encrypt"
        onClick={handleEncrypt}
        disabled={encrypting || !publicKey.trim() || !message.trim()}
      >
        {encrypting ? 'Encrypting...' : 'Encrypt'}
      </button>
    </section>
  )
}
