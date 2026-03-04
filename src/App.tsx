import { useState, useCallback } from 'react'
import { useContacts, Contact } from './hooks/useContacts'
import { useFileStorage } from './hooks/useFileStorage'
import ContactManager from './components/ContactManager'
import EncryptForm from './components/EncryptForm'
import OutputPanel from './components/OutputPanel'
import DecryptForm from './components/DecryptForm'

export default function App() {
  const { data, loaded, update } = useFileStorage()

  const { contacts, addContact, deleteContact } = useContacts(
    data.contacts,
    contacts => update({ contacts }),
  )

  const [mode, setMode] = useState<'encrypt' | 'decrypt'>(data.mode ?? 'encrypt')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [publicKey, setPublicKey] = useState(data.lastEncrypt?.publicKey ?? '')
  const [receiverLabel, setReceiverLabel] = useState(data.lastEncrypt?.receiverLabel ?? '')
  const [message, setMessage] = useState(data.lastEncrypt?.message ?? '')
  const [encrypted, setEncrypted] = useState(data.lastEncrypt?.encrypted ?? '')

  const handleModeChange = (m: 'encrypt' | 'decrypt') => {
    setMode(m)
    update({ mode: m })
  }

  const handleSelectContact = (contact: Contact | null) => {
    if (contact) {
      setSelectedId(contact.id)
      setPublicKey(contact.publicKey)
      setReceiverLabel(contact.name)
    } else {
      setSelectedId(null)
      setPublicKey('')
      setReceiverLabel('')
    }
    setEncrypted('')
  }

  const handleDeleteContact = (id: string) => {
    deleteContact(id)
    if (selectedId === id) {
      setSelectedId(null)
      setPublicKey('')
      setReceiverLabel('')
    }
  }

  const handlePublicKeyChange = useCallback((key: string) => {
    setPublicKey(key)
    update({ lastEncrypt: { publicKey: key, receiverLabel, message, encrypted } })
  }, [receiverLabel, message, encrypted, update])

  const handleReceiverLabelChange = useCallback((label: string) => {
    setReceiverLabel(label)
    update({ lastEncrypt: { publicKey, receiverLabel: label, message, encrypted } })
  }, [publicKey, message, encrypted, update])

  const handleMessageChange = useCallback((msg: string) => {
    setMessage(msg)
    update({ lastEncrypt: { publicKey, receiverLabel, message: msg, encrypted } })
  }, [publicKey, receiverLabel, encrypted, update])

  const handleEncrypted = useCallback((enc: string) => {
    setEncrypted(enc)
    update({ lastEncrypt: { publicKey, receiverLabel, message, encrypted: enc } })
  }, [publicKey, receiverLabel, message, update])

  if (!loaded) return null

  return (
    <div className="app">
      <header className="app__header">
        <h1>DarWeb Key</h1>
        <p>Browser-based PGP encryption</p>
      </header>

      <main className="app__main">
        <aside className="app__sidebar">
          <ContactManager
            contacts={contacts}
            selectedId={selectedId}
            onSelect={handleSelectContact}
            onAdd={addContact}
            onDelete={handleDeleteContact}
          />
        </aside>

        <div className="app__content">
          <div className="mode-toggle">
            <button
              className={`mode-toggle__btn ${mode === 'encrypt' ? 'mode-toggle__btn--active' : ''}`}
              onClick={() => handleModeChange('encrypt')}
            >
              Encrypt
            </button>
            <button
              className={`mode-toggle__btn ${mode === 'decrypt' ? 'mode-toggle__btn--active' : ''}`}
              onClick={() => handleModeChange('decrypt')}
            >
              Decrypt
            </button>
          </div>

          {mode === 'encrypt' ? (
            <>
              <EncryptForm
                publicKey={publicKey}
                onPublicKeyChange={handlePublicKeyChange}
                receiverLabel={receiverLabel}
                onReceiverLabelChange={handleReceiverLabelChange}
                message={message}
                onMessageChange={handleMessageChange}
                onEncrypted={handleEncrypted}
              />
              <OutputPanel encrypted={encrypted} receiverLabel={receiverLabel} />
            </>
          ) : (
            <DecryptForm
              onSave={(privateKey, ciphertext) =>
                update({ lastDecrypt: { privateKey, ciphertext } })
              }
              initialPrivateKey={data.lastDecrypt?.privateKey}
              initialCiphertext={data.lastDecrypt?.ciphertext}
            />
          )}
        </div>
      </main>
    </div>
  )
}
