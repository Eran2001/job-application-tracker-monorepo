import { useState } from 'react'
import {
  Search,
  Plus,
  MoreHorizontal,
  FileText,
  File,
  Download,
  Trash2,
  Upload,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { Badge } from '@/components/ui/badge'
import { useDocuments, useDeleteDocument } from '@/hooks/use-documents'
import { formatDate } from '@/lib/utils'
import type { Document } from '@/types'

const typeConfig: Record<Document['type'], { label: string; color: string }> = {
  resume: { label: 'Resume', color: 'bg-blue-500/10 text-blue-500' },
  cover_letter: { label: 'Cover Letter', color: 'bg-green-500/10 text-green-500' },
  portfolio: { label: 'Portfolio', color: 'bg-purple-500/10 text-purple-500' },
  other: { label: 'Other', color: 'bg-gray-500/10 text-gray-500' },
}

const typeOptions = [
  { value: 'all', label: 'All Types' },
  { value: 'resume', label: 'Resume' },
  { value: 'cover_letter', label: 'Cover Letter' },
  { value: 'portfolio', label: 'Portfolio' },
  { value: 'other', label: 'Other' },
]

export function DocumentsPage() {
  const { data: documents, isLoading } = useDocuments()
  const deleteDocument = useDeleteDocument()
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')

  const filteredDocuments = documents?.filter((doc) => {
    const matchesSearch = doc.name.toLowerCase().includes(search.toLowerCase())
    const matchesType = typeFilter === 'all' || doc.type === typeFilter
    return matchesSearch && matchesType
  })

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="h-40" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 items-center gap-2">
          <div className="relative flex-1 sm:max-w-sm">
            <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search documents..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {typeOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button>
          <Upload className="size-4" />
          Upload Document
        </Button>
      </div>

      {/* Grid */}
      {filteredDocuments?.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-4 rounded-lg border border-dashed py-16">
          <FileText className="size-12 text-muted-foreground/50" />
          <p className="text-muted-foreground">No documents found</p>
          <Button>
            <Upload className="size-4" />
            Upload Document
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredDocuments?.map((doc) => {
            const config = typeConfig[doc.type]
            return (
              <Card key={doc.id} className="overflow-hidden">
                <CardContent className="p-0">
                  <div className="flex flex-col items-center justify-center gap-3 border-b bg-muted/30 py-8">
                    <div className="flex size-14 items-center justify-center rounded-xl bg-background shadow-sm">
                      <File className="size-7 text-muted-foreground" />
                    </div>
                    <Badge className={config.color}>{config.label}</Badge>
                  </div>
                  <div className="flex items-start justify-between gap-2 p-4">
                    <div className="flex flex-col gap-1 overflow-hidden">
                      <span className="truncate font-medium">{doc.name}</span>
                      <span className="text-xs text-muted-foreground">
                        Uploaded {formatDate(doc.uploadedAt)}
                      </span>
                      {doc.applications.length > 0 && (
                        <span className="text-xs text-muted-foreground">
                          Used in {doc.applications.length} application{doc.applications.length > 1 ? 's' : ''}
                        </span>
                      )}
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon-sm">
                          <MoreHorizontal className="size-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>
                          <Download className="size-4" />
                          Download
                        </DropdownMenuItem>
                        <DropdownMenuItem>Edit</DropdownMenuItem>
                        <DropdownMenuItem
                          className="text-destructive"
                          onClick={() => deleteDocument.mutate(doc.id)}
                        >
                          <Trash2 className="size-4" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
