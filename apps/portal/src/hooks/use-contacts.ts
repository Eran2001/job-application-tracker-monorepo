import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { contacts as initialContacts } from '@/constant/dummy-data'
import type { Contact } from '@/types'
import { delay, generateId } from '@/lib/utils'

let contactsStore = [...initialContacts]

export function useContacts() {
  return useQuery({
    queryKey: ['contacts'],
    queryFn: async () => {
      await delay(300)
      return contactsStore
    },
  })
}

export function useContact(id: string) {
  return useQuery({
    queryKey: ['contacts', id],
    queryFn: async () => {
      await delay(300)
      return contactsStore.find((c) => c.id === id) ?? null
    },
    enabled: !!id,
  })
}

export function useCreateContact() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: Omit<Contact, 'id' | 'applications'>) => {
      await delay(300)
      const newContact: Contact = {
        ...data,
        id: generateId(),
        applications: [],
      }
      contactsStore = [...contactsStore, newContact]
      return newContact
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contacts'] })
    },
  })
}

export function useUpdateContact() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ id, ...data }: Partial<Contact> & { id: string }) => {
      await delay(300)
      const index = contactsStore.findIndex((c) => c.id === id)
      if (index === -1) throw new Error('Contact not found')

      const updated = { ...contactsStore[index], ...data }
      contactsStore = [
        ...contactsStore.slice(0, index),
        updated,
        ...contactsStore.slice(index + 1),
      ]
      return updated
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contacts'] })
    },
  })
}

export function useDeleteContact() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: string) => {
      await delay(300)
      contactsStore = contactsStore.filter((c) => c.id !== id)
      return id
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contacts'] })
    },
  })
}
