import { Link, useParams } from '@tanstack/react-router'
import {
  ArrowLeft,
  ExternalLink,
  MapPin,
  Users,
  Building2,
  Briefcase,
  Edit,
  Trash2,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Skeleton } from '@/components/ui/skeleton'
import { Badge } from '@/components/ui/badge'
import { StatusBadge } from '@/components/status-badge'
import { useCompany } from '@/hooks/use-companies'
import { useApplications } from '@/hooks/use-applications'
import { useContacts } from '@/hooks/use-contacts'
import { formatDate, getInitials } from '@/lib/utils'

export function CompanyDetailPage() {
  const { id } = useParams({ from: '/_app/companies_/$id' })
  const { data: company, isLoading } = useCompany(id)
  const { data: applications } = useApplications()
  const { data: contacts } = useContacts()

  const companyApplications = applications?.filter((a) => a.companyId === id)
  const companyContacts = contacts?.filter((c) => c.companyId === id)

  if (isLoading) {
    return (
      <div className="flex flex-col gap-6">
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-48 w-full" />
      </div>
    )
  }

  if (!company) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-16">
        <p className="text-lg text-muted-foreground">Company not found</p>
        <Button asChild>
          <Link to="/companies">Back to Companies</Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link to="/companies">
            <ArrowLeft className="size-5" />
          </Link>
        </Button>
        <div className="flex flex-1 items-center gap-4">
          <Avatar className="size-14">
            <AvatarImage src={company.logo} alt={company.name} />
            <AvatarFallback className="text-lg">{company.name[0]}</AvatarFallback>
          </Avatar>
          <div className="flex flex-col gap-1">
            <h1 className="text-xl font-semibold">{company.name}</h1>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              {company.industry && <span>{company.industry}</span>}
              {company.location && (
                <>
                  <span>-</span>
                  <span className="flex items-center gap-1">
                    <MapPin className="size-3" />
                    {company.location}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {company.website && (
            <Button variant="outline" size="sm" asChild>
              <a href={company.website} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="size-4" />
                Website
              </a>
            </Button>
          )}
          <Button variant="outline" size="sm">
            <Edit className="size-4" />
            Edit
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr,320px]">
        {/* Main content */}
        <div className="flex flex-col gap-6">
          {/* About */}
          {company.description && (
            <Card>
              <CardHeader>
                <CardTitle>About</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">{company.description}</p>
              </CardContent>
            </Card>
          )}

          {/* Applications */}
          <Card>
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Briefcase className="size-4" />
                Applications ({companyApplications?.length ?? 0})
              </CardTitle>
              <Button variant="outline" size="sm" asChild>
                <Link to="/applications">View All</Link>
              </Button>
            </CardHeader>
            <CardContent>
              {companyApplications?.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">No applications at this company</p>
              ) : (
                <div className="flex flex-col gap-3">
                  {companyApplications?.map((app) => (
                    <Link
                      key={app.id}
                      to="/applications/$id"
                      params={{ id: app.id }}
                      className="flex items-center gap-4 rounded-lg border p-4 transition-colors hover:bg-muted/50"
                    >
                      <div className="flex flex-1 flex-col gap-1">
                        <span className="font-medium">{app.position}</span>
                        <span className="text-sm text-muted-foreground">{app.location}</span>
                      </div>
                      <StatusBadge status={app.status} />
                      {app.appliedDate && (
                        <span className="text-sm text-muted-foreground">
                          {formatDate(app.appliedDate)}
                        </span>
                      )}
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="flex flex-col gap-6">
          {/* Info */}
          <Card>
            <CardHeader>
              <CardTitle>Company Info</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              {company.industry && (
                <div className="flex flex-col gap-1">
                  <span className="text-sm text-muted-foreground">Industry</span>
                  <span className="font-medium">{company.industry}</span>
                </div>
              )}
              {company.size && (
                <div className="flex flex-col gap-1">
                  <span className="text-sm text-muted-foreground">Company Size</span>
                  <span className="font-medium">{company.size} employees</span>
                </div>
              )}
              {company.location && (
                <div className="flex flex-col gap-1">
                  <span className="text-sm text-muted-foreground">Location</span>
                  <span className="font-medium">{company.location}</span>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Contacts */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="size-4" />
                Contacts ({companyContacts?.length ?? 0})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {companyContacts?.length === 0 ? (
                <p className="text-sm text-muted-foreground">No contacts at this company</p>
              ) : (
                <div className="flex flex-col gap-2">
                  {companyContacts?.map((contact) => (
                    <div key={contact.id} className="flex items-center gap-3 rounded-lg p-2">
                      <Avatar className="size-8">
                        <AvatarFallback className="text-xs">{getInitials(contact.name)}</AvatarFallback>
                      </Avatar>
                      <div className="flex flex-col">
                        <span className="text-sm font-medium">{contact.name}</span>
                        <span className="text-xs text-muted-foreground">{contact.role}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
