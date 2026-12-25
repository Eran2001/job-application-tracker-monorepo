import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { Search, Plus, MoreHorizontal, ExternalLink, Building2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Skeleton } from '@/components/ui/skeleton'
import { Badge } from '@/components/ui/badge'
import { useCompanies, useDeleteCompany } from '@/hooks/use-companies'

export function CompaniesPage() {
  const { data: companies, isLoading } = useCompanies()
  const deleteCompany = useDeleteCompany()
  const [search, setSearch] = useState('')

  const filteredCompanies = companies?.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.industry?.toLowerCase().includes(search.toLowerCase())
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
            placeholder="Search companies..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Button>
          <Plus className="size-4" />
          Add Company
        </Button>
      </div>

      {/* Grid */}
      {filteredCompanies?.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-4 rounded-lg border border-dashed py-16">
          <Building2 className="size-12 text-muted-foreground/50" />
          <p className="text-muted-foreground">No companies found</p>
          <Button>
            <Plus className="size-4" />
            Add Company
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredCompanies?.map((company) => (
            <Card key={company.id} className="overflow-hidden">
              <CardContent className="p-0">
                <div className="flex items-start gap-4 p-4">
                  <Avatar className="size-12">
                    <AvatarImage src={company.logo} alt={company.name} />
                    <AvatarFallback>{company.name[0]}</AvatarFallback>
                  </Avatar>
                  <div className="flex flex-1 flex-col gap-1 overflow-hidden">
                    <Link
                      to="/companies/$id"
                      params={{ id: company.id }}
                      className="truncate font-semibold hover:underline"
                    >
                      {company.name}
                    </Link>
                    {company.industry && (
                      <span className="text-sm text-muted-foreground">{company.industry}</span>
                    )}
                    {company.location && (
                      <span className="text-xs text-muted-foreground">{company.location}</span>
                    )}
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon-sm">
                        <MoreHorizontal className="size-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem asChild>
                        <Link to="/companies/$id" params={{ id: company.id }}>
                          View Details
                        </Link>
                      </DropdownMenuItem>
                      {company.website && (
                        <DropdownMenuItem asChild>
                          <a href={company.website} target="_blank" rel="noopener noreferrer">
                            Visit Website
                            <ExternalLink className="ml-auto size-4" />
                          </a>
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuItem>Edit</DropdownMenuItem>
                      <DropdownMenuItem
                        className="text-destructive"
                        onClick={() => deleteCompany.mutate(company.id)}
                      >
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                <div className="flex items-center justify-between border-t bg-muted/30 px-4 py-3">
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">{company.applications.length} applications</Badge>
                    {company.contacts.length > 0 && (
                      <Badge variant="outline">{company.contacts.length} contacts</Badge>
                    )}
                  </div>
                  {company.size && (
                    <span className="text-xs text-muted-foreground">{company.size} employees</span>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
