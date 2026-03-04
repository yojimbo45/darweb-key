import { useState } from 'react'
import * as openpgp from 'openpgp'
import DropZone from './DropZone'

interface DecryptFormProps {
  onSave: (privateKey: string, ciphertext: string) => void
  initialPrivateKey?: string
  initialCiphertext?: string
}

export default function DecryptForm({
  onSave,
  initialPrivateKey = '',
  initialCiphertext = '',
}: DecryptFormProps) {
  const [privateKey, setPrivateKey] = useState(initialPrivateKey)
  const [passphrase, setPassphrase] = useState('')
  const [ciphertext, setCiphertext] = useState(initialCiphertext)
  const [decrypted, setDecrypted] = useState('')
  const [decrypting, setDecrypting] = useState(false)
  const [error, setError] = useState('')

  const handlePrivateKeyChange = (val: string) => {
    setPrivateKey(val)
    onSave(val, ciphertext)
  }

  const handleCiphertextChange = (val: string) => {
    setCiphertext(val)
    onSave(privateKey, val)
  }

  const handleDecrypt = async () => {
    setError('')
    setDecrypted('')
    if (!privateKey.trim() || !ciphertext.trim()) return

    setDecrypting(true)
    try {
      let key = await openpgp.readPrivateKey({ armoredKey: privateKey.trim() })
      if (!key.isDecrypted()) {
        key = await openpgp.decryptKey({ privateKey: key, passphrase })
      }
      const message = await openpgp.readMessage({ armoredMessage: ciphertext.trim() })
      const { data } = await openpgp.decrypt({
        message,
        decryptionKeys: key,
      })
      setDecrypted(data as string)
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Decryption failed'
      if (msg.includes('passphrase')) {
        setError('Wrong passphrase. Please check and try again.')
      } else if (msg.includes('decryptionKeys') || msg.includes('decrypt')) {
        setError('Wrong private key or corrupted message.')
      } else {
        setError(msg)
      }
    } finally {
      setDecrypting(false)
    }
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(decrypted)
  }

  return (
    <>
      <section className="decrypt-form">
        <h2>Decrypt</h2>

        <label>Private Key</label>
        <DropZone
          value={privateKey}
          onChange={handlePrivateKeyChange}
          placeholder="Paste or drop your PGP private key"
          rows={6}
        />

        <label>Passphrase</label>
        <input
          type="password"
          className="decrypt-form__passphrase"
          value={passphrase}
          onChange={e => setPassphrase(e.target.value)}
          placeholder="Private key passphrase (if any)"
        />

        <label>Encrypted Message</label>
        <DropZone
          value={ciphertext}
          onChange={handleCiphertextChange}
          placeholder="Paste or drop encrypted message (.asc / .gpg)"
          rows={8}
        />

        {error && <p className="error">{error}</p>}

        <button
          className="btn--encrypt"
          onClick={handleDecrypt}
          disabled={decrypting || !privateKey.trim() || !ciphertext.trim()}
        >
          {decrypting ? 'Decrypting...' : 'Decrypt'}
        </button>
      </section>

      {decrypted && (
        <section className="output">
          <h2>Decrypted Output</h2>
          <pre className="output__text">{decrypted}</pre>
          <div className="output__actions">
            <button onClick={handleCopy}>Copy</button>
          </div>
        </section>
      )}
    </>
  )
}
