import { useState } from 'react'
import type { Contact } from '../hooks/useContacts'
import DropZone from './DropZone'

interface ContactManagerProps {
  contacts: Contact[]
  selectedId: string | null
  onSelect: (contact: Contact | null) => void
  onAdd: (name: string, publicKey: string) => Contact
  onDelete: (id: string) => void
}

export default function ContactManager({ contacts, selectedId, onSelect, onAdd, onDelete }: ContactManagerProps) {
  const [adding, setAdding] = useState(false)
  const [name, setName] = useState('')
  const [key, setKey] = useState('')

  const handleAdd = () => {
    if (!name.trim() || !key.trim()) return
    const contact = onAdd(name.trim(), key.trim())
    onSelect(contact)
    setName('')
    setKey('')
    setAdding(false)
  }

  return (
    <section className="contacts">
      <h2>Contacts</h2>
      <div className="contacts__list">
        {contacts.map(c => (
          <div
            key={c.id}
            className={`contacts__item ${selectedId === c.id ? 'contacts__item--selected' : ''}`}
            onClick={() => onSelect(selectedId === c.id ? null : c)}
          >
            <span className="contacts__name">{c.name}</span>
            <button
              className="contacts__delete"
              onClick={e => { e.stopPropagation(); onDelete(c.id) }}
              title="Delete contact"
            >
              &times;
            </button>
          </div>
        ))}
        {contacts.length === 0 && !adding && (
          <p className="contacts__empty">No saved contacts</p>
        )}
      </div>

      {adding ? (
        <div className="contacts__form">
          <input
            type="text"
            placeholder="Contact name"
            value={name}
            onChange={e => setName(e.target.value)}
            autoFocus
          />
          <DropZone
            value={key}
            onChange={setKey}
            placeholder="Paste or drop public key (.asc / .pub)"
            rows={4}
          />
          <div className="contacts__form-actions">
            <button onClick={handleAdd} disabled={!name.trim() || !key.trim()}>Save</button>
            <button className="btn--secondary" onClick={() => { setAdding(false); setName(''); setKey('') }}>Cancel</button>
          </div>
        </div>
      ) : (
        <button className="btn--add" onClick={() => setAdding(true)}>+ Add Contact</button>
      )}
    </section>
  )
}
