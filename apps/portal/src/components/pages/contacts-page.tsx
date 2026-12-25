import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { Search, Plus, MoreHorizontal, Mail, Phone, Linkedin, Users } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Skeleton } from '@/components/ui/skeleton'
import { Badge } from '@/components/ui/badge'
import { useContacts, useDeleteContact } from '@/hooks/use-contacts'
import { formatRelativeDate, getInitials } from '@/lib/utils'

export function ContactsPage() {
  const { data: contacts, isLoading } = useContacts()
  const deleteContact = useDeleteContact()
  const [search, setSearch] = useState('')

  const filteredContacts = contacts?.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.email?.toLowerCase().includes(search.toLowerCase()) ||
      c.companyName?.toLowerCase().includes(search.toLowerCase())
  )

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="h-48" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search contacts..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Button>
          <Plus className="size-4" />
          Add Contact
        </Button>
      </div>

      {/* Grid */}
      {filteredContacts?.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-4 rounded-lg border border-dashed py-16">
          <Users className="size-12 text-muted-foreground/50" />
          <p className="text-muted-foreground">No contacts found</p>
          <Button>
            <Plus className="size-4" />
            Add Contact
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredContacts?.map((contact) => (
            <Card key={contact.id} className="overflow-hidden">
              <CardContent className="p-0">
                <div className="flex items-start gap-4 p-4">
                  <Avatar className="size-12">
                    <AvatarFallback>{getInitials(contact.name)}</AvatarFallback>
                  </Avatar>
                  <div className="flex flex-1 flex-col gap-1 overflow-hidden">
                    <span className="truncate font-semibold">{contact.name}</span>
                    {contact.role && (
                      <span className="text-sm text-muted-foreground">{contact.role}</span>
                    )}
                    {contact.companyName && (
                      <Link
                        to="/companies/$id"
                        params={{ id: contact.companyId! }}
                        className="text-xs text-primary hover:underline"
                      >
                        {contact.companyName}
                      </Link>
                    )}
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon-sm">
                        <MoreHorizontal className="size-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      {contact.email && (
                        <DropdownMenuItem asChild>
                          <a href={`mailto:${contact.email}`}>
                            <Mail className="size-4" />
                            Send Email
                          </a>
                        </DropdownMenuItem>
                      )}
                      {contact.phone && (
                        <DropdownMenuItem asChild>
                          <a href={`tel:${contact.phone}`}>
                            <Phone className="size-4" />
                            Call
                          </a>
                        </DropdownMenuItem>
                      )}
                      {contact.linkedIn && (
                        <DropdownMenuItem asChild>
                          <a href={contact.linkedIn} target="_blank" rel="noopener noreferrer">
                            <Linkedin className="size-4" />
                            LinkedIn
                          </a>
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuItem>Edit</DropdownMenuItem>
                      <DropdownMenuItem
                        className="text-destructive"
                        onClick={() => deleteContact.mutate(contact.id)}
                      >
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                <div className="flex flex-col gap-2 border-t bg-muted/30 px-4 py-3">
                  {contact.email && (
                    <div className="flex items-center gap-2 text-sm">
                      <Mail className="size-3.5 text-muted-foreground" />
                      <a href={`mailto:${contact.email}`} className="truncate hover:underline">
                        {contact.email}
                      </a>
                    </div>
                  )}
                  <div className="flex items-center justify-between">
                    {contact.applications.length > 0 && (
                      <Badge variant="secondary">{contact.applications.length} applications</Badge>
                    )}
                    {contact.lastContacted && (
                      <span className="text-xs text-muted-foreground">
                        Last contact: {formatRelativeDate(contact.lastContacted)}
                      </span>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
