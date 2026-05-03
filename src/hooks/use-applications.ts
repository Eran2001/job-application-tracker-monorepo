import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { applications as initialApplications } from '@/constant/dummy-data'
import type { Application, ApplicationStatus } from '@/types'
import { delay, generateId } from '@/lib/utils'

// Simulated in-memory store
let applicationsStore = [...initialApplications]

export function useApplications() {
  return useQuery({
    queryKey: ['applications'],
    queryFn: async () => {
      await delay(300)
      return applicationsStore
    },
  })
}

export function useApplication(id: string) {
  return useQuery({
    queryKey: ['applications', id],
    queryFn: async () => {
      await delay(300)
      return applicationsStore.find((a) => a.id === id) ?? null
    },
    enabled: !!id,
  })
}

export function useApplicationsByStatus(status?: ApplicationStatus) {
  return useQuery({
    queryKey: ['applications', 'status', status],
    queryFn: async () => {
      await delay(300)
      if (!status) return applicationsStore
      return applicationsStore.filter((a) => a.status === status)
    },
  })
}

export function useCreateApplication() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: Omit<Application, 'id' | 'timeline' | 'interviews'>) => {
      await delay(300)
      const newApplication: Application = {
        ...data,
        id: generateId(),
        timeline: [
          {
            id: generateId(),
            type: 'status_change',
            date: new Date().toISOString().split('T')[0],
            title: data.status === 'saved' ? 'Saved for later' : 'Application submitted',
          },
        ],
        interviews: [],
      }
      applicationsStore = [...applicationsStore, newApplication]
      return newApplication
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['applications'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}

export function useUpdateApplication() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ id, ...data }: Partial<Application> & { id: string }) => {
      await delay(300)
      const index = applicationsStore.findIndex((a) => a.id === id)
      if (index === -1) throw new Error('Application not found')

      const existing = applicationsStore[index]
      const updated = { ...existing, ...data, lastActivity: new Date().toISOString().split('T')[0] }

      // Add timeline event for status change
      if (data.status && data.status !== existing.status) {
        updated.timeline = [
          ...updated.timeline,
          {
            id: generateId(),
            type: 'status_change',
            date: new Date().toISOString().split('T')[0],
            title: `Status changed to ${data.status}`,
          },
        ]
      }

      applicationsStore = [
        ...applicationsStore.slice(0, index),
        updated,
        ...applicationsStore.slice(index + 1),
      ]
      return updated
    },
    onMutate: async ({ id, ...data }) => {
      await queryClient.cancelQueries({ queryKey: ['applications'] })
      const previous = queryClient.getQueryData(['applications'])
      queryClient.setQueryData(['applications'], (old: Application[] | undefined) =>
        old?.map((a) => (a.id === id ? { ...a, ...data } : a))
      )
      return { previous }
    },
    onError: (_err, _variables, context) => {
      if (context?.previous) {
        queryClient.setQueryData(['applications'], context.previous)
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['applications'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}

export function useDeleteApplication() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: string) => {
      await delay(300)
      applicationsStore = applicationsStore.filter((a) => a.id !== id)
      return id
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['applications'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}

export function useMoveApplication() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: ApplicationStatus }) => {
      await delay(300)
      const index = applicationsStore.findIndex((a) => a.id === id)
      if (index === -1) throw new Error('Application not found')

      const existing = applicationsStore[index]
      const updated: Application = {
        ...existing,
        status,
        lastActivity: new Date().toISOString().split('T')[0],
        timeline: [
          ...existing.timeline,
          {
            id: generateId(),
            type: 'status_change',
            date: new Date().toISOString().split('T')[0],
            title: `Status changed to ${status}`,
          },
        ],
      }

      applicationsStore = [
        ...applicationsStore.slice(0, index),
        updated,
        ...applicationsStore.slice(index + 1),
      ]
      return updated
    },
    onMutate: async ({ id, status }) => {
      await queryClient.cancelQueries({ queryKey: ['applications'] })
      const previous = queryClient.getQueryData(['applications'])
      queryClient.setQueryData(['applications'], (old: Application[] | undefined) =>
        old?.map((a) => (a.id === id ? { ...a, status } : a))
      )
      return { previous }
    },
    onError: (_err, _variables, context) => {
      if (context?.previous) {
        queryClient.setQueryData(['applications'], context.previous)
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['applications'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}
