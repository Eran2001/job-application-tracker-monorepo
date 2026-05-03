import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { documents as initialDocuments } from '@/constant/dummy-data'
import type { Document } from '@/types'
import { delay, generateId } from '@/lib/utils'

let documentsStore = [...initialDocuments]

export function useDocuments() {
  return useQuery({
    queryKey: ['documents'],
    queryFn: async () => {
      await delay(300)
      return documentsStore
    },
  })
}

export function useDocument(id: string) {
  return useQuery({
    queryKey: ['documents', id],
    queryFn: async () => {
      await delay(300)
      return documentsStore.find((d) => d.id === id) ?? null
    },
    enabled: !!id,
  })
}

export function useCreateDocument() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: Omit<Document, 'id' | 'applications' | 'uploadedAt'>) => {
      await delay(300)
      const newDocument: Document = {
        ...data,
        id: generateId(),
        applications: [],
        uploadedAt: new Date().toISOString().split('T')[0],
      }
      documentsStore = [...documentsStore, newDocument]
      return newDocument
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents'] })
    },
  })
}

export function useUpdateDocument() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ id, ...data }: Partial<Document> & { id: string }) => {
      await delay(300)
      const index = documentsStore.findIndex((d) => d.id === id)
      if (index === -1) throw new Error('Document not found')

      const updated = { ...documentsStore[index], ...data }
      documentsStore = [
        ...documentsStore.slice(0, index),
        updated,
        ...documentsStore.slice(index + 1),
      ]
      return updated
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents'] })
    },
  })
}

export function useDeleteDocument() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: string) => {
      await delay(300)
      documentsStore = documentsStore.filter((d) => d.id !== id)
      return id
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents'] })
    },
  })
}
