"use client"

import { useState } from "react"
import { ContactList } from "@/components/contacts/contact-list"
import { ContactProfileModal } from "@/components/contacts/contact-profile-modal"
import { Button } from "@/components/ui/button"
import { ArrowBigLeft, Plus } from "lucide-react"
import Link from "next/link"

export default function ContactsPage() {
  const [selectedContactId, setSelectedContactId] = useState<string | null>(null)
  const [showNewContactForm, setShowNewContactForm] = useState(false)

  return (
    <div className="h-full flex flex-col">
      <div className="h-16 border-b border-border bg-card px-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/">
            <ArrowBigLeft />
          </Link>
          <h1 className="text-2xl font-bold">Contacts</h1>
        </div>

        <Button onClick={() => setShowNewContactForm(true)}>
          <Plus className="w-4 h-4 mr-2" />
          New Contact
        </Button>
      </div>

      <div className="flex-1 overflow-hidden">
        <ContactList
          selectedContactId={selectedContactId}
          onSelectContact={setSelectedContactId}
        />
      </div>

      {(selectedContactId || showNewContactForm) && (
        <ContactProfileModal
          contactId={selectedContactId}
          isNew={showNewContactForm}
          onClose={() => {
            setSelectedContactId(null);
            setShowNewContactForm(false);
          }}
        />
      )}
    </div>
  );
}
