import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { companies as initialCompanies } from '@/constant/dummy-data'
import type { Company } from '@/types'
import { delay, generateId } from '@/lib/utils'

let companiesStore = [...initialCompanies]

export function useCompanies() {
  return useQuery({
    queryKey: ['companies'],
    queryFn: async () => {
      await delay(300)
      return companiesStore
    },
  })
}

export function useCompany(id: string) {
  return useQuery({
    queryKey: ['companies', id],
    queryFn: async () => {
      await delay(300)
      return companiesStore.find((c) => c.id === id) ?? null
    },
    enabled: !!id,
  })
}

export function useCreateCompany() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: Omit<Company, 'id' | 'applications' | 'contacts'>) => {
      await delay(300)
      const newCompany: Company = {
        ...data,
        id: generateId(),
        applications: [],
        contacts: [],
      }
      companiesStore = [...companiesStore, newCompany]
      return newCompany
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['companies'] })
    },
  })
}

export function useUpdateCompany() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ id, ...data }: Partial<Company> & { id: string }) => {
      await delay(300)
      const index = companiesStore.findIndex((c) => c.id === id)
      if (index === -1) throw new Error('Company not found')

      const updated = { ...companiesStore[index], ...data }
      companiesStore = [
        ...companiesStore.slice(0, index),
        updated,
        ...companiesStore.slice(index + 1),
      ]
      return updated
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['companies'] })
    },
  })
}

export function useDeleteCompany() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: string) => {
      await delay(300)
      companiesStore = companiesStore.filter((c) => c.id !== id)
      return id
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['companies'] })
    },
  })
}
