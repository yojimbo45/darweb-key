import { useState, useEffect } from 'react'

export interface Contact {
  id: string
  name: string
  publicKey: string
}

export function useContacts(
  initial: Contact[],
  onUpdate: (contacts: Contact[]) => void,
) {
  const [contacts, setContacts] = useState<Contact[]>(initial)

  // Sync when initial data loads
  useEffect(() => {
    setContacts(initial)
  }, [initial])

  const persist = (next: Contact[]) => {
    setContacts(next)
    onUpdate(next)
  }

  const addContact = (name: string, publicKey: string) => {
    const contact: Contact = {
      id: crypto.randomUUID(),
      name,
      publicKey,
    }
    persist([...contacts, contact])
    return contact
  }

  const deleteContact = (id: string) => {
    persist(contacts.filter(c => c.id !== id))
  }

  return { contacts, addContact, deleteContact }
}
